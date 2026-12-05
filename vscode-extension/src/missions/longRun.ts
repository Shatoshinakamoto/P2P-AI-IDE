/**
 * longRun.ts -- tool-lane check before a mission (roadmap I8c) and the long-horizon run view (roadmap I8d).
 *
 * Purpose: the same rules as the IDE's core/src/long_run.rs, for the VS Code extension (owner goals G-13 and G-04,
 * 2026-12-05). An Autopilot mission runs its checks as commands in a sandbox node of the P2P-AI gateway (ADR-037 P3
 * node roles). `GET /v1/projects/{id}/workspace/tools` says whether the project's copy has an available `exec` tool;
 * without one the mission is not started here and the person is pointed to a gateway that runs tools. On a public
 * gateway the person confirms, per mission, that the copy and the checks run on that operator's sandbox (never
 * stored). The run view shows goal, steps, last test result, next action and new events after the last sequence
 * number seen (`/v1/missions/{id}/events?after=N`), so a reconnect resumes the log without replaying it.
 * Both clients run the shared cases in core/tests/vectors/long_runs.json.
 * Inputs / trust boundary: gateway answers (untrusted, parsed field by field with caps); the person's confirmation.
 * Security controls: deny by default (no exec tool => no Autopilot; public => explicit confirmation; NIST AC-3,
 * CWE-862); text stripped of control, bidi and zero-width characters and capped (CWE-117, CVE-2021-42574 style);
 * lists capped and sequence numbers must grow (CWE-400, CWE-20).
 * Dependencies: none.
 */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const get = (v: unknown, k: string): unknown => (isObj(v) && Object.prototype.hasOwnProperty.call(v, k) ? v[k] : undefined);
const num = (v: unknown, k: string): number => {
  const n = get(v, k);
  return typeof n === "number" && Number.isSafeInteger(n) ? n : 0;
};
const arr = (v: unknown, k: string): unknown[] => {
  const a = get(v, k);
  return Array.isArray(a) ? a : [];
};

export const MAX_TOOLS = 512;
export const MAX_EVENTS = 200;

/** Same filter as Rust `safe_text`: no control (except \n), bidi or zero-width characters; at most `max` code points. */
export function safeText(s: string, max: number): string {
  const out: string[] = [];
  for (const ch of s) {
    if (out.length >= max) break;
    const u = ch.codePointAt(0) ?? 0;
    const control = (u < 0x20 && ch !== "\n") || (u >= 0x7f && u <= 0x9f);
    const bidiOrZw = u === 0xad || (u >= 0x200b && u <= 0x200f) || (u >= 0x202a && u <= 0x202e) || (u >= 0x2060 && u <= 0x2064) || (u >= 0x2066 && u <= 0x2069) || u === 0xfeff;
    if (!control && !bidiOrZw) out.push(ch);
  }
  return out.join("");
}
const text = (v: unknown, k: string, max: number): string => {
  const s = get(v, k);
  return typeof s === "string" ? safeText(s, max) : "";
};
/** A short lowercase word (`[a-z0-9_.-]`, 1-32), else "". */
const word = (v: unknown, k: string): string => {
  const s = get(v, k);
  return typeof s === "string" && /^[a-z0-9_.-]{1,32}$/.test(s) ? s : "";
};
const idOk = (id: string): boolean => /^[A-Za-z0-9_-]{1,64}$/.test(id);

// ------------------------------------------------------------------ I8c: tool lane

export interface ToolLane { exec: boolean; read: boolean; oses: string[] }

/** Parses the tools listing; a malformed answer reads as "no tools" (fail closed). */
export function toolLane(v: unknown): ToolLane {
  const lane: ToolLane = { exec: false, read: false, oses: [] };
  const list = get(v, "data");
  if (!Array.isArray(list)) return lane;
  for (const t of list.slice(0, MAX_TOOLS)) {
    if (get(t, "available") !== true) continue; // SECURITY: only a real boolean true (CWE-20)
    const access = get(t, "access");
    if (access === "exec") lane.exec = true;
    else if (access === "read") lane.read = true;
    const os = word(t, "os");
    if (os && !lane.oses.includes(os) && lane.oses.length < 4) lane.oses.push(os);
  }
  lane.oses.sort();
  return lane;
}

export const MSG_NO_TOOLS = "This gateway cannot run the mission's checks: no sandbox node offers command tools for this project. Run it on a gateway that runs tools (Gateways, Public, \"Runs tools\"): link the folder there, send it, and start the mission again.";
export const MSG_NEEDS_ACK = "This is a public gateway: your project copy and the check commands run in its operator's sandbox node. Confirm for this mission to continue.";

export interface ToolPlan { lane: "ready" | "needs_ack" | "no_tools"; message: string }

/** Whether a mission of `kind` may start on a gateway with this lane; `isPublic` = picked from the public list. */
export function toolPlan(kind: string, lane: ToolLane, isPublic: boolean): ToolPlan {
  if (kind !== "autopilot" && kind !== "improve") return { lane: "no_tools", message: MSG_NO_TOOLS };
  const needsTools = kind === "autopilot";
  if (needsTools && !lane.exec) return { lane: "no_tools", message: MSG_NO_TOOLS };
  if (needsTools && isPublic) return { lane: "needs_ack", message: MSG_NEEDS_ACK };
  return { lane: "ready", message: "" };
}

/** Final gate before `POST /v1/missions`; returns the refusal sentence, or undefined to go ahead. */
export function checkStart(plan: ToolPlan, ack: boolean): string | undefined {
  if (plan.lane === "ready") return undefined;
  if (plan.lane === "needs_ack") return ack ? undefined : MSG_NEEDS_ACK;
  return MSG_NO_TOOLS;
}

// ------------------------------------------------------------------ I8d: run view

export interface Step { title: string; state: string }
export interface LastTest { passed: number; total: number; tests_failed: number; first_failure: string; first_failure_exit: number }
export interface RunPlan {
  id: string; goal: string; state: string; cycle: number; max_cycles: number; steps: Step[];
  last_test: LastTest | null; next_action: string; next_text: string; environment: string;
}

const TASK_STATES = ["todo", "working", "done", "failed"];
const MISSION_STATES = ["running", "paused", "completed", "stopped", "failed", "queued"];

function nextFor(state: string, waiting: boolean): [string, string] {
  if (waiting) return ["approve", "A write or command call waits for your decision."];
  switch (state) {
    case "running": case "queued": return ["wait", "The gateway works on the next cycle; new events appear here."];
    case "paused": return ["resume", "Paused. Resume to continue from where it stopped."];
    case "completed": return ["review", "Every check passed. Review the completion record and pull the changes."];
    case "stopped": case "failed": return ["start_new", "This mission has ended. Start a new one to continue."];
    default: return ["none", ""];
  }
}

/** Builds the plan view from `GET /v1/missions/{id}`; undefined when the id is not an id. */
export function runPlan(v: unknown): RunPlan | undefined {
  const id = text(v, "id", 64);
  if (!idOk(id)) return undefined;
  const sw = word(v, "state");
  const state = MISSION_STATES.includes(sw) ? sw : "unknown";
  const checks = arr(v, "checks");
  let last: LastTest | null = null;
  if (checks.length > 0 || num(v, "checks_total") !== 0) {
    const failed = checks.slice(0, 8).find((c) => get(c, "passed") !== true);
    last = { passed: num(v, "checks_passed"), total: num(v, "checks_total"), tests_failed: num(v, "tests_failed"), first_failure: failed ? word(failed, "id") : "", first_failure_exit: failed ? num(failed, "exit_code") : 0 };
  }
  const [next_action, next_text] = nextFor(state, get(v, "waiting_approval") === true);
  return {
    id, goal: text(v, "goal", 1000), state, cycle: num(v, "cycle"), max_cycles: num(v, "max_cycles"),
    steps: arr(v, "tasks").slice(0, 64).map((t) => {
      const s = word(t, "state");
      return { title: text(t, "title", 300), state: TASK_STATES.includes(s) ? s : "unknown" };
    }),
    last_test: last, next_action, next_text, environment: text(v, "environment", 120),
  };
}

export interface EventView { seq: number; kind: string; text: string }
export interface EventPage { events: EventView[]; cursor: number; chain_ok: boolean }

/** Reads an events answer: only events after `after`, strictly increasing; `cursor` is the newest seen. */
export function eventPage(v: unknown, after: number): EventPage {
  let cursor = Math.max(0, Number.isSafeInteger(after) ? after : 0);
  const events: EventView[] = [];
  for (const e of arr(v, "data").slice(0, MAX_EVENTS)) {
    const seq = num(e, "seq");
    if (seq <= cursor) continue;
    cursor = seq;
    events.push({ seq, kind: word(e, "type"), text: text(e, "text", 300) });
  }
  return { events, cursor, chain_ok: get(v, "chain_ok") === true };
}

/** The gateway path for events after `after`, or undefined for a bad id. */
export function eventsPath(id: string, after: number): string | undefined {
  return idOk(id) ? `/v1/missions/${id}/events?after=${Math.max(0, after)}` : undefined;
}

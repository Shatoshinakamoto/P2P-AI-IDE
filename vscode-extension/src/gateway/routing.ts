/**
 * routing.ts -- optional engine policy and route sent to a P2P-AI Go gateway, and read-only status (roadmap I8a).
 *
 * Purpose: the same rules as the IDE's core/src/routing.rs, for the VS Code extension. A gateway with engine routing
 * on (`GATEWAY_ENGINE_ROUTING=auto`) reads `X-P2P-Engine-Policy` (auto | ollama | nexus | nexus-proxy | nexus-native |
 * nexus-slice | mixed) and `X-P2P-Route` (climb-up | climb-down | custom:STEP[,STEP...]; until-solved and
 * ladder-bounce only on agent runs). Default: nothing is sent. Both clients run the shared cases in
 * core/tests/vectors/routing.json, so they accept, send and explain the same things.
 * Inputs / trust boundary: values the person types (checked here); gateway 400 bodies (untrusted, matched only
 * against a fixed table, never shown).
 * Security controls: allow-lists and grammar identical to the gateway's, 256-byte / 8-step caps (CWE-20, CWE-400);
 * header values limited to `[A-Za-z0-9_.*,:/-]`, so no CR/LF (CWE-113); refusal text from a fixed table (CWE-209,
 * CWE-117, CWE-79).
 * Dependencies: none.
 */

export const ENGINE_POLICIES = ["auto", "ollama", "nexus", "nexus-proxy", "nexus-native", "nexus-slice", "mixed"] as const;
export const STEP_ENGINES = ["ollama", "nexus", "nexus-proxy", "nexus-native", "nexus-slice"];
export const MAX_ROUTE_BYTES = 256;
export const MAX_ROUTE_STEPS = 8;
export const MAX_TIER_CHARS = 32;
export const MAX_REFUSAL_BYTES = 4 << 10;

/** The person's optional choice for one gateway; absent = send nothing. */
export interface RoutePrefs {
  engine_policy?: string;
  route?: string;
}

/** Error names match the Rust `RouteError` variants (the shared vectors compare them). */
export type RouteError = "BadPolicy" | "TooLong" | "BadRoute" | "RunOnly" | "BadSteps" | "BadStep" | "BadTier" | "BadEngine";

export const ROUTE_ERROR_TEXT: Record<RouteError, string> = {
  BadPolicy: "the engine policy must be auto, ollama, nexus, nexus-proxy, nexus-native, nexus-slice or mixed",
  TooLong: "the route is longer than 256 characters",
  BadRoute: "the route must be climb-up, climb-down or custom:STEP[,STEP...]",
  RunOnly: "until-solved and ladder-bounce work only on agent runs, not on chat",
  BadSteps: "a custom route takes 1 to 8 steps",
  BadStep: "a custom step must name a tier, an engine or both (TIER, TIER/ENGINE or */ENGINE)",
  BadTier: "a tier name is 1 to 32 letters, digits, '.', '_' or '-'",
  BadEngine: "a step engine must be ollama, nexus, nexus-proxy, nexus-native or nexus-slice",
};

/** Returns undefined when the policy is allowed, else the error name. */
export function checkPolicy(v: string): RouteError | undefined {
  return (ENGINE_POLICIES as readonly string[]).includes(v) ? undefined : "BadPolicy";
}

const tierOk = (t: string): boolean => t.length > 0 && t.length <= MAX_TIER_CHARS && /^[A-Za-z0-9_.-]+$/.test(t);

/** Checks a chat route with the gateway's grammar. Returns undefined when valid, else the error name. */
export function checkRoute(v: string): RouteError | undefined {
  if (Buffer.byteLength(v) > MAX_ROUTE_BYTES) return "TooLong";
  if (v === "climb-up" || v === "climb-down") return undefined;
  if (v === "until-solved" || v === "ladder-bounce" || v.startsWith("until-solved:") || v.startsWith("ladder-bounce:")) return "RunOnly";
  if (!v.startsWith("custom:")) return "BadRoute";
  const steps = v.slice("custom:".length).split(",");
  if (steps.length === 0 || steps.length > MAX_ROUTE_STEPS) return "BadSteps";
  for (const step of steps) {
    const slash = step.indexOf("/");
    const tier = slash < 0 ? step : step.slice(0, slash);
    const engine = slash < 0 ? undefined : step.slice(slash + 1);
    if (tier === "" && engine === undefined) return "BadStep";
    if (tier !== "*" && !tierOk(tier)) return tier === "" ? "BadStep" : "BadTier";
    if (engine !== undefined && !STEP_ENGINES.includes(engine)) return "BadEngine";
    if (engine === undefined && tier === "*") return "BadStep";
  }
  return undefined;
}

/** Normalises and checks a choice; empty fields are dropped. Returns the prefs or an error name. */
export function checkPrefs(enginePolicy: string | undefined, route: string | undefined): RoutePrefs | RouteError {
  const p: RoutePrefs = {};
  const e = enginePolicy?.trim();
  const r = route?.trim();
  if (e) {
    const err = checkPolicy(e);
    if (err) return err;
    p.engine_policy = e;
  }
  if (r) {
    const err = checkRoute(r);
    if (err) return err;
    p.route = r;
  }
  return p;
}

/** Request headers for a chat call. Values are re-checked; a bad stored value is dropped, never sent. */
export function routingHeaders(p: RoutePrefs | undefined): [string, string][] {
  const out: [string, string][] = [];
  if (p?.engine_policy !== undefined && checkPolicy(p.engine_policy) === undefined) out.push(["X-P2P-Engine-Policy", p.engine_policy]);
  if (p?.route !== undefined && checkRoute(p.route) === undefined) out.push(["X-P2P-Route", p.route]);
  return out;
}

/** One read-only line for the chat view, e.g. "engine nexus · route climb-up"; "" when nothing is chosen. */
export function routingLabel(p: RoutePrefs | undefined): string {
  return routingHeaders(p)
    .map(([n, v]) => (n === "X-P2P-Engine-Policy" ? `engine ${v}` : `route ${v}`))
    .join(" · ");
}

const REFUSALS: [string, string][] = [
  ["X-P2P-Engine-Policy must be auto, ollama, nexus, nexus-proxy, nexus-native, nexus-slice or mixed", "the gateway refused the engine policy"],
  ["X-P2P-Route is too long", "the gateway refused the route: too long"],
  ["X-P2P-Route must be climb-up, climb-down or custom:STEP[,STEP...]", "the gateway refused the route: unknown route kind"],
  ["X-P2P-Route custom takes 1 to 8 steps", "the gateway refused the route: 1 to 8 steps"],
  ["X-P2P-Route custom step names an unknown tier", "the gateway refused the route: it has no tier with that name"],
  ["X-P2P-Route custom step engine must be ollama, nexus, nexus-proxy, nexus-native or nexus-slice", "the gateway refused the route: unknown step engine"],
  ["X-P2P-Route custom step must name a tier, an engine or both", "the gateway refused the route: a step names nothing"],
  ["X-P2P-Route ladder names an unknown or repeated tier", "the gateway refused the route: unknown or repeated tier in the ladder"],
  ["X-P2P-Route ladder takes 1 to 8 tiers", "the gateway refused the route: 1 to 8 tiers"],
];

/** Maps a 400 body to a fixed message when it is one of the gateway's routing refusals; never returns body text. */
export function routingRefusal(body: string): string | undefined {
  if (Buffer.byteLength(body) > MAX_REFUSAL_BYTES) return undefined;
  let v: unknown;
  try {
    v = JSON.parse(body);
  } catch {
    return undefined;
  }
  const err = (v as { error?: unknown } | null)?.error;
  const msg = typeof err === "string" ? err : typeof err === "object" && err !== null ? (err as { message?: unknown }).message : undefined;
  if (typeof msg !== "string") return undefined;
  return REFUSALS.find(([g]) => g === msg)?.[1];
}

/**
 * LongRunPanel.tsx -- the long-horizon view of one mission (roadmap I8d, owner goal G-04, 2026-12-05).
 *
 * Purpose: shows a long mission as a plan: the goal, its steps (the Autopilot task board), the last test result,
 * the next action and the event log. Events are read only after the last sequence number this computer saw
 * (`mission_events`), so after a disconnect or a restart the log resumes instead of replaying; "Show the whole log"
 * reads it again from the start. A paused mission is resumed with the existing Resume button in the mission row.
 * Trust boundary: every field comes from the gateway and is cleaned in Rust (core/src/long_run.rs: control, bidi
 * and zero-width characters removed, lengths capped); rendered with React text nodes only (CWE-79).
 * Polling: every 10 s while the mission is running or queued, and only while this panel is open (CWE-400).
 */
import { useCallback, useEffect, useState } from "react";
import { missionEvents, missionPlan, type EventPage, type RunPlan } from "../ipc.ts";

interface Props { id: string; onNotice: (m: string) => void }

export function LongRunPanel({ id, onNotice }: Props) {
  const [plan, setPlan] = useState<RunPlan | null>(null);
  const [events, setEvents] = useState<EventPage["events"]>([]);
  const [chainOk, setChainOk] = useState(true);

  const load = useCallback(async (fromStart: boolean) => {
    try {
      setPlan(await missionPlan(id));
      const page = await missionEvents(id, fromStart);
      setChainOk(page.chain_ok);
      // Keep at most 200 lines in memory; newest last.
      setEvents((old) => (fromStart ? page.events : [...old, ...page.events]).slice(-200));
    } catch (e) {
      onNotice((e as Error).message);
    }
  }, [id, onNotice]);

  useEffect(() => { void load(false); }, [load]);
  const live = plan?.state === "running" || plan?.state === "queued";
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => void load(false), 10_000);
    return () => clearInterval(t);
  }, [live, load]);

  if (!plan) return <span className="text-xs text-ide-dim">Loading the plan…</span>;
  const lt = plan.last_test;
  return (
    <div aria-label="Run plan" className="flex flex-col gap-1 rounded bg-ide-bg p-1 text-xs">
      <span><b>Goal:</b> {plan.goal}</span>
      <span><b>State:</b> {plan.state} · cycle {plan.cycle}/{plan.max_cycles}{plan.environment ? ` · checks run on ${plan.environment}` : ""}</span>
      {plan.next_text ? <span aria-label="Next action"><b>Next:</b> {plan.next_text}</span> : null}
      <span aria-label="Last test result"><b>Last test result:</b> {lt
        ? `${lt.passed}/${lt.total} checks passed${lt.tests_failed ? `, ${lt.tests_failed} tests failed` : ""}${lt.first_failure ? ` (first failing: ${lt.first_failure}, exit ${lt.first_failure_exit})` : ""}`
        : "no checks have run yet"}</span>
      {plan.steps.length ? (
        <ol aria-label="Steps" className="list-decimal pl-4">{plan.steps.map((s, i) => <li key={i}>{s.state}: {s.title}</li>)}</ol>
      ) : null}
      <details>
        <summary>Events ({events.length}){chainOk ? "" : " · the gateway could not verify its event chain"}</summary>
        <ul aria-label="Events" className="max-h-40 overflow-auto">{events.map((e) => <li key={e.seq}>#{e.seq} {e.kind}: {e.text}</li>)}</ul>
        <button type="button" className="underline" onClick={() => void load(true)}>Show the whole log</button>
      </details>
    </div>
  );
}

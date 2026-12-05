// longRun.test.ts -- the extension's tool-lane check (I8c) and long-run view (I8d): the shared cases in
// core/tests/vectors/long_runs.json, which the IDE's Rust core (core/src/long_run.rs) runs too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkStart, eventPage, eventsPath, runPlan, safeText, toolLane, toolPlan } from "../src/missions/longRun.ts";

const v = JSON.parse(readFileSync(new URL("../../core/tests/vectors/long_runs.json", import.meta.url), "utf8"));

test("tool lanes", () => {
  for (const c of v.tool_lanes) assert.deepEqual(toolLane(c.answer), { exec: c.exec, read: c.read, oses: c.oses }, c.why);
});

test("plans and per-mission confirmation", () => {
  for (const c of v.plans) {
    const plan = toolPlan(c.kind, { exec: c.exec, read: true, oses: [] }, c.public);
    assert.equal(plan.lane, c.lane, c.why);
    assert.equal(checkStart(plan, c.ack) === undefined, c.start, c.why);
  }
});

test("run plans", () => {
  for (const c of v.run_plans) assert.deepEqual(runPlan(c.mission) ?? null, c.want ?? null, c.why);
});

test("events resume after the cursor", () => {
  for (const c of v.events) assert.deepEqual(eventPage(c.answer, c.after), c.want, c.why);
  assert.equal(eventsPath("msn_0123456789abcdef", -5), "/v1/missions/msn_0123456789abcdef/events?after=0");
  assert.equal(eventsPath("../x", 1), undefined);
});

test("safe text", () => {
  assert.equal(safeText("a‮b​c\u001bd\ne", 100), "abcd\ne");
  assert.equal(safeText("abcdef", 3), "abc");
});

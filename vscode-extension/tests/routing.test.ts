// routing.test.ts -- the extension's routing choices (roadmap I8a): the shared cases in core/tests/vectors/routing.json,
// which the IDE's Rust core (core/src/routing.rs) runs too, so both clients accept, send and explain the same things.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkPolicy, checkRoute, routingHeaders, routingLabel, routingRefusal } from "../src/gateway/routing.ts";

const v = JSON.parse(readFileSync(new URL("../../core/tests/vectors/routing.json", import.meta.url), "utf8"));

test("engine policies", () => {
  for (const c of v.policies) assert.equal(checkPolicy(c.value) === undefined, c.ok, c.why);
});

test("chat routes", () => {
  for (const c of v.routes) assert.equal(checkRoute(c.value), c.error, c.why);
});

test("headers and labels", () => {
  for (const c of v.headers) {
    assert.deepEqual(routingHeaders(c.prefs), c.want, c.why);
    assert.equal(routingLabel(c.prefs), c.label, c.why);
  }
});

test("refusals map to fixed text only", () => {
  for (const c of v.refusals) assert.equal(routingRefusal(c.body), c.want ?? undefined, c.why);
});

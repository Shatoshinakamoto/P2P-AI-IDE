// licence.test.ts -- licence refusals and receipts (roadmap I8b): the shared cases in core/tests/vectors/licence.json,
// which the IDE's Rust core (core/src/licence.rs) runs too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { licenceReceipt, licenceRefusal } from "../src/gateway/licence.ts";

const v = JSON.parse(readFileSync(new URL("../../core/tests/vectors/licence.json", import.meta.url), "utf8"));

test("licence refusals map codes to fixed text only", () => {
  for (const c of v.refusals) assert.equal(licenceRefusal(c.status, c.body), c.want ?? undefined, c.why);
});

test("licence receipts are allow-listed", () => {
  for (const c of v.receipts) assert.deepEqual(licenceReceipt(c.license, c.obligations), c.want ?? undefined, c.why);
});

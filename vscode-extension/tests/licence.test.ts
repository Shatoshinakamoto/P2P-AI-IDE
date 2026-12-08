// licence.test.ts -- licence refusals and receipts (roadmap I8b): the shared cases in core/tests/vectors/licence.json,
// which the IDE's Rust core (core/src/licence.rs) runs too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MAX_TURN_LICENCES, addReceipt, licenceReceipt, licenceRefusal, licenceText, type LicenceReceipt } from "../src/gateway/licence.ts";

const v = JSON.parse(readFileSync(new URL("../../core/tests/vectors/licence.json", import.meta.url), "utf8"));

test("licence refusals map codes to fixed text only", () => {
  for (const c of v.refusals) assert.equal(licenceRefusal(c.status, c.body), c.want ?? undefined, c.why);
});

test("licence receipts are allow-listed", () => {
  for (const c of v.receipts) assert.deepEqual(licenceReceipt(c.license, c.obligations), c.want ?? undefined, c.why);
});

test("I8b: chat answers carry the receipt headers; bad values are dropped", async () => {
  const http = await import("node:http");
  const { GatewayClient } = await import("../src/gateway/client.ts");
  let n = 0;
  const srv = http.createServer((_req, res) => {
    n++;
    res.setHeader("Content-Type", "text/event-stream");
    // First answer: a valid receipt. Second: a hostile licence value, which must not come back.
    res.setHeader("X-P2P-Model-License", n === 1 ? "Apache-2.0" : "<b>x</b>");
    res.setHeader("X-P2P-License-Obligations", "attribution, BAD WORD");
    res.end(`data: ${JSON.stringify({ choices: [{ delta: { content: "hi" }, finish_reason: "stop" }] })}\n\ndata: [DONE]\n\n`);
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(srv.address() as import("node:net").AddressInfo).port}`;
  try {
    const c = new GatewayClient({ url, key: "test-key-0123456789" });
    const a = await c.chatStream("m", [{ role: "user", content: "x" }], () => {});
    assert.deepEqual(a.licence, { spdx: "Apache-2.0", obligations: ["attribution"] });
    const b = await c.agentStep("m", [{ role: "user", content: "x" }], [], () => {});
    assert.equal(b.end.licence, undefined);
  } finally {
    srv.closeAllConnections();
    await new Promise<void>((r) => srv.close(() => r()));
  }
});

test("I8b: a turn keeps distinct receipts in order, at most 8, and labels them", () => {
  const list: LicenceReceipt[] = [];
  addReceipt(list, { spdx: "Apache-2.0", obligations: ["attribution"] });
  addReceipt(list, { spdx: "MIT", obligations: [] });
  addReceipt(list, { spdx: "Apache-2.0", obligations: ["attribution"] });
  addReceipt(list, undefined);
  assert.equal(licenceText(list), "model licences Apache-2.0 · attribution; MIT");
  assert.equal(licenceText(list.slice(0, 1)), "model licence Apache-2.0 · attribution");
  assert.equal(licenceText([]), "");
  for (let i = 0; i < 20; i++) addReceipt(list, { spdx: `L-${i}`, obligations: [] });
  assert.equal(list.length, MAX_TURN_LICENCES);
});

test("HX-12: the served engine comes from the last chunk and is allow-listed", async () => {
  const { servedEngineOf } = await import("../src/gateway/client.ts");
  const { servedText } = await import("../src/gateway/licence.ts");
  assert.equal(servedEngineOf('data: {"choices":[{"delta":{},"finish_reason":"stop"}],"served_model_engine":"nexus-proxy"}'), "nexus-proxy");
  assert.equal(servedEngineOf('data: {"served_model_engine":"node-7.example"}'), undefined);
  assert.equal(servedEngineOf("data: [DONE]"), undefined);
  assert.equal(servedText(["nexus-proxy", "ollama"]), "served by NEXUS Proxy and Ollama");
  assert.equal(servedText(["<b>"]), "");
  const http = await import("node:http");
  const { GatewayClient } = await import("../src/gateway/client.ts");
  const srv = http.createServer((_req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.end(`data: ${JSON.stringify({ choices: [{ delta: { content: "hi" } }] })}\n\ndata: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }], served_model_engine: "ollama" })}\n\ndata: [DONE]\n\n`);
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  try {
    const url = `http://127.0.0.1:${(srv.address() as import("node:net").AddressInfo).port}`;
    const end = await new GatewayClient({ url, key: "test-key-0123456789" }).chatStream("m", [{ role: "user", content: "x" }], () => {});
    assert.equal(end.servedEngine, "ollama");
  } finally {
    srv.closeAllConnections();
    await new Promise<void>((r) => srv.close(() => r()));
  }
});

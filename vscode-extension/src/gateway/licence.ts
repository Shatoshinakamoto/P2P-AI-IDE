/**
 * licence.ts -- licence awareness for gateway answers in the VS Code extension (roadmap I8b, owner goal G-25).
 *
 * Twin of the IDE's core/src/licence.rs; both run the shared cases in core/tests/vectors/licence.json, so the two
 * clients explain the same refusals and accept the same receipts.
 * Security: only the error *code* of a refused answer is matched against a fixed table and the body text is never
 * shown (CWE-209, CWE-117, CWE-79); receipt header values are allow-listed (SPDX characters, obligation words) and
 * capped (CWE-20, CWE-113). A 403 without the licence code stays an auth error.
 */

/** Gateway licence codes and the client's own, actionable words for them. */
const CODES = new Map<string, string>([
  ["licence_conflict", "this model's licence does not allow serving it on a shared network; pick another model or use your own gateway"],
  ["licence_denied", "no model on this gateway fits your project's accepted licences for this use; widen the accepted set in the project's licence settings or pick another model"],
  ["licence_unknown", "the only models available have an unknown licence and your project does not allow unknown; allow it for this request in the licence settings or pick a model with a known licence"],
  ["licence_unsatisfied", "no model on this gateway satisfies your project's licence requirements; check the accepted and required licences in the project's licence settings"],
  ["licence_pool_denied", "the model is acceptable, but a dataset or component it needs is not licensed for this use; pick another model or change the project's licence settings"],
  ["licence_unresolved", "the gateway could not read this project's licence settings, so it refuses model requests until they are fixed; check the licence block in the project's flow file"],
  ["no_licence_compatible", "no model in this lane is compatible with your project's licences; pick another gateway or widen the accepted set"],
]);

/** Maps a refused answer (403 or 503) to a fixed, actionable message when it is a licence refusal. */
export function licenceRefusal(status: number, body: string): string | undefined {
  if ((status !== 403 && status !== 503) || body.length > 4096) return undefined;
  let code: unknown;
  try {
    const v = JSON.parse(body) as { error?: { code?: unknown } };
    code = v && typeof v.error === "object" && v.error !== null ? v.error.code : undefined;
  } catch {
    return undefined;
  }
  if (typeof code !== "string") return undefined;
  const msg = CODES.get(code);
  if (!msg) return undefined;
  if (status === 403) return code === "licence_conflict" ? msg : undefined;
  return code === "licence_conflict" ? undefined : msg;
}

/** The model licence a gateway reported for a served answer. */
export interface LicenceReceipt { spdx: string; obligations: string[] }

const SPDX = /^[A-Za-z0-9 .\-+:()]{1,128}$/;
const OBLIGATION = /^[a-z0-9-]{1,40}$/;

/** Builds a receipt from the two header values; undefined without a valid licence. */
export function licenceReceipt(license: string | null | undefined, obligations: string | null | undefined): LicenceReceipt | undefined {
  if (typeof license !== "string") return undefined;
  const spdx = license.trim();
  if (!SPDX.test(spdx) || !/[A-Za-z0-9]/.test(spdx)) return undefined;
  const obs = (obligations ?? "").split(",").map((o) => o.trim()).filter((o) => OBLIGATION.test(o)).slice(0, 16);
  return { spdx, obligations: obs };
}

/** I8b: the most distinct receipts one agent turn keeps (bounded memory and display; CWE-400). */
export const MAX_TURN_LICENCES = 8;

/** Adds `r` to `list` when it is new and the list has room (an agent turn's steps may be served by different nodes). */
export function addReceipt(list: LicenceReceipt[], r: LicenceReceipt | undefined): void {
  if (!r || list.length >= MAX_TURN_LICENCES) return;
  if (list.some((x) => x.spdx === r.spdx && x.obligations.join(",") === r.obligations.join(","))) return;
  list.push(r);
}

/** The chat label for receipts, same words as the IDE app; "" when none. Shown with textContent only (CWE-79). */
export function licenceText(rs: LicenceReceipt[]): string {
  if (rs.length === 0) return "";
  const one = (r: LicenceReceipt) => `${r.spdx}${r.obligations.length ? ` · ${r.obligations.join(", ")}` : ""}`;
  return `${rs.length === 1 ? "model licence" : "model licences"} ${rs.map(one).join("; ")}`;
}

/** HX-12: words for the served engine kinds; "" when none was reported. Same words as the IDE app. */
export function servedText(engines: string[]): string {
  const w: Record<string, string> = { "ollama": "Ollama", "nexus-proxy": "NEXUS Proxy", "nexus-native": "NEXUS Runtime (native)" };
  const words = engines.map((e) => w[e]).filter((x): x is string => !!x);
  return words.length ? `served by ${words.join(" and ")}` : "";
}

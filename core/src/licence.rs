//! licence -- licence awareness for gateway answers (roadmap I8b / HX-9, owner goal G-25, 2026-12-08).
//!
//! Purpose: the P2P-AI gateway checks model licences against the project's accepted set (P2P-AI
//! `docs/features/licence-routing.md`, ADR-047 / ADR-056). It answers a refused request with a fixed error code and,
//! on a served answer, may send the model's licence as receipt headers. This module turns both into things the IDE
//! can show the person: an actionable sentence for each refusal (never a raw body or stack trace) and a small
//! receipt ("Model licence: Apache-2.0 · obligations: attribution").
//!
//! Gateway contract (P2P-AI-Gateways/Go, checked 2026-12-08 at P2P-AI 13015894):
//!   * 403 `licence_conflict` -- the model's licence forbids serving it on a shared network (rule L0).
//!   * 503 `licence_denied` / `licence_unknown` / `licence_pool_denied` / `licence_unsatisfied` /
//!     `no_licence_compatible` -- no model in the request's licence set can run.
//!   * Body shape `{"error":{"message":..., "code":...}}`; headers `X-P2P-Model-License` (SPDX) and
//!     `X-P2P-License-Obligations` (comma list).
//!
//! Inputs: status code, capped body and response headers (network, untrusted).
//! Outputs: a fixed `&'static str` message, or a [`Receipt`] whose fields passed allow-lists.
//! Security controls:
//!   * Only the error *code* is matched against a fixed table; the message text of the body is never shown
//!     (CWE-209, CWE-117, CWE-79). The body is capped by the caller at `routing::MAX_REFUSAL_BYTES` (CWE-400).
//!   * A 403 without a licence code stays "the gateway refused the key", so a hostile gateway cannot turn an auth
//!     failure into a misleading licence hint, and vice versa the licence answer is no longer misread as a key problem.
//!   * Receipt values: SPDX expression characters only (letters, digits, `.-+:()` and spaces), at most 128 bytes;
//!     obligations at most 16 entries of `[a-z0-9-]` up to 40 bytes (CWE-20, CWE-113). Anything else is dropped.
//!   * The licence is shown as the gateway reports it; the IDE makes no legal claim about it.
//!
//! Dependencies: serde / serde_json (already in the crate).

use serde::Serialize;
use serde_json::Value;

/// The model licence a gateway reported for a served answer.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Receipt {
    /// SPDX expression, e.g. `Apache-2.0` or `MIT OR Apache-2.0`.
    pub spdx: String,
    /// Registry obligation flags, e.g. `attribution`, `share-alike`.
    pub obligations: Vec<String>,
}

/// Gateway licence codes and the IDE's own, actionable words for them.
const CODES: [(&str, &str); 6] = [
    (
        "licence_conflict",
        "this model's licence does not allow serving it on a shared network; pick another model or use your own gateway",
    ),
    (
        "licence_denied",
        "no model on this gateway fits your project's accepted licences for this use; widen the accepted set in the project's licence settings or pick another model",
    ),
    (
        "licence_unknown",
        "the only models available have an unknown licence and your project does not allow unknown; allow it for this request in the licence settings or pick a model with a known licence",
    ),
    (
        "licence_unsatisfied",
        "no model on this gateway satisfies your project's licence requirements; check the accepted and required licences in the project's licence settings",
    ),
    (
        "licence_pool_denied",
        "the model is acceptable, but a dataset or component it needs is not licensed for this use; pick another model or change the project's licence settings",
    ),
    (
        "no_licence_compatible",
        "no model in this lane is compatible with your project's licences; pick another gateway or widen the accepted set",
    ),
];

/// Maps a refused answer to a fixed, actionable message when it is a licence refusal. Status must be 403 or 503.
pub fn refusal(status: u16, body: &[u8]) -> Option<&'static str> {
    if !(status == 403 || status == 503) || body.len() > 4096 {
        return None;
    }
    let v: Value = serde_json::from_slice(body).ok()?;
    let code = v.get("error").and_then(|e| e.get("code")).and_then(Value::as_str)?;
    let msg = CODES.iter().find(|(c, _)| *c == code).map(|(_, m)| *m)?;
    // L0 is the only licence refusal sent as 403; the others are 503. Anything else is not trusted as licence.
    match (status, code) {
        (403, "licence_conflict") => Some(msg),
        (503, c) if c != "licence_conflict" => Some(msg),
        _ => None,
    }
}

fn spdx_ok(s: &str) -> bool {
    !s.is_empty()
        && s.len() <= 128
        && s.bytes().all(|b| b.is_ascii_alphanumeric() || b" .-+:()".contains(&b))
        && s.bytes().any(|b| b.is_ascii_alphanumeric())
}

fn obligation_ok(s: &str) -> bool {
    !s.is_empty() && s.len() <= 40 && s.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
}

/// Builds a receipt from the two header values (either may be missing). Returns `None` without a valid licence.
pub fn receipt(license: Option<&str>, obligations: Option<&str>) -> Option<Receipt> {
    let spdx = license?.trim();
    if !spdx_ok(spdx) {
        return None;
    }
    let obligations = obligations
        .unwrap_or("")
        .split(',')
        .map(str::trim)
        .filter(|o| obligation_ok(o))
        .take(16)
        .map(str::to_string)
        .collect();
    Some(Receipt { spdx: spdx.to_string(), obligations })
}

/// Reads the receipt headers from an HTTP response's header map.
pub fn receipt_from(h: &ureq::http::HeaderMap) -> Option<Receipt> {
    let get = |n: &str| h.get(n).and_then(|v| v.to_str().ok());
    receipt(get("X-P2P-Model-License"), get("X-P2P-License-Obligations"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn refusals_map_codes_not_text() {
        let b = br#"{"error":{"message":"<script>x</script> secret node-7","code":"licence_unsatisfied"}}"#;
        let m = refusal(503, b).unwrap();
        assert!(m.contains("licence settings") && !m.contains("script") && !m.contains("node-7"));
        assert!(refusal(403, br#"{"error":{"message":"x","code":"licence_conflict"}}"#).is_some());
        // A licence_conflict must be a 403; other codes must be 503.
        assert!(refusal(503, br#"{"error":{"code":"licence_conflict"}}"#).is_none());
        assert!(refusal(403, br#"{"error":{"code":"licence_denied"}}"#).is_none());
        // Unknown codes, bad JSON, wrong status, huge body: not a licence refusal.
        assert!(refusal(503, br#"{"error":{"code":"no_capacity"}}"#).is_none());
        assert!(refusal(503, b"not json").is_none());
        assert!(refusal(400, br#"{"error":{"code":"licence_denied"}}"#).is_none());
        assert!(refusal(503, &vec![b' '; 5000]).is_none());
        for (c, _) in CODES {
            let st = if c == "licence_conflict" { 403 } else { 503 };
            assert!(refusal(st, format!(r#"{{"error":{{"code":"{c}"}}}}"#).as_bytes()).is_some(), "{c}");
        }
    }

    #[test]
    fn receipts_are_allow_listed() {
        let r = receipt(Some("MIT OR Apache-2.0"), Some("attribution, share-alike,BAD Value,<x>")).unwrap();
        assert_eq!(r.spdx, "MIT OR Apache-2.0");
        assert_eq!(r.obligations, vec!["attribution", "share-alike"]);
        assert!(receipt(Some("MIT\r\nX-Evil: 1"), None).is_none());
        assert!(receipt(Some("<script>"), None).is_none());
        assert!(receipt(Some(""), None).is_none());
        assert!(receipt(Some("   "), None).is_none());
        assert!(receipt(None, Some("attribution")).is_none());
        assert!(receipt(Some(&"A".repeat(129)), None).is_none());
        let many = (0..40).map(|i| format!("o{i}")).collect::<Vec<_>>().join(",");
        assert_eq!(receipt(Some("MIT"), Some(&many)).unwrap().obligations.len(), 16);
    }

    #[test]
    fn shared_vectors() {
        let v: serde_json::Value = serde_json::from_str(include_str!("../tests/vectors/licence.json")).unwrap();
        for c in v["refusals"].as_array().unwrap() {
            let got = refusal(c["status"].as_u64().unwrap() as u16, c["body"].as_str().unwrap().as_bytes());
            assert_eq!(got, c["want"].as_str(), "{}", c["why"]);
        }
        for c in v["receipts"].as_array().unwrap() {
            let got = receipt(c["license"].as_str(), c["obligations"].as_str());
            let want = if c["want"].is_null() { None } else { Some(serde_json::from_value::<serde_json::Value>(c["want"].clone()).unwrap()) };
            assert_eq!(got.map(|r| serde_json::to_value(r).unwrap()), want, "{}", c["why"]);
        }
    }
}

//! routing -- optional engine-policy and route choices sent to a P2P-AI Go gateway, and read-only status (I8a).
//!
//! Purpose: since 2026-12-05 the P2P-AI Go gateway can route a chat by engine class (Ollama "bruteforce" lanes or
//! NEXUS lanes) and walk its VRAM tier ladder in a chosen order, when its operator turns that on
//! (`GATEWAY_ENGINE_ROUTING=auto`). It reads two request headers (P2P-AI `P2P-AI-Gateways/Go/internal/gateway/
//! engine_routing.go`, `route_ladder.go`, `run_route.go`):
//!
//! | Header | Values |
//! |---|---|
//! | `X-P2P-Engine-Policy` | `auto`, `ollama`, `nexus`, `nexus-proxy`, `nexus-native`, `nexus-slice`, `mixed` |
//! | `X-P2P-Route` (chat) | `climb-up`, `climb-down`, `custom:STEP[,STEP...]` with STEP = `TIER`, `TIER/ENGINE` or `*/ENGINE` |
//! | `X-P2P-Route` (agent runs only) | also `until-solved[:TIER,...]` and `ladder-bounce[:TIER,...]` |
//!
//! The gateway does not report back which lane served an answer; it refuses a bad header with HTTP 400 and a fixed
//! sentence. So the IDE shows, read-only, what it ASKED for and, when refused, which rule the gateway named.
//! The decision stays on the gateway (no client-side routing, roadmap I8a).
//!
//! Default: nothing is stored and nothing is sent. A person opts in per gateway in the Gateways view; the choice is
//! kept in `routing.json` in the app data folder (no secret in it).
//!
//! Inputs and trust boundaries:
//!   * Choices typed by the person (webview -> Rust): checked here against the gateway's own allow-lists.
//!   * Gateway error bodies (network, untrusted): only compared with a fixed table; never shown or logged as text.
//!
//! Security controls:
//!   * Allow-lists and grammar identical to the gateway's, 256-byte and 8-step caps (CWE-20, CWE-400).
//!   * Header values can only hold `[A-Za-z0-9_.*,:/-]`, so no CR/LF or other header-breaking byte (CWE-113, CWE-93).
//!   * Refusal text is chosen from a fixed table, never echoed from the answer (CWE-209, CWE-117, CWE-79).
//!   * The stored file is size-capped and re-validated on load (CWE-20, CWE-400).
//!
//! Dependencies: serde / serde_json (already used by the crate); `store` for capped, atomic file IO.

use crate::store::{self, StoreError};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

/// Every engine policy the gateway accepts (engine_routing.go `parseEnginePolicy`).
pub const ENGINE_POLICIES: [&str; 7] =
    ["auto", "ollama", "nexus", "nexus-proxy", "nexus-native", "nexus-slice", "mixed"];
/// Engines allowed inside a custom route step (the gateway refuses `auto` and `mixed` there).
pub const STEP_ENGINES: [&str; 5] = ["ollama", "nexus", "nexus-proxy", "nexus-native", "nexus-slice"];
/// Same caps as the gateway (`maxRouteHeader`, `maxRouteSteps`).
pub const MAX_ROUTE_BYTES: usize = 256;
pub const MAX_ROUTE_STEPS: usize = 8;
/// Tier names are the operator's `GATEWAY_CLUSTERS` names; the IDE cannot know them, so it checks shape only.
pub const MAX_TIER_CHARS: usize = 32;
/// Largest `routing.json` read, and most gateways kept in it.
const MAX_FILE: u64 = 64 << 10;
const MAX_ENTRIES: usize = 256;
const FILE: &str = "routing.json";
/// Largest error body read from a 400 answer.
pub const MAX_REFUSAL_BYTES: u64 = 4 << 10;

/// The person's optional choices for one gateway. `None` = send nothing (the default).
#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RoutePrefs {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub engine_policy: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub route: Option<String>,
}

/// Fixed errors; `message()` holds no input text (CWE-209).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RouteError {
    BadPolicy,
    TooLong,
    BadRoute,
    RunOnly,
    BadSteps,
    BadStep,
    BadTier,
    BadEngine,
    Store(StoreError),
}

impl RouteError {
    /// A sentence safe to show in the UI.
    pub fn message(&self) -> &'static str {
        match self {
            RouteError::BadPolicy => {
                "the engine policy must be auto, ollama, nexus, nexus-proxy, nexus-native, nexus-slice or mixed"
            }
            RouteError::TooLong => "the route is longer than 256 characters",
            RouteError::BadRoute => "the route must be climb-up, climb-down or custom:STEP[,STEP...]",
            RouteError::RunOnly => "until-solved and ladder-bounce work only on agent runs, not on chat",
            RouteError::BadSteps => "a custom route takes 1 to 8 steps",
            RouteError::BadStep => "a custom step must name a tier, an engine or both (TIER, TIER/ENGINE or */ENGINE)",
            RouteError::BadTier => "a tier name is 1 to 32 letters, digits, '.', '_' or '-'",
            RouteError::BadEngine => "a step engine must be ollama, nexus, nexus-proxy, nexus-native or nexus-slice",
            RouteError::Store(e) => e.message(),
        }
    }
}

/// Checks an engine policy against the gateway's allow-list.
pub fn check_policy(v: &str) -> Result<(), RouteError> {
    if ENGINE_POLICIES.contains(&v) {
        Ok(())
    } else {
        Err(RouteError::BadPolicy)
    }
}

fn tier_ok(t: &str) -> bool {
    // SECURITY: shape-only allow-list; the gateway checks the name against its configured tiers (CWE-20, CWE-113).
    !t.is_empty()
        && t.chars().count() <= MAX_TIER_CHARS
        && t.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.'))
}

/// Checks a chat route (`X-P2P-Route` on `/v1/chat/completions`) with the gateway's grammar.
/// `until-solved` / `ladder-bounce` are refused here because the gateway accepts them only when starting an agent run.
pub fn check_route(v: &str) -> Result<(), RouteError> {
    if v.len() > MAX_ROUTE_BYTES {
        return Err(RouteError::TooLong);
    }
    if v == "climb-up" || v == "climb-down" {
        return Ok(());
    }
    if v == "until-solved" || v == "ladder-bounce" || v.starts_with("until-solved:") || v.starts_with("ladder-bounce:")
    {
        return Err(RouteError::RunOnly);
    }
    let Some(rest) = v.strip_prefix("custom:") else { return Err(RouteError::BadRoute) };
    let steps: Vec<&str> = rest.split(',').collect();
    if steps.is_empty() || steps.len() > MAX_ROUTE_STEPS {
        return Err(RouteError::BadSteps);
    }
    for step in steps {
        // No spaces anywhere: the gateway trims them, but a stored value is kept canonical.
        let (tier, engine) = match step.split_once('/') {
            Some((t, e)) => (t, Some(e)),
            None => (step, None),
        };
        if tier.is_empty() && engine.is_none() {
            return Err(RouteError::BadStep);
        }
        if tier != "*" && !tier_ok(tier) {
            return Err(if tier.is_empty() { RouteError::BadStep } else { RouteError::BadTier });
        }
        match engine {
            Some(e) if !STEP_ENGINES.contains(&e) => return Err(RouteError::BadEngine),
            None if tier == "*" => return Err(RouteError::BadStep),
            _ => {}
        }
    }
    Ok(())
}

/// Checks and normalises a choice: empty strings become `None`, so clearing a field means "send nothing".
pub fn check_prefs(engine_policy: Option<&str>, route: Option<&str>) -> Result<RoutePrefs, RouteError> {
    let norm = |v: Option<&str>| v.map(str::trim).filter(|s| !s.is_empty()).map(str::to_string);
    let p = RoutePrefs { engine_policy: norm(engine_policy), route: norm(route) };
    if let Some(e) = &p.engine_policy {
        check_policy(e)?;
    }
    if let Some(r) = &p.route {
        check_route(r)?;
    }
    Ok(p)
}

/// The request headers for a chat call. Values are re-checked, so a bad stored value is dropped, never sent.
pub fn headers(p: &RoutePrefs) -> Vec<(&'static str, String)> {
    let mut out = Vec::new();
    if let Some(e) = p.engine_policy.as_deref().filter(|e| check_policy(e).is_ok()) {
        out.push(("X-P2P-Engine-Policy", e.to_string()));
    }
    if let Some(r) = p.route.as_deref().filter(|r| check_route(r).is_ok()) {
        out.push(("X-P2P-Route", r.to_string()));
    }
    out
}

/// A one-line, read-only status for the chat and missions status line. Empty when nothing is chosen.
pub fn label(p: &RoutePrefs) -> String {
    let h = headers(p);
    let parts: Vec<String> = h
        .iter()
        .map(|(n, v)| if *n == "X-P2P-Engine-Policy" { format!("engine {v}") } else { format!("route {v}") })
        .collect();
    parts.join(" \u{b7} ")
}

/// The gateway's fixed refusal sentences for these headers, mapped to the IDE's own words.
/// Kept in step with engine_routing.go / route_ladder.go; an unknown sentence maps to nothing (status-only message).
const REFUSALS: [(&str, &str); 9] = [
    (
        "X-P2P-Engine-Policy must be auto, ollama, nexus, nexus-proxy, nexus-native, nexus-slice or mixed",
        "the gateway refused the engine policy",
    ),
    ("X-P2P-Route is too long", "the gateway refused the route: too long"),
    (
        "X-P2P-Route must be climb-up, climb-down or custom:STEP[,STEP...]",
        "the gateway refused the route: unknown route kind",
    ),
    ("X-P2P-Route custom takes 1 to 8 steps", "the gateway refused the route: 1 to 8 steps"),
    ("X-P2P-Route custom step names an unknown tier", "the gateway refused the route: it has no tier with that name"),
    (
        "X-P2P-Route custom step engine must be ollama, nexus, nexus-proxy, nexus-native or nexus-slice",
        "the gateway refused the route: unknown step engine",
    ),
    (
        "X-P2P-Route custom step must name a tier, an engine or both",
        "the gateway refused the route: a step names nothing",
    ),
    (
        "X-P2P-Route ladder names an unknown or repeated tier",
        "the gateway refused the route: unknown or repeated tier in the ladder",
    ),
    ("X-P2P-Route ladder takes 1 to 8 tiers", "the gateway refused the route: 1 to 8 tiers"),
];

/// Reads a 400 answer body and returns a fixed message when it is one of the gateway's routing refusals.
///
/// Security: the body is untrusted. Only an exact match against [`REFUSALS`] is used; the body text itself is never
/// returned (CWE-209, CWE-117). The caller caps the body at [`MAX_REFUSAL_BYTES`].
pub fn refusal(body: &[u8]) -> Option<&'static str> {
    if body.len() as u64 > MAX_REFUSAL_BYTES {
        return None;
    }
    let v: Value = serde_json::from_slice(body).ok()?;
    let msg = match &v["error"] {
        Value::String(s) => s.as_str(),
        Value::Object(o) => o.get("message")?.as_str()?,
        _ => return None,
    };
    REFUSALS.iter().find(|(g, _)| *g == msg).map(|(_, mine)| *mine)
}

/// The saved choices, one per gateway id, in `routing.json` in the app data folder.
pub struct RoutingStore {
    path: PathBuf,
}

impl RoutingStore {
    /// `dir` is the app's data folder, chosen by the shell.
    pub fn new(dir: &Path) -> RoutingStore {
        RoutingStore { path: dir.join(FILE) }
    }

    /// Loads all choices; a missing file is empty. Every entry is re-checked; a bad one is dropped.
    pub fn load(&self) -> Result<BTreeMap<String, RoutePrefs>, RouteError> {
        let bytes = match store::read_capped(&self.path, MAX_FILE) {
            Ok(b) => b,
            Err(StoreError::Missing) => return Ok(BTreeMap::new()),
            Err(e) => return Err(RouteError::Store(e)),
        };
        let map: BTreeMap<String, RoutePrefs> =
            serde_json::from_slice(&bytes).map_err(|_| RouteError::Store(StoreError::Bad))?;
        // SECURITY: our own file is still re-validated, so an edited file cannot inject a header value (CWE-20).
        Ok(map
            .into_iter()
            .take(MAX_ENTRIES)
            .filter(|(id, p)| {
                store::id_ok(id) && check_prefs(p.engine_policy.as_deref(), p.route.as_deref()).as_ref() == Ok(p)
            })
            .collect())
    }

    /// The choice for one gateway (default: nothing).
    pub fn get(&self, id: &str) -> RoutePrefs {
        self.load().ok().and_then(|m| m.get(id).cloned()).unwrap_or_default()
    }

    /// Saves (or, when both are empty, removes) the choice for one gateway.
    pub fn set(&self, id: &str, engine_policy: Option<&str>, route: Option<&str>) -> Result<RoutePrefs, RouteError> {
        if !store::id_ok(id) {
            return Err(RouteError::Store(StoreError::Bad));
        }
        let p = check_prefs(engine_policy, route)?;
        let mut map = self.load()?;
        if p == RoutePrefs::default() {
            map.remove(id);
        } else {
            if !map.contains_key(id) && map.len() >= MAX_ENTRIES {
                return Err(RouteError::Store(StoreError::Bad));
            }
            map.insert(id.to_string(), p.clone());
        }
        let bytes = serde_json::to_vec_pretty(&map).map_err(|_| RouteError::Store(StoreError::Bad))?;
        store::write_atomic(&self.path, &bytes).map_err(RouteError::Store)?;
        Ok(p)
    }
}

#[cfg(test)]
mod vectors {
    //! The shared cases in `core/tests/vectors/routing.json`; the VS Code extension runs the same file
    //! (`vscode-extension/tests/routing.test.ts`), so both clients accept, send and explain the same things.
    use super::*;

    fn v() -> Value {
        serde_json::from_str(include_str!("../tests/vectors/routing.json")).expect("vectors are JSON")
    }

    #[test]
    fn policy_cases() {
        for c in v()["policies"].as_array().unwrap() {
            let val = c["value"].as_str().unwrap();
            assert_eq!(check_policy(val).is_ok(), c["ok"].as_bool().unwrap(), "{c}");
        }
    }

    #[test]
    fn route_cases() {
        for c in v()["routes"].as_array().unwrap() {
            let val = c["value"].as_str().unwrap();
            let got = check_route(val);
            match c["error"].as_str() {
                None => assert_eq!(got, Ok(()), "{c}"),
                Some(e) => assert_eq!(format!("{:?}", got.unwrap_err()), e, "{c}"),
            }
        }
    }

    #[test]
    fn header_and_label_cases() {
        for c in v()["headers"].as_array().unwrap() {
            let p: RoutePrefs = serde_json::from_value(c["prefs"].clone()).unwrap();
            let want: Vec<(String, String)> = serde_json::from_value(c["want"].clone()).unwrap();
            let got: Vec<(String, String)> = headers(&p).into_iter().map(|(n, v)| (n.to_string(), v)).collect();
            assert_eq!(got, want, "{c}");
            assert_eq!(label(&p), c["label"].as_str().unwrap(), "{c}");
        }
    }

    #[test]
    fn refusal_cases() {
        for c in v()["refusals"].as_array().unwrap() {
            assert_eq!(refusal(c["body"].as_str().unwrap().as_bytes()), c["want"].as_str(), "{c}");
        }
    }

    #[test]
    fn store_round_trip_and_clear() {
        let dir = std::env::temp_dir().join(format!("p2p-ide-routing-{}", store::random_id()));
        std::fs::create_dir_all(&dir).unwrap();
        let s = RoutingStore::new(&dir);
        assert_eq!(s.get("0123456789abcdef"), RoutePrefs::default());
        let p = s.set("0123456789abcdef", Some("nexus"), Some("climb-down")).unwrap();
        assert_eq!(s.get("0123456789abcdef"), p);
        assert_eq!(s.set("0123456789abcdef", Some("bogus"), None), Err(RouteError::BadPolicy));
        s.set("0123456789abcdef", Some(""), Some(" ")).unwrap();
        assert_eq!(s.get("0123456789abcdef"), RoutePrefs::default());
        // An edited file with a header-breaking value is dropped on load (CWE-113).
        std::fs::write(dir.join(FILE), br#"{"0123456789abcdef":{"route":"climb-up\r\nX-Evil: 1"}}"#).unwrap();
        assert_eq!(s.get("0123456789abcdef"), RoutePrefs::default());
        let _ = std::fs::remove_dir_all(&dir);
    }
}

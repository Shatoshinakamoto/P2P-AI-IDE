//! nexus_node.rs -- read-only NEXUS node status for the hybrid IDE + ADE (HX-14, HX-15).
//!
//! Purpose: shows, beside the "NEXUS Engine on this computer" card, whether the local NEXUS Runtime has peer swarms
//! (SWM) and passive network training (NT) switched on, so the person can see what their node shares without opening
//! NEXUS Desktop. Plan: docs/roadmap/HYBRID-IDE-ADE-PLAN.md; feature page docs/features/nexus-node-status.md.
//!
//! Inputs: two `GET` answers from the NEXUS Runtime on `127.0.0.1` only:
//!   - `/v1/nexus/swarm/status` (open read; state on/off/killed, networking, peer count, swarms),
//!   - `/v1/nexus/network/training` (a management read in NEXUS; answers 401/403 when the runtime has a management
//!     token, which the IDE never holds; the panel then says "open NEXUS Desktop").
//!
//! Output: a small [`NodeStatus`] with allow-listed, capped fields.
//!
//! Security:
//!   - READ-ONLY by construction: this module only issues `GET`. It never calls the POST toggles
//!     (`/v1/nexus/swarm/settings`, `/v1/nexus/network/training`), so the IDE cannot switch sharing on
//!     (NIST AC-6 least privilege; the owner's rule "never enable silently").
//!   - Loopback only: the URL comes from `nexus::discover_endpoints` and is checked by `nexus::is_engine_url`
//!     before any I/O; no redirects, no env proxy (CWE-918, CWE-601, NIST SC-7).
//!   - Bodies capped at 64 KiB, at most [`MAX_MODELS`] models, every string cleaned and capped (CWE-400, CWE-117).
//!   - Not shown: the public address, banned peers and per-peer data (CWE-200); the node id is cut to 16 chars.
//!   - No API key or management token is sent or stored (CWE-522).
//!
//! Dependencies: `ureq` and `serde_json`, already used by `nexus.rs` (no new crates).
use std::io::Read;

use serde::Serialize;
use serde_json::Value;

use crate::nexus;

/// Biggest answer read from one status route (CWE-400).
const MAX_BODY: u64 = 64 << 10;
/// Most models listed from the network-training answer (CWE-400).
pub const MAX_MODELS: usize = 32;
/// Longest text kept from any field.
const MAX_TEXT: usize = 80;

/// Peer swarm view (HX-15).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct SwarmView {
    /// "on", "off" or "killed" (anything else becomes "unknown").
    pub state: String,
    /// "running", "not running", "not started", "off by NEXUS_SWARM_NETWORK" ... cleaned text.
    pub networking: String,
    pub kill_engaged: bool,
    pub lan_listen: bool,
    pub peers: u64,
    pub swarms: u64,
    /// First 16 characters of the node id, or None when no key exists yet.
    pub node_id: Option<String>,
}

/// One model's network-training switches (HX-14).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct TrainingModel {
    pub model: String,
    pub enabled: bool,
    pub publish: bool,
}

/// Network-training view (HX-14).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum TrainingView {
    /// Status read; `models` lists subscriptions (capped).
    Shown { loop_enabled: bool, require_dp: bool, models: Vec<TrainingModel>, more: bool },
    /// The runtime asked for its management token: only NEXUS Desktop may read this.
    NeedsDesktop,
    /// The route is missing (older runtime) or the answer was not understood.
    Unavailable,
}

/// The whole read-only node view.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct NodeStatus {
    pub runtime_url: String,
    /// False when the runtime did not answer at all.
    pub reachable: bool,
    pub swarm: Option<SwarmView>,
    pub training: TrainingView,
}

/// Keeps printable characters only and caps the length (CWE-117 log/display injection, CWE-400).
fn clean(s: &str) -> String {
    s.chars().filter(|c| !c.is_control()).take(MAX_TEXT).collect()
}

/// Reads a count that may be a number or an array (NEXUS sends `swarms` as a list).
fn count(v: Option<&Value>) -> u64 {
    match v {
        Some(Value::Number(n)) => n.as_u64().unwrap_or(0),
        Some(Value::Array(a)) => a.len() as u64,
        _ => 0,
    }
}

/// Parses `GET /v1/nexus/swarm/status`. Returns None when the answer is not an object with a `state`.
///
/// Security: only allow-listed fields are read; the public address and peer details are ignored (CWE-200).
pub fn parse_swarm(v: &Value) -> Option<SwarmView> {
    let state = v.get("state")?.as_str()?;
    let state = match state {
        "on" | "off" | "killed" => state.to_string(),
        _ => "unknown".to_string(),
    };
    Some(SwarmView {
        state,
        networking: clean(v.get("networking").and_then(Value::as_str).unwrap_or("unknown")),
        kill_engaged: v.get("kill_engaged").and_then(Value::as_bool).unwrap_or(false),
        lan_listen: v.get("lan_listen").and_then(Value::as_bool).unwrap_or(false),
        peers: count(v.get("peers")),
        swarms: count(v.get("swarms")),
        node_id: v
            .get("node_id")
            .and_then(Value::as_str)
            .map(|s| clean(s).chars().filter(|c| c.is_ascii_alphanumeric()).take(16).collect::<String>())
            .filter(|s| !s.is_empty()),
    })
}

/// Parses `GET /v1/nexus/network/training` with its HTTP status.
///
/// 401/403 mean the runtime wants its management token ([`TrainingView::NeedsDesktop`]); anything else that is not
/// a 2xx `{ "ok": true, ... }` object is [`TrainingView::Unavailable`].
pub fn parse_training(status: u16, v: Option<&Value>) -> TrainingView {
    if status == 401 || status == 403 {
        return TrainingView::NeedsDesktop;
    }
    let Some(v) = v.filter(|_| (200..300).contains(&status)) else { return TrainingView::Unavailable };
    if v.get("ok").and_then(Value::as_bool) != Some(true) {
        return TrainingView::Unavailable;
    }
    let list = v.get("models").and_then(Value::as_array).map(Vec::as_slice).unwrap_or(&[]);
    let models = list
        .iter()
        .filter_map(|m| {
            let name = m.get("model")?.as_str()?;
            Some(TrainingModel {
                model: clean(name),
                enabled: m.get("enabled").and_then(Value::as_bool).unwrap_or(false),
                publish: m.get("publish").and_then(Value::as_bool).unwrap_or(false),
            })
        })
        .take(MAX_MODELS)
        .collect();
    TrainingView::Shown {
        loop_enabled: v.get("loop_enabled").and_then(Value::as_bool).unwrap_or(false),
        require_dp: v.pointer("/policy/require_dp").and_then(Value::as_bool).unwrap_or(false),
        models,
        more: list.len() > MAX_MODELS,
    }
}

/// `GET url` and return (status, capped JSON body). Err(()) when nothing answered.
fn get(agent: &ureq::Agent, url: &str) -> Result<(u16, Option<Value>), ()> {
    let resp = agent.get(url).call().map_err(|_| ())?;
    let status = resp.status().as_u16();
    let mut bytes = Vec::new();
    // SECURITY: read at most MAX_BODY + 1 bytes and drop oversized answers (CWE-400).
    let _ = resp.into_body().into_reader().take(MAX_BODY + 1).read_to_end(&mut bytes);
    let body = if bytes.len() as u64 > MAX_BODY { None } else { serde_json::from_slice(&bytes).ok() };
    Ok((status, body))
}

/// Reads both status routes from the runtime at `runtime_url` (must be a loopback NEXUS URL).
///
/// Security: refuses non-loopback URLs before any I/O (CWE-918); GET only, never a toggle (AC-6).
pub fn read_from(runtime_url: &str) -> NodeStatus {
    let mut out = NodeStatus {
        runtime_url: runtime_url.to_string(),
        reachable: false,
        swarm: None,
        training: TrainingView::Unavailable,
    };
    if !nexus::is_engine_url(runtime_url) {
        return out;
    }
    let agent = nexus::probe_agent();
    if let Ok((status, body)) = get(&agent, &format!("{runtime_url}/v1/nexus/swarm/status")) {
        out.reachable = true;
        if (200..300).contains(&status) {
            out.swarm = body.as_ref().and_then(parse_swarm);
        }
    }
    if let Ok((status, body)) = get(&agent, &format!("{runtime_url}/v1/nexus/network/training")) {
        out.reachable = true;
        out.training = parse_training(status, body.as_ref());
    }
    out
}

/// Reads the node status of the discovered local NEXUS Runtime.
pub fn read() -> NodeStatus {
    read_from(&nexus::discover_endpoints().runtime_url)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::io::Write;
    use std::net::TcpListener;

    #[test]
    fn swarm_view_keeps_only_allow_listed_fields() {
        let v = json!({"ok": true, "state": "on", "networking": "running\u{1b}[2J", "kill_engaged": false,
            "lan_listen": true, "peers": 3, "swarms": ["a", "b"], "public_address": "203.0.113.9:4000",
            "node_id": "abcdef0123456789abcdef", "banned_peers": 9});
        let s = parse_swarm(&v).unwrap();
        assert_eq!(s.state, "on");
        assert_eq!(s.networking, "running[2J");
        assert_eq!((s.peers, s.swarms), (3, 2));
        assert_eq!(s.node_id.as_deref(), Some("abcdef0123456789"));
        let text = serde_json::to_string(&s).unwrap();
        assert!(!text.contains("203.0.113.9") && !text.contains("banned"));
        assert_eq!(parse_swarm(&json!({"state": "weird"})).unwrap().state, "unknown");
        assert!(parse_swarm(&json!({"ok": false})).is_none());
    }

    #[test]
    fn training_view_handles_token_caps_and_errors() {
        assert_eq!(parse_training(401, None), TrainingView::NeedsDesktop);
        assert_eq!(parse_training(403, Some(&json!({}))), TrainingView::NeedsDesktop);
        assert_eq!(parse_training(404, None), TrainingView::Unavailable);
        assert_eq!(parse_training(200, Some(&json!({"ok": false, "error": "x"}))), TrainingView::Unavailable);
        let models: Vec<Value> =
            (0..40).map(|i| json!({"model": format!("m{i}"), "enabled": i == 0, "publish": false})).collect();
        let v = json!({"ok": true, "loop_enabled": true, "policy": {"require_dp": true}, "models": models});
        match parse_training(200, Some(&v)) {
            TrainingView::Shown { loop_enabled, require_dp, models, more } => {
                assert!(loop_enabled && require_dp && more);
                assert_eq!(models.len(), MAX_MODELS);
                assert!(models[0].enabled && !models[1].enabled);
            }
            other => panic!("{other:?}"),
        }
    }

    #[test]
    fn refuses_non_loopback_and_reads_a_fake_runtime_with_get_only() {
        let off = read_from("http://192.0.2.1:11436");
        assert!(!off.reachable && off.swarm.is_none());

        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let port = listener.local_addr().unwrap().port();
        let server = std::thread::spawn(move || {
            let mut methods = Vec::new();
            for _ in 0..2 {
                let (mut sock, _) = listener.accept().unwrap();
                let mut buf = [0u8; 2048];
                let n = std::io::Read::read(&mut sock, &mut buf).unwrap();
                let req = String::from_utf8_lossy(&buf[..n]).to_string();
                methods.push(req.split(' ').next().unwrap_or("").to_string());
                let (code, body) = if req.contains("/swarm/status") {
                    ("200 OK", r#"{"ok":true,"state":"off","networking":"not running","peers":0,"swarms":[]}"#)
                } else {
                    ("401 Unauthorized", r#"{"error":"management token required"}"#)
                };
                let _ = write!(
                    sock,
                    "HTTP/1.1 {code}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
            }
            methods
        });
        let st = read_from(&format!("http://127.0.0.1:{port}"));
        let methods = server.join().unwrap();
        assert!(methods.iter().all(|m| m == "GET"), "{methods:?}");
        assert!(st.reachable);
        assert_eq!(st.swarm.unwrap().state, "off");
        assert_eq!(st.training, TrainingView::NeedsDesktop);
    }
}

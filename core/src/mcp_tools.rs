//! mcp_tools.rs -- read-only MCP-NX tool listing from the local NEXUS Proxy (HX-17).
//!
//! Purpose: the hybrid IDE + ADE shows which MCP tools the local NEXUS Proxy's MCP-NX layer knows (server, name,
//! one-line purpose, side-effect class, parameter names), as the first step toward using MCP-NX as an optional agent
//! tool source. This step only LISTS tools; nothing here runs one. Plan: docs/roadmap/HYBRID-IDE-ADE-PLAN.md (HX-17);
//! feature page docs/features/mcp-nx-tools.md.
//!
//! Input: one `GET /v1/nexus/mcp/tools` answer from NEXUS Proxy on `127.0.0.1` (nexus-engine e79c9bb3). The route is
//! off unless the proxy runs with `NEXUS_MCP_NX=1` (404 `mcp_nx_off`) and is a management read: with
//! `NEXUS_MANAGEMENT_TOKEN` set it answers 401, because the IDE never holds that token.
//! Output: a [`ToolsView`] (`Shown` / `Off` / `NeedsDesktop` / `Unavailable`) with allow-listed, capped fields.
//!
//! Security:
//!   - READ-ONLY: GET only; no tool is executed and no tool call is built from this list (OWASP LLM06, NIST AC-6).
//!   - Loopback only: the URL is checked by `nexus::is_engine_url` before any I/O; the probe agent follows no
//!     redirects and ignores env proxies (CWE-918, CWE-601, NIST SC-7).
//!   - Bounded: body at most [`MAX_BODY`], at most [`MAX_TOOLS`] tools and [`MAX_PARAMS`] parameter names each,
//!     every string cleaned of control characters and capped (CWE-400, CWE-117).
//!   - Allow-listed: `class` must be readonly|write|destructive, server/tool/parameter names must match a name
//!     charset; anything else drops the entry. The full input schema is NOT kept, only top-level parameter names,
//!     so schema text written by a tool author never reaches the model or the screen as markup (CWE-20, CWE-79).
//!   - No API key or management token is sent or stored (CWE-522).
//!
//! Dependencies: `ureq` and `serde_json`, already used by `nexus.rs` (no new crates).
use std::io::Read;

use serde::Serialize;
use serde_json::Value;

use crate::nexus;

/// Biggest listing read (the route can return up to 8,192 tools with schemas; CWE-400).
pub const MAX_BODY: u64 = 2 << 20;
/// Most tools kept for display.
pub const MAX_TOOLS: usize = 500;
/// Most parameter names kept per tool.
pub const MAX_PARAMS: usize = 16;
/// Longest one-line purpose kept.
const MAX_DESC: usize = 200;
/// Longest server, tool or parameter name kept.
const MAX_NAME: usize = 64;

/// One listed tool.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct McpTool {
    pub server: String,
    pub name: String,
    /// One-line purpose, cleaned text.
    pub description: String,
    /// "readonly", "write" or "destructive".
    pub class: String,
    /// Top-level parameter names from the input schema (names only).
    pub params: Vec<String>,
}

/// What the IDE can show about the proxy's MCP-NX tools.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum ToolsView {
    /// The listing, with the proxy's own count and whether either side cut it.
    Shown { tools: Vec<McpTool>, total: u64, truncated: bool },
    /// The proxy runs without `NEXUS_MCP_NX=1`.
    Off,
    /// The proxy has a management token; the person opens NEXUS Desktop instead.
    NeedsDesktop,
    /// Not running, an older proxy without the route, or an answer we could not read.
    Unavailable,
}

/// Keeps printable characters only (no control characters), capped at `max` characters.
fn clean(s: &str, max: usize) -> String {
    s.chars().filter(|c| !c.is_control()).take(max).collect::<String>().trim().to_string()
}

/// A server, tool or parameter name: 1..=64 of `[A-Za-z0-9_.:-]`.
fn name_ok(s: &str) -> bool {
    !s.is_empty() && s.len() <= MAX_NAME && s.bytes().all(|b| b.is_ascii_alphanumeric() || b"_.:-".contains(&b))
}

/// Parses one tool entry; None drops it (bad name, unknown class).
fn parse_tool(v: &Value) -> Option<McpTool> {
    let s = |k: &str| v.get(k).and_then(Value::as_str);
    let server = s("server").filter(|x| name_ok(x))?;
    let name = s("name").filter(|x| name_ok(x))?;
    let class = s("class").filter(|c| matches!(*c, "readonly" | "write" | "destructive"))?;
    let params = v
        .get("input_schema")
        .and_then(|x| x.get("properties"))
        .and_then(Value::as_object)
        .map(|m| m.keys().filter(|k| name_ok(k)).take(MAX_PARAMS).cloned().collect())
        .unwrap_or_default();
    Some(McpTool {
        server: server.to_string(),
        name: name.to_string(),
        description: clean(s("description").unwrap_or(""), MAX_DESC),
        class: class.to_string(),
        params,
    })
}

/// Maps the route's status and body to a view.
pub fn parse_listing(status: u16, body: Option<&Value>) -> ToolsView {
    match status {
        200..=299 => {}
        401 | 403 => return ToolsView::NeedsDesktop,
        404 if body.and_then(|b| b.get("code")).and_then(Value::as_str) == Some("mcp_nx_off") => return ToolsView::Off,
        _ => return ToolsView::Unavailable,
    }
    let Some(b) = body else { return ToolsView::Unavailable };
    // The route always says read_only: true; anything else is not the answer we expect.
    if b.get("read_only").and_then(Value::as_bool) != Some(true) {
        return ToolsView::Unavailable;
    }
    let Some(list) = b.get("tools").and_then(Value::as_array) else { return ToolsView::Unavailable };
    let tools: Vec<McpTool> = list.iter().filter_map(parse_tool).take(MAX_TOOLS).collect();
    let total = b.get("count").and_then(Value::as_u64).unwrap_or(list.len() as u64).min(1 << 20);
    let truncated = b.get("truncated").and_then(Value::as_bool).unwrap_or(false) || list.len() > MAX_TOOLS;
    ToolsView::Shown { tools, total, truncated }
}

/// Reads the listing from the proxy at `proxy_url` (must be a loopback NEXUS URL), optionally one class only.
///
/// Security: refuses non-loopback URLs before any I/O (CWE-918); the class is one of three constants, so nothing
/// from outside is put into the query (CWE-74); GET only (AC-6).
pub fn read_from(proxy_url: &str, class: Option<&str>) -> ToolsView {
    if !nexus::is_engine_url(proxy_url) {
        return ToolsView::Unavailable;
    }
    let q = match class {
        None => "",
        Some("readonly") => "?class=readonly",
        Some("write") => "?class=write",
        Some("destructive") => "?class=destructive",
        Some(_) => return ToolsView::Unavailable,
    };
    let agent = nexus::probe_agent();
    let Ok(resp) = agent.get(&format!("{proxy_url}/v1/nexus/mcp/tools{q}")).call() else {
        return ToolsView::Unavailable;
    };
    let status = resp.status().as_u16();
    let mut bytes = Vec::new();
    // SECURITY: read at most MAX_BODY + 1 bytes and drop an oversized answer (CWE-400).
    let _ = resp.into_body().into_reader().take(MAX_BODY + 1).read_to_end(&mut bytes);
    let body: Option<Value> = if bytes.len() as u64 > MAX_BODY { None } else { serde_json::from_slice(&bytes).ok() };
    parse_listing(status, body.as_ref())
}

/// Reads the listing from the discovered local NEXUS Proxy.
pub fn read(class: Option<&str>) -> ToolsView {
    read_from(&nexus::discover_endpoints().proxy_url, class)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::io::Write;
    use std::net::TcpListener;

    #[test]
    fn listing_keeps_allow_listed_fields_only_hx17() {
        let v = json!({"count": 4, "truncated": false, "read_only": true, "tools": [
            {"id": "t1", "server": "fs", "name": "read_file", "description": "Read a file\u{1b}[2J <b>now</b>",
             "input_schema": {"type": "object", "properties": {"path": {"type": "string"}, "bad key": {}}},
             "class": "readonly", "read_only": true, "embedding": [0.1]},
            {"id": "t2", "server": "fs", "name": "rm_rf", "class": "destructive", "input_schema": {}},
            {"id": "t3", "server": "x y", "name": "n", "class": "readonly"},
            {"id": "t4", "server": "git", "name": "push", "class": "admin"}
        ]});
        let ToolsView::Shown { tools, total, truncated } = parse_listing(200, Some(&v)) else { panic!("not shown") };
        assert_eq!((total, truncated, tools.len()), (4, false, 2));
        assert_eq!(tools[0].description, "Read a file[2J <b>now</b>");
        assert_eq!(tools[0].params, vec!["path".to_string()]);
        assert_eq!(tools[1].class, "destructive");
        let text = serde_json::to_string(&tools).unwrap();
        assert!(!text.contains("embedding") && !text.contains("\"id\"") && !text.contains("input_schema"));
    }

    #[test]
    fn statuses_map_to_views_hx17() {
        assert_eq!(parse_listing(404, Some(&json!({"code": "mcp_nx_off"}))), ToolsView::Off);
        assert_eq!(parse_listing(404, Some(&json!({"code": "other"}))), ToolsView::Unavailable);
        assert_eq!(parse_listing(401, None), ToolsView::NeedsDesktop);
        assert_eq!(parse_listing(403, None), ToolsView::NeedsDesktop);
        assert_eq!(parse_listing(500, None), ToolsView::Unavailable);
        // Not the expected shape: no read_only marker.
        assert_eq!(parse_listing(200, Some(&json!({"tools": []}))), ToolsView::Unavailable);
    }

    #[test]
    fn long_lists_are_cut_and_marked_hx17() {
        let tools: Vec<Value> = (0..MAX_TOOLS + 5)
            .map(|i| json!({"server": "s", "name": format!("t{i}"), "class": "write"}))
            .collect();
        let v = json!({"count": tools.len(), "truncated": false, "read_only": true, "tools": tools});
        let ToolsView::Shown { tools, truncated, .. } = parse_listing(200, Some(&v)) else { panic!() };
        assert_eq!(tools.len(), MAX_TOOLS);
        assert!(truncated);
    }

    #[test]
    fn non_loopback_is_refused_before_io_hx17() {
        assert_eq!(read_from("http://10.0.0.5:11435", None), ToolsView::Unavailable);
        assert_eq!(read_from("http://127.0.0.1:11435", Some("x&y=1")), ToolsView::Unavailable);
    }

    #[test]
    fn reads_a_fake_proxy_with_get_only_hx17() {
        let l = TcpListener::bind("127.0.0.1:0").unwrap();
        let port = l.local_addr().unwrap().port();
        let h = std::thread::spawn(move || {
            let (mut s, _) = l.accept().unwrap();
            let mut buf = [0u8; 2048];
            let n = std::io::Read::read(&mut s, &mut buf).unwrap();
            let req = String::from_utf8_lossy(&buf[..n]).to_string();
            let body = r#"{"count":1,"truncated":false,"read_only":true,"tools":[{"server":"fs","name":"list","description":"List","class":"readonly","input_schema":{"properties":{"dir":{}}}}]}"#;
            write!(s, "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}", body.len()).unwrap();
            req
        });
        let v = read_from(&format!("http://127.0.0.1:{port}"), Some("readonly"));
        let req = h.join().unwrap();
        assert!(req.starts_with("GET /v1/nexus/mcp/tools?class=readonly "), "{req}");
        assert!(!req.to_ascii_lowercase().contains("authorization"));
        let ToolsView::Shown { tools, .. } = v else { panic!("{v:?}") };
        assert_eq!(tools[0].params, vec!["dir".to_string()]);
    }

    /// Real check against a running nexus-proxy; set P2PIDE_REAL_MCP_URL (e.g. `http://127.0.0.1:11435`) and
    /// P2PIDE_REAL_MCP_EXPECT = shown | off | needs_desktop (scripts/mcp_tools_e2e.sh). Without them it returns early.
    #[test]
    fn real_proxy_listing_hx17() {
        let (Ok(url), Ok(want)) = (std::env::var("P2PIDE_REAL_MCP_URL"), std::env::var("P2PIDE_REAL_MCP_EXPECT")) else {
            return;
        };
        let v = read_from(&url, None);
        eprintln!("real listing: {v:?}");
        match want.as_str() {
            "shown" => {
                let ToolsView::Shown { tools, total, .. } = &v else { panic!("{v:?}") };
                assert_eq!(*total, 3);
                assert!(tools.iter().any(|t| t.server == "fs" && t.name == "read_file" && t.params == ["path"]));
                let ToolsView::Shown { tools, .. } = read_from(&url, Some("destructive")) else { panic!() };
                assert!(tools.len() == 1 && tools[0].class == "destructive", "{tools:?}");
            }
            "off" => assert_eq!(v, ToolsView::Off),
            "needs_desktop" => assert_eq!(v, ToolsView::NeedsDesktop),
            other => panic!("unknown expectation {other}"),
        }
    }
}

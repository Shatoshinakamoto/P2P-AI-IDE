/**
 * File: site/assets/ide-visuals.js
 * Purpose: Interactive architecture & security-flow visualizers and theme/nav toggles for NEXUS P2P IDE.
 * Security: Strict CSP compliant (no inline script, no innerHTML — uses textContent only, CWE-79).
 */

const FLOWS = {
  agent: [
    {
      title: '1. Folder Open & Path Confinement',
      body: 'You pick a project folder through the native OS dialog. Rust core/ confines every read, search, and diff strictly inside that root, rejecting symlink escapes and oversized files (CWE-22, CWE-400).',
      meta: 'Boundary: core/src/fs.rs · Read-only until explicit diff acceptance',
    },
    {
      title: '2. Gateway & OS Keychain',
      body: 'Agent chat connects to your chosen NEXUS P2P Network gateway or local NEXUS Engine profile. Gateway API keys live in the OS keychain and are never printed back to the webview (CWE-312).',
      meta: 'Boundary: core/src/gateways.rs · TLS + signed public directory support',
    },
    {
      title: '3. Diff-Before-Write Review',
      body: 'The agent can propose edits, never silently overwrite files. Every proposed change queues under Changes to review with a side-by-side Monaco diff and stale-disk detection.',
      meta: 'Boundary: app/src/views/Review.tsx · Accept and save / Reject',
    },
    {
      title: '4. Per-Run Sandbox Approval',
      body: 'When the agent asks to run tests or commands, a card displays the exact command and sandbox backend (Gateway node, local OS sandbox, or Docker/Podman with no network). Nothing runs until you click Allow run.',
      meta: 'Boundary: core/src/sandbox.rs · Zero network inside sandbox',
    },
    {
      title: '5. Git Source Control & Audit',
      body: 'Review staged diffs and commit using the git already installed on your machine, with full HistoryTest evidence and SECURITY-LOG traceability.',
      meta: 'Boundary: core/src/git.rs · Local git only',
    },
  ],
  extensions: [
    {
      title: '1. Open VSX Registry Only',
      body: 'NEXUS P2P IDE queries only the open-source Eclipse Open VSX registry and never contacts the proprietary Visual Studio Marketplace.',
      meta: 'Registry: open-vsx.org · Zero Microsoft telemetry',
    },
    {
      title: '2. Signature & Hash Verification',
      body: 'Before any extension archive is unpacked, the Rust core verifies its SHA-256 digest and publisher signature and enforces size bounds (CWE-345, CWE-400).',
      meta: 'Check: SHA-256 + manifest validation before activation',
    },
    {
      title: '3. Isolated Node Extension Host',
      body: 'Extensions run inside an isolated Node extension host wired to @codingame/monaco-vscode-api, separated from the Tauri privileged shell and OS keychain.',
      meta: 'Runtime: I6a–I6d extension host · Strict webview CSP',
    },
  ],
  ecosystem: [
    {
      title: '1. IDE Chat & Engine Routing (HX-12 / I8a)',
      body: 'You send a prompt from Agent Chat or the VS Code companion extension. The IDE attaches your selected gateway, licence policy, and target model profile.',
      meta: 'Files: docs/features/engine-routing.md · docs/features/vscode-extension.md',
    },
    {
      title: '2. Gateway & NEXUS Engine Dispatch',
      body: 'The NEXUS P2P Network gateway authenticates your key, applies trust-tier and licence-awareness rules, and routes inference to a local NEXUS Engine runtime or a verified peer node.',
      meta: 'Runtime: nexus-runtime serve --port 11436 · P2P gateway :8080',
    },
    {
      title: '3. Served Engine Attribution Badge',
      body: 'Every streamed response returns served_model_engine metadata so both the desktop IDE and VS Code extension show exactly which engine and node answered your prompt.',
      meta: 'Feature: HX-12 / I8a · Transparent provenance on every answer',
    },
    {
      title: '4. Read-Only MCP-NX Tools (HX-17)',
      body: 'When enabled, the agent can call read-only NEXUS MCP-NX tools (model inspection, runtime status, workspace context) with a mandatory per-call approval card before execution.',
      meta: 'Boundary: docs/features/mcp-nx-tools.md · Read-only + per-call approval',
    },
    {
      title: '5. Diff Review & Sandboxed Verification',
      body: 'Code changes land as reviewable Monaco diffs and test commands execute inside a network-isolated local OS sandbox, container, or gateway runner.',
      meta: 'Rule: Never writes or executes without explicit human approval',
    },
  ],
  profiles: [
    {
      title: '1. Distribution Profile Manifest (I9 / G-12)',
      body: 'Downstream builds (such as private or organizational editions) supply a typed distribution profile specifying default gateways, branding, and locked security policies without forking the core.',
      meta: 'Spec: docs/features/distribution-profile.md · Zero-fork customization',
    },
    {
      title: '2. ADE Workspace Board (G-20)',
      body: 'Organize multi-step engineering goals on the ADE board (shared record shape with NEXUS Engine Desktop Develop tab). Agents request review instead of marking tasks done.',
      meta: 'Spec: docs/features/ade-board.md · Evidence-before-done',
    },
    {
      title: '3. Project Memory Snapshot',
      body: 'Sync deterministic, user-reviewed project memory snapshots across IDE sessions so agents retain repository conventions without silent prompt injection.',
      meta: 'Spec: docs/features/project-memory-snapshot.md · User-editable only',
    },
    {
      title: '4. NXE Encrypted Settings Share Codes (HX-16)',
      body: 'Export non-secret workspace and gateway profiles using the NEXUS Engine-compatible NXE envelope (HKDF context + lookup ID) while keeping OS keychain secrets local.',
      meta: 'Spec: docs/features/settings-export.md · Secrets never leave keychain',
    },
  ],
};

function initThemeAndNav() {
  const toggle = document.querySelector('[data-theme-toggle]');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', cur);
      try { localStorage.setItem('nexus-theme', cur); } catch { /* ignore */ }
    });
  }
  const navBtn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary');
  if (navBtn && nav) {
    navBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      navBtn.setAttribute('aria-expanded', String(open));
    });
  }
}

function initVisualizers() {
  document.querySelectorAll('[data-viz-flow]').forEach((panel) => {
    const key = panel.getAttribute('data-viz-flow');
    const stages = key ? FLOWS[key] : null;
    if (!stages || !stages.length) return;
    const btnWrap = panel.querySelector('[data-viz-buttons]');
    const titleEl = panel.querySelector('[data-viz-title]');
    const bodyEl = panel.querySelector('[data-viz-body]');
    const metaEl = panel.querySelector('[data-viz-meta]');
    if (!btnWrap || !titleEl || !bodyEl || !metaEl) return;

    const buttons = [];
    const select = (idx) => {
      const item = stages[idx];
      titleEl.textContent = item.title;
      bodyEl.textContent = item.body;
      metaEl.textContent = item.meta;
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    };

    stages.forEach((s, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'viz-stage-btn';
      b.textContent = s.title;
      b.addEventListener('click', () => select(idx));
      btnWrap.appendChild(b);
      buttons.push(b);
    });
    select(0);
  });
}

initThemeAndNav();
initVisualizers();

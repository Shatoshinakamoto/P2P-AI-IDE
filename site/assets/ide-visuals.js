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

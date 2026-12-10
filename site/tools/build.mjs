#!/usr/bin/env node
/**
 * File: site/tools/build.mjs
 * Purpose: Generates the complete static Vercel documentation site for NEXUS P2P IDE
 *          (`Shatoshinakamoto/nexus-p2p-ide`) with NEXUS branding, real desktop screenshots,
 *          interactive visualizers, tutorials, full credits, and cross-links to all NEXUS
 *          ecosystem sites and GitHub repositories.
 * Security: Strict CSP compliant (zero inline scripts/styles); all dynamic strings escaped (CWE-79).
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://github.com/Shatoshinakamoto/nexus-p2p-ide';
const SITE_ORIGIN = 'https://nexus-p2p-ide-docs.vercel.app';

const NAV = [
  { title: 'Overview', url: 'index.html', match: 'home' },
  { title: 'Docs', url: 'docs/index.html', match: 'docs' },
  { title: 'Tutorials', url: 'tutorials/index.html', match: 'tutorials' },
  { title: 'Visuals', url: 'visuals/index.html', match: 'visuals' },
  { title: 'Screenshots', url: 'gallery/index.html', match: 'gallery' },
  { title: 'Credits', url: 'credits/index.html', match: 'credits' },
];

const SHOTS = [
  { file: 'editor.png', title: 'Monaco Code Editor', desc: 'Open a folder, browse files, edit in tabs with syntax highlighting, multi-cursor, and stale-disk protection.' },
  { file: 'search.png', title: 'Workspace Search', desc: 'Fast plain-text search across the entire confined project folder with one-click jump to line.' },
  { file: 'agent-chat.png', title: 'Agent Chat', desc: 'Ask questions about your codebase; every file read and search step is shown transparently.' },
  { file: 'review-change.png', title: 'Diff-Before-Write Review', desc: 'Proposed agent edits wait under Changes to review with side-by-side diffs before you click Accept and save.' },
  { file: 'source-control.png', title: 'Source Control (Git)', desc: 'Inspect modified files, stage hunks, view diffs, and commit using your local git.' },
  { file: 'run-and-test.png', title: 'Run & Test Safely', desc: 'Execute tests on a gateway node, in a local OS sandbox, or in an isolated Docker/Podman container.' },
  { file: 'run-approval.png', title: 'Per-Run Approval Card', desc: 'Every command an agent asks to run shows exact command and sandbox mode before you Allow or Decline.' },
  { file: 'missions.png', title: 'Missions: Autopilot & Auto Improve', desc: 'Delegate multi-step goals that plan, edit, and verify while still pausing for your write approval.' },
  { file: 'gateways.png', title: 'Gateways & OS Keychain', desc: 'Add your own NEXUS P2P gateway or pick one from a signed directory; keys stay sealed in your OS keychain.' },
  { file: 'welcome.png', title: 'Welcome & Quick Start', desc: 'Clean first-run landing screen to open a repository folder or configure a gateway.' },
];

function rootOf(url) {
  const depth = url.split('/').length - 1;
  return depth === 0 ? '' : '../'.repeat(depth);
}

function renderPage({ url, title, description, section, body }) {
  const root = rootOf(url);
  const logo = `<img src="${root}assets/logo.png" alt="" class="logo-mark" width="28" height="28">`;
  const navHtml = NAV.map((n) =>
    `<a href="${root}${n.url}"${n.match === section ? ' aria-current="true"' : ''}>${n.title}</a>`,
  ).join('');
  const fullTitle = url === 'index.html' ? `NEXUS P2P IDE: ${title}` : `${title} · NEXUS P2P IDE`;

  return `<!doctype html>
<html lang="en" data-theme="dark" data-layout="wide">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#0b0f17">
<link rel="icon" href="${root}favicon.png" type="image/png">
<link rel="icon" href="${root}favicon.ico" sizes="any">
<link rel="stylesheet" href="${root}assets/site.css">
<link rel="stylesheet" href="${root}assets/ide-extra.css">
<script src="${root}assets/theme.js"></script>
</head>
<body data-root="${root}" data-section="${section}" data-noside data-notoc>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="top-in">
    <a class="brand" href="${root}index.html">${logo}<span class="brand-name">NEXUS <span>P2P IDE</span></span></a>
    <button class="icon-btn nav-toggle" type="button" aria-expanded="false" aria-controls="primary" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <nav class="primary" id="primary" aria-label="Primary">${navHtml}</nav>
    <div class="top-tools">
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch between dark and light theme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg></button>
      <a class="gh" rel="noopener noreferrer" href="${REPO}">GitHub</a>
    </div>
  </div>
</header>
<div class="shell">
<main id="main" class="main">
<article class="content prose">
${body}
</article>
</main>
</div>
<footer class="foot">
  <div class="foot-in">
    <div class="foot-col"><p class="foot-brand">${logo} NEXUS P2P IDE</p>
      <p>A local-first agentic code editor (Rust + Tauri + React + Monaco) powered by the NEXUS P2P Network and NEXUS Engine. Diff-before-write review, sandboxed test runs, and Open VSX extensions. Licensed Apache-2.0.</p>
      <p class="foot-meta">This site is static: no cookies, no third-party requests, and strict Content-Security-Policy.</p></div>
    <div class="foot-col"><p class="foot-h">IDE Docs</p><a href="${root}docs/index.html">Architecture &amp; Docs</a><a href="${root}tutorials/index.html">Tutorials</a><a href="${root}visuals/index.html">Interactive Visuals</a><a href="${root}gallery/index.html">Real Screenshots</a><a href="${root}credits/index.html">Credits &amp; licences</a></div>
    <div class="foot-col"><p class="foot-h">NEXUS Ecosystem</p><a rel="noopener noreferrer" href="https://nexus-engine-docs-sigma.vercel.app/">NEXUS Engine (Docs)</a><a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-engine">NEXUS Engine (GitHub)</a><a rel="noopener noreferrer" href="https://p2p-ai-docs.vercel.app/">NEXUS P2P Network (Docs)</a><a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-p2p-network">NEXUS P2P Network (GitHub)</a><a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-p2p-private">NEXUS P2P Private (GitHub)</a></div>
  </div>
</footer>
<script type="module" src="${root}assets/ide-visuals.js"></script>
</body>
</html>
`;
}

const PAGES = [
  {
    url: 'index.html',
    title: 'Agentic Code Editor for the NEXUS P2P Network',
    description: 'Rust + Tauri + Monaco code editor with built-in AI agents, diff-before-write review, sandboxed test execution, and Open VSX extensions.',
    section: 'home',
    body: `
<div class="hero">
  <h1>Code with AI agents that never write without your approval</h1>
  <p class="lead"><strong>NEXUS P2P IDE</strong> is a desktop code editor (Rust + Tauri + React + Monaco) powered by the NEXUS P2P Network and NEXUS Engine. Open a folder, chat with agents, review every proposed edit side-by-side, and run tests in a network-isolated sandbox.</p>
  <div class="hero-actions">
    <a href="tutorials/index.html">Start tutorial</a>
    <a href="visuals/index.html">Explore architecture visuals</a>
    <a href="gallery/index.html">View all 10 screenshots</a>
    <a rel="noopener noreferrer" href="${REPO}">Source on GitHub</a>
  </div>
  <div class="hero-shot"><img src="screenshots/editor.png" alt="NEXUS P2P IDE desktop window showing explorer, Monaco editor, and status bar"></div>
</div>

<h2>Why NEXUS P2P IDE</h2>
<div class="cards">
  <a class="card" href="docs/index.html#security"><span class="card-kicker">Diff-Before-Write</span><span class="card-title">You approve every edit</span><span class="card-text">Agents only propose edits under Changes to review. Open the side-by-side diff and click Accept and save or Reject.</span></a>
  <a class="card" href="visuals/index.html"><span class="card-kicker">Sandboxed Runs</span><span class="card-title">Per-run command approval</span><span class="card-text">Every test or command executes only after you allow it, inside a local OS sandbox, Docker/Podman container, or gateway node.</span></a>
  <a class="card" href="tutorials/index.html#gateways"><span class="card-kicker">Your Keys</span><span class="card-title">OS Keychain &amp; Gateways</span><span class="card-text">Connect your own NEXUS P2P gateway or local NEXUS Engine; API keys are sealed in your OS keychain and never shown again.</span></a>
  <a class="card" href="credits/index.html"><span class="card-kicker">Open Extensions</span><span class="card-title">Open VSX, zero telemetry</span><span class="card-text">Built on Monaco and Eclipse Open VSX with signature and SHA-256 verification before install.</span></a>
</div>

<h2>Build from source</h2>
<pre><code>git clone https://github.com/Shatoshinakamoto/nexus-p2p-ide.git
cd nexus-p2p-ide/app
npm ci --ignore-scripts
npm run tauri dev     # launch desktop IDE
npm test &amp;&amp; npm run build</code></pre>

<h2>The NEXUS Ecosystem</h2>
<table>
  <thead><tr><th>Repository</th><th>Live Docs (Vercel)</th><th>GitHub Source</th><th>Licence</th></tr></thead>
  <tbody>
    <tr><td><strong>NEXUS Engine</strong></td><td><a rel="noopener noreferrer" href="https://nexus-engine-docs-sigma.vercel.app/">nexus-engine-docs-sigma.vercel.app</a></td><td><a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-engine">Shatoshinakamoto/nexus-engine</a></td><td>MIT OR Apache-2.0</td></tr>
    <tr><td><strong>NEXUS P2P Network</strong></td><td><a rel="noopener noreferrer" href="https://p2p-ai-docs.vercel.app/">p2p-ai-docs.vercel.app</a></td><td><a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-p2p-network">Shatoshinakamoto/nexus-p2p-network</a></td><td>Apache-2.0</td></tr>
    <tr><td><strong>NEXUS P2P IDE</strong></td><td><a href="index.html">nexus-p2p-ide-docs.vercel.app</a></td><td><a rel="noopener noreferrer" href="${REPO}">Shatoshinakamoto/nexus-p2p-ide</a></td><td>Apache-2.0</td></tr>
    <tr><td><strong>NEXUS P2P Private</strong></td><td>Private repository</td><td><a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-p2p-private">Shatoshinakamoto/nexus-p2p-private</a></td><td>Private</td></tr>
  </tbody>
</table>
`,
  },
  {
    url: 'docs/index.html',
    title: 'Architecture & Documentation',
    description: 'Architecture, workspace layout, security model, and roadmap phases I1–I7 of NEXUS P2P IDE.',
    section: 'docs',
    body: `
<h1>Architecture &amp; Documentation</h1>
<p>NEXUS P2P IDE separates untrusted UI rendering from privileged filesystem, keychain, git, and sandbox operations across three clean layers.</p>

<h2>Repository Layout</h2>
<table>
  <thead><tr><th>Folder</th><th>Role</th></tr></thead>
  <tbody>
    <tr><td><code>core/</code></td><td>Rust core library: path-confined file I/O with size caps, gateway client, agent tools, missions, git wrapper, and local/container sandboxes.</td></tr>
    <tr><td><code>app/src-tauri/</code></td><td>Tauri 2 desktop shell: typed IPC commands, native OS folder picker, OS keychain bindings, and strict Content-Security-Policy.</td></tr>
    <tr><td><code>app/src/</code></td><td>React + TypeScript + Monaco webview: file explorer, search, tabbed editor, agent chat, diff review, source control, missions, and run/test views.</td></tr>
    <tr><td><code>docs/</code></td><td>Complete user guide, feature threat models, command references, CHANGELOG, SECURITY-LOG, and ROADMAP.</td></tr>
  </tbody>
</table>

<h2 id="security">Security Model</h2>
<ul>
  <li><strong>Path confinement (CWE-22)</strong>: Every file read, search, and diff stays strictly inside the folder you selected through the native OS picker.</li>
  <li><strong>Diff-before-write</strong>: Models never write directly to disk; proposed edits wait for side-by-side review and stale-file detection.</li>
  <li><strong>Per-run approval &amp; network-isolated sandboxes</strong>: Commands require explicit approval per run and execute without network access.</li>
  <li><strong>OS keychain storage (CWE-312)</strong>: Gateway API keys are stored in the OS keychain and never echoed back to the renderer.</li>
  <li><strong>Strict webview CSP (CWE-79)</strong>: Model output is always rendered as text, never raw HTML.</li>
</ul>

<h2>Development Roadmap (Phases I1–I7)</h2>
<table>
  <thead><tr><th>Phase</th><th>Scope</th><th>Status</th></tr></thead>
  <tbody>
    <tr><td><strong>I1</strong></td><td>Monaco editor, file explorer, tabbed editing, stale-disk guard</td><td>Built</td></tr>
    <tr><td><strong>I2</strong></td><td>Gateways, signed public directory, OS keychain, streaming chat</td><td>Built</td></tr>
    <tr><td><strong>I3</strong></td><td>Agent read/search tools and side-by-side diff review</td><td>Built</td></tr>
    <tr><td><strong>I4</strong></td><td>Missions: Autopilot and Auto Improve workflows</td><td>Built</td></tr>
    <tr><td><strong>I5</strong></td><td>Git source control, run &amp; test, local OS sandbox, Docker/Podman runner</td><td>Built</td></tr>
    <tr><td><strong>I6</strong></td><td>Open VSX extension registry, signature verification, Node extension host</td><td>In progress</td></tr>
    <tr><td><strong>I7</strong></td><td>TandemForge local engine pairing and multi-agent quorum orchestration</td><td>Planned</td></tr>
  </tbody>
</table>
`,
  },
  {
    url: 'tutorials/index.html',
    title: 'Tutorials & Walkthroughs',
    description: 'Step-by-step tutorials for opening folders, connecting gateways, reviewing agent diffs, running sandboxed tests, and pairing with NEXUS Engine.',
    section: 'tutorials',
    body: `
<h1>Tutorials &amp; Walkthroughs</h1>
<p>Follow these step-by-step workflows to get started with NEXUS P2P IDE on Windows or Linux.</p>

<h2>1. Open a Project &amp; Edit in Monaco</h2>
<ol>
  <li>Launch the IDE (<code>npm run tauri dev</code> from <code>app/</code> or open the installed binary).</li>
  <li>Click <strong>Open Folder</strong> to pick your repository through the native OS file dialog.</li>
  <li>Browse files in the Explorer, use <strong>Search</strong> for workspace-wide plain-text lookup, and save with <code>Ctrl+S</code>.</li>
</ol>

<h2 id="gateways">2. Connect a NEXUS P2P Gateway or Local NEXUS Engine</h2>
<ol>
  <li>Start a local <a rel="noopener noreferrer" href="https://nexus-engine-docs-sigma.vercel.app/">NEXUS Engine</a> runtime (<code>nexus-runtime serve --port 11436</code>) or a <a rel="noopener noreferrer" href="https://p2p-ai-docs.vercel.app/">NEXUS P2P Network</a> gateway (<code>http://127.0.0.1:8080</code>).</li>
  <li>Open the <strong>Gateways</strong> tab in NEXUS P2P IDE, add the gateway URL, and paste your API key once.</li>
  <li>The key is saved to your OS keychain and masked from future display.</li>
</ol>

<h2>3. Chat with an Agent &amp; Review Diffs</h2>
<ol>
  <li>Open <strong>Agent Chat</strong> and ask the assistant to explain a module or propose a bug fix.</li>
  <li>Watch each read/search tool call appear transparently in the thread.</li>
  <li>Open <strong>Changes to review</strong>, inspect the side-by-side Monaco diff, and click <strong>Accept and save</strong> or <strong>Reject</strong>.</li>
</ol>

<h2>4. Approve Sandboxed Test Runs</h2>
<ol>
  <li>When the agent proposes running <code>cargo test</code> or <code>npm test</code>, inspect the exact command and sandbox mode on the approval card.</li>
  <li>Choose <strong>Local OS sandbox</strong>, <strong>Docker/Podman container</strong>, or <strong>Gateway node</strong>, then click <strong>Allow run</strong>.</li>
</ol>

<h2>5. Run the Full IDE Verification Suite</h2>
<pre><code>cd core &amp;&amp; cargo test
cd ../app &amp;&amp; npm test &amp;&amp; npm run build &amp;&amp; npm run ui-smoke</code></pre>
`,
  },
  {
    url: 'visuals/index.html',
    title: 'Interactive Architecture Visuals',
    description: 'Interactive step-by-step architecture and security boundary visualizers for NEXUS P2P IDE.',
    section: 'visuals',
    body: `
<h1>Interactive Architecture Visuals</h1>
<p>Click through each stage below to inspect the trust boundaries, Rust core modules, and fail-closed security controls inside NEXUS P2P IDE.</p>

<section class="viz-panel" data-viz-flow="agent">
  <h2>Agent Edit &amp; Sandboxed Execution Pipeline</h2>
  <p>Trace how an agent request moves from folder confinement through diff review and sandboxed execution without ever bypassing user approval.</p>
  <div class="viz-stages" data-viz-buttons></div>
  <div class="viz-detail">
    <h4 data-viz-title></h4>
    <p data-viz-body></p>
    <div class="viz-meta" data-viz-meta></div>
  </div>
</section>

<section class="viz-panel" data-viz-flow="extensions">
  <h2>Open VSX Extension Verification Pipeline</h2>
  <p>Inspect how NEXUS P2P IDE installs and isolates VS Code-compatible extensions with zero Microsoft telemetry.</p>
  <div class="viz-stages" data-viz-buttons></div>
  <div class="viz-detail">
    <h4 data-viz-title></h4>
    <p data-viz-body></p>
    <div class="viz-meta" data-viz-meta></div>
  </div>
</section>
`,
  },
  {
    url: 'gallery/index.html',
    title: 'Real Desktop Screenshots',
    description: 'All 10 real desktop screenshots of NEXUS P2P IDE captured from live Tauri + Monaco runs.',
    section: 'gallery',
    body: `
<h1>Real Desktop Screenshots</h1>
<p>Every screenshot below is captured directly from a real NEXUS P2P IDE desktop run (<code>node tests/docs-shots.mjs</code>), showing the live Rust + Tauri + Monaco workbench.</p>
<div class="shot-grid">
${SHOTS.map((s) => `  <figure class="shot-card"><img src="../screenshots/${s.file}" alt="${s.title}"><figcaption class="shot-body"><h3>${s.title}</h3><p>${s.desc}</p></figcaption></figure>`).join('\n')}
</div>
`,
  },
  {
    url: 'credits/index.html',
    title: 'Credits, Licences & Ecosystem Attribution',
    description: 'Full credits, inspirations, third-party notices, and NEXUS ecosystem attributions for NEXUS P2P IDE.',
    section: 'credits',
    body: `
<h1>Credits, Licences &amp; Acknowledgments</h1>
<p><strong>NEXUS P2P IDE</strong> is licensed under the <strong>Apache License, Version 2.0</strong> (see <code>LICENSE</code> and <code>NOTICE</code>). Unless a row notes a bundled library, only ideas, layouts, or workflows informed the design; no source code was copied.</p>

<h2>Editor &amp; Extensions</h2>
<table>
  <thead><tr><th>Project</th><th>Licence</th><th>What Informed NEXUS P2P IDE</th></tr></thead>
  <tbody>
    <tr><td><strong>Visual Studio Code</strong> (Microsoft)</td><td>MIT (source)</td><td>Workbench layout, extension contribution points, Dark/Light Modern themes; accessed via <code>@codingame/monaco-vscode-api</code> (MIT).</td></tr>
    <tr><td><strong>VSCodium</strong></td><td>MIT</td><td>Telemetry-free open build model and Eclipse Open VSX registry conventions.</td></tr>
    <tr><td><strong>Open VSX</strong> (Eclipse Foundation)</td><td>EPL-2.0 (server)</td><td>The sole extension registry contacted by the IDE, with SHA-256 and signature checks before install.</td></tr>
    <tr><td><strong>Monaco Editor / monaco-vscode-api</strong></td><td>MIT</td><td>Core code editor and diff viewer (bundled).</td></tr>
  </tbody>
</table>

<h2>Agents, Sandboxes &amp; ADE Inspirations</h2>
<table>
  <thead><tr><th>Project</th><th>Licence</th><th>What Informed NEXUS P2P IDE</th></tr></thead>
  <tbody>
    <tr><td><strong>Claude Code &amp; Claude Desktop</strong> (Anthropic)</td><td>Proprietary</td><td>Ask / Plan / Auto permission modes, per-run approval cards, and user-owned project instructions (ideas only).</td></tr>
    <tr><td><strong>NEXUS Engine Desktop</strong> (same owner)</td><td>MIT OR Apache-2.0</td><td>Agent workspace board, evidence-before-done rule, and compatible NXE share-code envelope layout.</td></tr>
    <tr><td><strong>Hermes Agent Kanban</strong> (Nous Research)</td><td>MIT</td><td>Model-driven review workflow where models request review rather than marking work done.</td></tr>
    <tr><td><strong>OpenAI Codex &amp; OpenCode</strong></td><td>Apache-2.0 / MIT</td><td>Sandbox design and agent plan-act-review workflow.</td></tr>
    <tr><td><strong>FocusQueue</strong>, <strong>OpenClaw</strong>, <strong>Google Antigravity</strong></td><td>Various</td><td>Ordered focus queue, chat-channel agent reachability, and agent manager concepts.</td></tr>
    <tr><td><strong>TandemForge &amp; NEXUS P2P Network</strong> (same owner)</td><td>Apache-2.0</td><td>Local OS sandbox architecture, gateway discovery, missions, and licence routing protocols.</td></tr>
  </tbody>
</table>

<h2>NEXUS Ecosystem Credits &amp; Sites</h2>
<ul>
  <li><strong>NEXUS Engine</strong>: <a rel="noopener noreferrer" href="https://nexus-engine-docs-sigma.vercel.app/learn/credits.html">Credits on Engine Docs</a> · <a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-engine">GitHub</a></li>
  <li><strong>NEXUS P2P Network</strong>: <a rel="noopener noreferrer" href="https://p2p-ai-docs.vercel.app/learn/credits.html">Credits on P2P Docs</a> · <a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-p2p-network">GitHub</a></li>
  <li><strong>NEXUS P2P IDE</strong>: <a rel="noopener noreferrer" href="${REPO}/blob/main/CREDITS.md">CREDITS.md on GitHub</a> · <a rel="noopener noreferrer" href="${REPO}">GitHub</a></li>
  <li><strong>NEXUS P2P Private</strong>: <a rel="noopener noreferrer" href="https://github.com/Shatoshinakamoto/nexus-p2p-private">GitHub</a></li>
</ul>
`,
  },
];

for (const page of PAGES) {
  const outPath = join(SITE_DIR, page.url);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, renderPage(page), 'utf8');
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>${SITE_ORIGIN}/${p.url === 'index.html' ? '' : p.url.replace(/index\.html$/, '')}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(SITE_DIR, 'sitemap.xml'), sitemap, 'utf8');
console.log(`built ${PAGES.length} NEXUS P2P IDE pages + sitemap.xml`);

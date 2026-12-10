#!/usr/bin/env node
/**
 * File: site/tools/check.mjs
 * Purpose: Validates internal links, image paths, and strict CSP compliance (zero inline scripts/styles)
 *          across the generated NEXUS P2P IDE Vercel site.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const htmlFiles = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'tools' || name === 'node_modules') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (name.endsWith('.html')) htmlFiles.push(p);
  }
}

walk(SITE_DIR);
let errors = 0;
let checkedLinks = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) {
    console.error(`CSP error: inline <script> in ${file}`);
    errors += 1;
  }
  if (/\son[a-z]+\s*=/i.test(html) || /\sstyle\s*=/i.test(html)) {
    console.error(`CSP error: inline event handler or style attribute in ${file}`);
    errors += 1;
  }
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = m[1];
    if (/^(?:https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split('#')[0].split('?')[0];
    if (!clean) continue;
    const resolved = resolve(dirname(file), clean);
    checkedLinks += 1;
    if (!existsSync(resolved)) {
      console.error(`Broken link/asset in ${file}: ${target} -> ${resolved}`);
      errors += 1;
    }
  }
}

if (errors > 0) {
  console.error(`FAILED: ${errors} problem(s) found`);
  process.exit(1);
}
console.log(`checked ${htmlFiles.length} pages, ${checkedLinks} internal links/assets: no problems`);

/**
 * ExtDetailPanel.tsx -- native detail of one Open VSX extension before install (roadmap HX-6,
 * docs/features/ade-board.md, docs/features/extensions.md).
 *
 * Purpose: shows what the registry says about an extension -- licence, publisher and verified flag, rating, downloads,
 * categories, engine range, dependencies and pack members, and whether it asks for proposed VS Code APIs (which the
 * IDE refuses) -- so the person can decide before clicking Install.
 * Trust boundary: every field is registry text (untrusted). The core already cleaned and capped it and kept only plain
 * https links; this view renders all of it as text (CWE-79). Links are shown as selectable text, not clickable, so the
 * webview never navigates on registry data (CWE-601); the person can copy one into their browser.
 * Registry: Open VSX only (ADR-029 D1; the Visual Studio Marketplace terms limit it to Microsoft products).
 * Dependencies: React, lucide-react icons.
 */
import { BadgeCheck, X } from "lucide-react";
import type { ExtDetail } from "../ipc.ts";

interface Props { detail: ExtDetail; onClose: () => void }

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex gap-2 text-xs">
      <span className="w-24 shrink-0 text-ide-dim">{label}</span>
      <span className="min-w-0 flex-1 select-text break-all text-ide-text">{value}</span>
    </div>
  );
}

export function ExtDetailPanel({ detail: d, onClose }: Props) {
  return (
    <section aria-label={`Details of ${d.display_name || d.name}`} className="flex flex-col gap-1 rounded border border-ide-focus p-2">
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-ide-bright">{d.display_name || d.name}{d.verified && <BadgeCheck size={13} aria-label="Verified namespace on Open VSX" />}</div>
          <div className="text-xs text-ide-dim">{d.namespace}.{d.name} · v{d.version}</div>
        </div>
        <button type="button" aria-label="Close details" onClick={onClose} className="rounded p-1 hover:bg-ide-hover"><X size={13} aria-hidden /></button>
      </div>
      {d.description && <p className="text-xs text-ide-text">{d.description}</p>}
      {d.proposed_api && <p className="text-xs text-[#f48771]">Uses proposed VS Code APIs: the IDE will refuse to install it.</p>}
      <Row label="Licence" value={d.license || "not declared"} />
      <Row label="Publisher" value={d.publisher} />
      <Row label="Rating" value={d.rating >= 0 ? `${d.rating.toFixed(1)} / 5 (${d.review_count} reviews)` : "no reviews"} />
      <Row label="Downloads" value={d.downloads.toLocaleString()} />
      <Row label="Categories" value={d.categories.join(", ")} />
      <Row label="Tags" value={d.tags.slice(0, 12).join(", ")} />
      <Row label="VS Code" value={d.engine} />
      <Row label="Needs" value={d.dependencies.join(", ")} />
      <Row label="Pack of" value={d.bundled.join(", ")} />
      <Row label="Repository" value={d.repository} />
      <Row label="Homepage" value={d.homepage} />
      <Row label="Readme" value={d.readme_url} />
      <p className="text-xs text-ide-dim">The licence is shown as the extension declares it. Check it before use in your project.</p>
    </section>
  );
}

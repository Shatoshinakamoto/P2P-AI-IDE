/**
 * SettingsMove.tsx -- "Move settings": export / import the IDE's gateways, routing and extension list (HX-16).
 *
 * Purpose: take this IDE's setup to another computer. Docs: docs/features/settings-export.md.
 *
 * Security: files are chosen in the OS dialog by Rust; keys and account links are never in the file; import shows a
 * preview first and Apply adds gateways WITHOUT keys (Rust re-validates the bundle). Extension ids are listed for the
 * person to install from Open VSX; nothing is installed here (CWE-494). All text is rendered as React text (CWE-79).
 */
import { useState } from "react";
import { settingsExport, settingsImportApply, settingsImportPreview, settingsShareCreate, settingsShareOpen, settingsShareRevoke, type SettingsImportPick, type SettingsShareMade } from "../ipc.ts";

const btn = "rounded border border-ide-line px-2 py-0.5 text-[11px] hover:bg-ide-hover disabled:opacity-50";

export function SettingsMove({ onDone, onNotice }: { onDone: () => void; onNotice: (t: string) => void }) {
  const [pick, setPick] = useState<SettingsImportPick | null>(null);
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<SettingsShareMade | null>(null);
  const [code, setCode] = useState("");
  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    try { await f(); } catch (e) { onNotice((e as Error).message ?? String(e)); } finally { setBusy(false); }
  };
  return (
    <section aria-label="Move settings" className="mt-2 rounded border border-ide-line p-2 text-xs">
      <div className="font-semibold text-ide-bright">Move settings</div>
      <p className="mt-0.5 text-[11px] text-ide-dim">Gateways (no keys), routing choices and the extension list, as a JSON file.</p>
      <div className="mt-1.5 flex gap-1.5">
        <button type="button" className={btn} disabled={busy} onClick={() => void run(async () => { if (await settingsExport()) onNotice("Settings saved (no keys in the file)."); })}>Export to file</button>
        <button type="button" className={btn} disabled={busy} onClick={() => void run(async () => setPick(await settingsImportPreview()))}>Import from file</button>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <button type="button" className={btn} disabled={busy}
          onClick={() => void run(async () => setMade(await settingsShareCreate(1, 1)))}>Make a share code</button>
        <span className="text-[11px] text-ide-dim">one use, one day, through the active gateway</span>
      </div>
      {made ? (
        <div className="mt-1.5 space-y-1 rounded border border-ide-line/60 p-1.5" aria-label="Share code made">
          <p>Code: <span className="font-mono text-ide-bright">{made.code}</span></p>
          <p className="text-ide-dim">Give it only to the person who should get these settings. Revoke token (keep private): <span className="font-mono">{made.revoke_token}</span></p>
          <div className="flex gap-1.5">
            <button type="button" className={btn} disabled={busy}
              onClick={() => void run(async () => { await settingsShareRevoke(made.code, made.revoke_token); setMade(null); onNotice("Share code revoked."); })}>Revoke</button>
            <button type="button" className={btn} onClick={() => setMade(null)}>Hide</button>
          </div>
        </div>
      ) : null}
      <form className="mt-1.5 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); void run(async () => { setPick(await settingsShareOpen(code)); setCode(""); }); }}>
        <input aria-label="Share code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="xxxx-xxxx-xxxx-xxxx" autoComplete="off" spellCheck={false}
          className="min-w-0 flex-1 rounded border border-ide-line bg-ide-bg px-1 py-0.5 font-mono text-ide-bright" />
        <button type="submit" className={btn} disabled={busy || !/^[0-9a-fA-F -]{16,40}$/.test(code.trim())}>Open code</button>
      </form>
      {pick ? (
        <div className="mt-1.5 space-y-1 rounded border border-ide-line/60 p-1.5" aria-label="Import preview">
          <p>Will add: {pick.preview.add.length ? pick.preview.add.join(", ") : "nothing new"}</p>
          {pick.preview.already_saved.length ? <p className="text-ide-dim">Already saved: {pick.preview.already_saved.join(", ")}</p> : null}
          {pick.preview.extensions_to_install.length ? (
            <p>Install these from Extensions yourself: {pick.preview.extensions_to_install.join(", ")}</p>
          ) : null}
          <p className="text-ide-dim">New gateways have no key: add one or link an account afterwards.</p>
          <div className="flex gap-1.5">
            <button type="button" className={btn} disabled={busy || pick.preview.add.length === 0}
              onClick={() => void run(async () => { const n = await settingsImportApply(pick.bundle); setPick(null); onNotice(`Added ${n} ${n === 1 ? "gateway" : "gateways"}.`); onDone(); })}>Apply</button>
            <button type="button" className={btn} disabled={busy} onClick={() => setPick(null)}>Cancel</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

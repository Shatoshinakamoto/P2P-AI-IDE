/**
 * NexusNodePanel.tsx -- read-only "What this computer shares" panel under the NEXUS Engine card (HX-14, HX-15).
 *
 * Purpose: shows the local NEXUS Runtime's peer-swarm state (on/off/killed, peers, swarms) and passive network
 * training subscriptions, so the person can see what their node shares from inside the IDE.
 * Docs: docs/features/nexus-node-status.md; plan docs/roadmap/HYBRID-IDE-ADE-PLAN.md.
 *
 * Security:
 *   - Read-only: there are no switches here. Changing sharing stays in NEXUS Desktop, which holds the management
 *     token and shows the consent text (NIST AC-6; owner rule "never enable silently").
 *   - Loaded only when the person presses "Show" (no background polling of the runtime).
 *   - All values are rendered as React text, never HTML (CWE-79); Rust already capped and allow-listed them.
 */
import { useState } from "react";
import { nexusNodeStatus, type NexusNodeStatus } from "../ipc.ts";

const btn = "rounded border border-ide-line px-2 py-0.5 text-[11px] hover:bg-ide-hover disabled:opacity-50";

/** Plain-words label for the swarm state. */
function swarmWords(state: string, killed: boolean): string {
  if (killed || state === "killed") return "stopped by the kill switch";
  if (state === "on") return "on";
  if (state === "off") return "off";
  return "unknown";
}

export function NexusNodePanel() {
  const [st, setSt] = useState<NexusNodeStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setBusy(true);
    setError("");
    try {
      setSt(await nexusNodeStatus());
    } catch (e) {
      setError((e as Error).message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="What this computer shares" className="mt-2 rounded border border-ide-line/60 px-2 py-1.5 text-[11px]" data-testid="nexus-node">
      <div className="flex items-center gap-1.5">
        <span className="font-medium text-ide-bright">What this computer shares</span>
        <button type="button" className={`ml-auto ${btn}`} disabled={busy} onClick={() => void load()}>
          {busy ? "Reading..." : st ? "Refresh" : "Show"}
        </button>
      </div>
      <p className="mt-0.5 text-ide-dim">Read only. Change these in NEXUS Desktop.</p>
      {st && !st.reachable ? <p className="mt-1 text-ide-dim">NEXUS Runtime is not running.</p> : null}
      {st && st.reachable ? (
        <div className="mt-1 space-y-1">
          <p>
            Peer swarms: <span className="text-ide-bright">{st.swarm ? swarmWords(st.swarm.state, st.swarm.kill_engaged) : "not reported"}</span>
            {st.swarm ? ` · ${st.swarm.networking} · ${st.swarm.peers} peers · ${st.swarm.swarms} swarms${st.swarm.lan_listen ? " · LAN listening" : ""}` : ""}
          </p>
          {st.swarm?.node_id ? <p className="text-ide-dim">Node id {st.swarm.node_id}…</p> : null}
          {st.training.kind === "shown" ? (
            <div>
              <p>
                Network training: <span className="text-ide-bright">{st.training.models.some((m) => m.enabled) ? "on for some models" : "off"}</span>
                {st.training.require_dp ? " · privacy noise required" : ""}
                {st.training.loop_enabled ? "" : " · background loop off"}
              </p>
              <ul className="ml-3 list-disc">
                {st.training.models.map((m) => (
                  <li key={m.model}>
                    {m.model}: {m.enabled ? "learning" : "off"}
                    {m.publish ? ", shares updates" : ""}
                  </li>
                ))}
              </ul>
              {st.training.more ? <p className="text-ide-dim">More models in NEXUS Desktop.</p> : null}
            </div>
          ) : st.training.kind === "needs_desktop" ? (
            <p>Network training: open NEXUS Desktop to see it (the runtime keeps it private).</p>
          ) : (
            <p className="text-ide-dim">Network training: not reported by this runtime.</p>
          )}
        </div>
      ) : null}
      {error ? <p role="alert" className="mt-1 text-[#f48771]">{error}</p> : null}
    </section>
  );
}

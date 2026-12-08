/**
 * ContextRing.tsx -- small ring beside the model picker showing how full the model's context window is (HX-13).
 *
 * Purpose: like Claude desktop and NEXUS Develop, show at a glance how much of the context window the conversation
 * (plus the draft) uses. Docs: docs/features/context-ring.md.
 *
 * Inputs: `used` (an estimate, about 4 characters per token) and `window` (from the gateway's /api/show, or null).
 *
 * Security: display only. Numbers come from Rust already range-checked (core/src/context.rs); rendered as text and
 * SVG attributes computed from numbers, never from strings (CWE-79). Nothing is cut or dropped based on it.
 */
interface Props {
  used: number;
  window: number | null;
}

/** Rounds token counts for the label: 950, 12.3k, 1.2M. */
export function shortCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 10_000 ? 1 : 0)}k`;
  return `${(n / 1_000_000).toFixed(1)}M`;
}

export function ContextRing({ used, window }: Props) {
  const share = window ? used / window : 0;
  const pct = Math.min(100, Math.round(share * 100));
  // Colours: normal, nearly full (>= 80%), over the window.
  const colour = !window ? "#858585" : share > 1 ? "#f48771" : share >= 0.8 ? "#cca700" : "#4ec9b0";
  const r = 6;
  const c = 2 * Math.PI * r;
  const label = window
    ? `Context: about ${shortCount(used)} of ${shortCount(window)} tokens (${share > 1 ? "over the window" : `${pct}%`}, estimate)`
    : `Context: about ${shortCount(used)} tokens (window not reported by this gateway)`;
  return (
    <span role="img" aria-label={label} title={label} data-testid="context-ring" className="flex shrink-0 items-center gap-1 text-[10px] text-ide-dim">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
        <circle cx="8" cy="8" r={r} fill="none" stroke="#3c3c3c" strokeWidth="2.5" />
        {window ? (
          <circle cx="8" cy="8" r={r} fill="none" stroke={colour} strokeWidth="2.5" strokeDasharray={`${(c * pct) / 100} ${c}`} transform="rotate(-90 8 8)" />
        ) : null}
      </svg>
      {window ? `${share > 1 ? ">100" : pct}%` : `~${shortCount(used)}`}
    </span>
  );
}

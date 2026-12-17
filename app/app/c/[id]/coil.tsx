// A small flat coil: one turn for each signup, up to 14 (docs/design.md).
const MAX_TURNS = 14;
const SIZE = 44;

export function Coil({ turns, colour }: { turns: number; colour: string }) {
  const n = Math.min(Math.max(turns, 0), MAX_TURNS);
  const c = SIZE / 2;
  const outer = SIZE / 2 - 3;
  const isWhite = colour.toUpperCase() === "#FFFFFF";

  let d: string;
  let width: number;
  if (n === 0) {
    // No signups: a loose thread end, no coil.
    d = `M ${c - 12} ${c + 6} q 8 -14 24 -6`;
    width = 3;
  } else {
    const inner = 2;
    const steps = Math.max(24, n * 36);
    const total = n * 2 * Math.PI;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * total;
      const r = inner + ((outer - inner) * t) / total;
      pts.push(`${(c + r * Math.cos(t)).toFixed(2)} ${(c + r * Math.sin(t)).toFixed(2)}`);
    }
    d = `M ${pts.join(" L ")}`;
    width = Math.max(1.2, Math.min(4, ((outer - inner) / n) * 0.7));
  }

  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="shrink-0">
      {isWhite && (
        <path d={d} fill="none" stroke="#0F2A5C" strokeWidth={width + 1.6} strokeLinecap="round" strokeLinejoin="round" />
      )}
      <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

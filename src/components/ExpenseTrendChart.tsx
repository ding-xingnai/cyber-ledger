/**
 * Placeholder smooth line chart — no axes, minimal style per PRD.
 */
const POINTS = [28, 42, 36, 55, 48, 62, 50, 44, 58, 52, 47, 63];

function buildSmoothPath(values: number[], width: number, height: number, padding = 8): string {
  if (values.length === 0) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = (width - padding * 2) / (values.length - 1 || 1);
  const pts = values.map((v, i) => {
    const x = padding + i * step;
    const y = padding + ((max - v) / range) * (height - padding * 2);
    return { x, y };
  });
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` Q ${p0.x + (cx - p0.x) * 0.5} ${p0.y}, ${cx} ${(p0.y + p1.y) / 2}`;
    d += ` T ${p1.x} ${p1.y}`;
  }
  return d;
}

export function ExpenseTrendChart() {
  const w = 320;
  const h = 96;
  const path = buildSmoothPath(POINTS, w, h);
  const areaPath = `${path} L ${w - 8} ${h} L 8 ${h} Z`;

  return (
    <div className="w-full rounded-3xl bg-white/80 px-4 py-5 shadow-sm ring-1 ring-mint-100">
      <p className="mb-3 text-xs font-medium text-slate-500">本月支出趋势</p>
      <svg
        className="w-full"
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="支出趋势占位图"
      >
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7DD3A0" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7DD3A0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trendLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2D9B5E" />
            <stop offset="100%" stopColor="#4BB87A" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#trendFill)" />
        <path
          d={path}
          fill="none"
          stroke="url(#trendLine)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

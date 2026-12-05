import { useId } from "react";

export function RewardChart({ history }: { history: number[] }) {
  const clipId = useId();
  const min = history.length ? Math.min(0, ...history) : -20;
  const max = history.length ? Math.max(10, ...history) : 10;
  const spread = max - min || 1;
  const x = (i: number) => 54 + (i / 999) * 846;
  const y = (value: number) => 143 - ((value - min) / spread) * 119;
  const points = history.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  const smooth = history.filter((_, i) => i % 10 === 9).map((_, i) => {
    const start = i * 10;
    const average = history.slice(start, start + 10).reduce((a, b) => a + b, 0) / 10;
    return `${x(start + 9)},${y(average)}`;
  }).join(" ");
  return <svg className="reward-chart" viewBox="0 0 924 182" role="img" aria-label={history.length ? `Reward chart for ${history.length} training episodes` : "Reward chart, no training episodes yet"}>
    <defs><clipPath id={clipId}><rect x="53" y="14" width="850" height="132" /></clipPath></defs>
    {[0, 1, 2, 3].map(i => {
      const value = max - spread * i / 3;
      return <g key={i}><line x1="54" x2="900" y1={y(value)} y2={y(value)} className="chart-grid" /><text x="39" y={y(value) + 4} textAnchor="end">{value.toFixed(0)}</text></g>;
    })}
    {[0, 200, 400, 600, 800, 1000].map(i => <text key={i} x={54 + i / 1000 * 846} y="172" textAnchor="middle">{i}</text>)}
    <g clipPath={`url(#${clipId})`}><polyline points={points} className="chart-raw" /><polyline points={smooth} className="chart-average" /></g>
    {!history.length && <text x="475" y="91" textAnchor="middle" className="chart-empty">Awaiting first training session</text>}
  </svg>;
}
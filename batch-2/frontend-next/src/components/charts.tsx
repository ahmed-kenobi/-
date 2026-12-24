"use client";

import { useLang } from "../lib/lang";

const COLORS = ["#3b82d6", "#3f7fc0", "#e5a21a", "#de6a2c", "#cc3d36", "#6b5fb5"];

export function BarChart({ data, height = 190, money = false }: { data: { label: string; value: number }[]; height?: number; money?: boolean }) {
  const { fmtMoney } = useLang();
  const max = Math.max(1, ...data.map((d) => d.value));
  const w = 520;
  const bw = w / data.length;
  return (
    <svg className="chart" viewBox={`0 0 ${w} ${height + 30}`} role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")} style={{ width: "100%", height: "auto" }}>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1="0" x2={w} y1={height - height * g} y2={height - height * g} stroke="var(--line)" />)}
      {data.map((d, i) => {
        const h = (d.value / max) * (height - 20);
        return (
          <g key={d.label}>
            <rect x={i * bw + bw * 0.18} y={height - h} width={bw * 0.64} height={h} rx="5" fill={COLORS[0]}>
              <animate attributeName="height" from="0" to={h} dur="0.7s" fill="freeze" />
              <animate attributeName="y" from={height} to={height - h} dur="0.7s" fill="freeze" />
            </rect>
            <text x={i * bw + bw / 2} y={height - h - 6} textAnchor="middle">{money ? fmtMoney(d.value) : d.value}</text>
            <text x={i * bw + bw / 2} y={height + 18} textAnchor="middle">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({ values, labels, height = 170 }: { values: number[]; labels: string[]; height?: number }) {
  const w = 520;
  const max = Math.max(1, ...values);
  const step = w / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => [i * step, height - (v / max) * (height - 24) - 6] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const len = 1200;
  return (
    <svg className="chart" viewBox={`-10 -6 ${w + 20} ${height + 36}`} role="img" aria-label={labels.map((l, i) => `${l}: ${values[i]}`).join(", ")} style={{ width: "100%", height: "auto" }}>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1="0" x2={w} y1={height - height * g} y2={height - height * g} stroke="var(--line)" />)}
      <path className="line-path" d={path} fill="none" stroke={COLORS[0]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ ["--len" as string]: len }} />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="var(--card)" stroke={COLORS[0]} strokeWidth="2.5" />
          <text x={x} y={height + 18} textAnchor="middle">{labels[i]}</text>
        </g>
      ))}
    </svg>
  );
}

export function Donut({ segments, size = 160 }: { segments: { label: string; value: number; color?: string }[]; size?: number }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const r = 52;
  const c = 2 * Math.PI * r;
  const starts = segments.map((_, i) => segments.slice(0, i).reduce((a, x) => a + x.value, 0) / total);
  return (
    <div className="row" style={{ gap: 20 }}>
      <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(", ")}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--line)" strokeWidth="18" />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const dash = `${frac * c} ${c}`;
          const off = -starts[i] * c;
          return <circle key={s.label} cx="70" cy="70" r={r} fill="none" stroke={s.color ?? COLORS[i % COLORS.length]} strokeWidth="18" strokeDasharray={dash} strokeDashoffset={off} transform="rotate(-90 70 70)" />;
        })}
        <text x="70" y="76" textAnchor="middle" style={{ fontSize: 22, fontWeight: 800, fill: "var(--text)" }}>{total}</text>
      </svg>
      <ul className="legend" style={{ listStyle: "none", padding: 0, margin: 0, display: "grid" }}>
        {segments.map((s, i) => (
          <li key={s.label}><i style={{ background: s.color ?? COLORS[i % COLORS.length] }} />{s.label}: <b>{s.value}</b></li>
        ))}
      </ul>
    </div>
  );
}

export function HBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="stack">
      {data.map((d) => (
        <div key={d.label}>
          <div className="row between small"><span>{d.label}</span><b>{d.value}</b></div>
          <div className="bar"><i style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

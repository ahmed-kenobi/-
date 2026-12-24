"use client";

import { useEffect, useState } from "react";
import { useLang } from "../lib/lang";

/** الشدة والاحتمالية تتحركان زيادةً ونقصانًا، والخطر يُحسب منهما. */
const RANGES: [number, number][] = [[30, 95], [20, 90]];


/** لون الرقم حسب مستواه: أخضر منخفض إلى أحمر مرتفع، بتدرج مستمر. */
const tone = (n: number) => `hsl(${Math.round(140 * (1 - n / 100))} 72% 40%)`;

function useWander() {
  const [v, setV] = useState([62, 48]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setV((cur) => cur.map((x, i) => {
        const [lo, hi] = RANGES[i];
        const step = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 14);
        return Math.round(Math.min(hi, Math.max(lo, x + step)));
      }));
    }, 1600);
    return () => clearInterval(id);
  }, []);
  return [v[0], v[1], Math.round(Math.sqrt(v[0] * v[1]))];
}

/** Technical graphic: the continuous six-step cycle as an orbit, with a product card on top. */
export function HeroArt() {
  const { tx } = useLang();
  const v = useWander();
  const nodes = Array.from({ length: 6 }, (_, i) => {
    // الست خطوات موزّعة على الأرباع الثلاثة الظاهرة (من 15° إلى 255°)
    const a = ((15 + i * 48) * Math.PI) / 180;
    return { x: 200 + Math.cos(a) * 150, y: 200 + Math.sin(a) * 150, n: i + 1 };
  });
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="dash-mock">
        <div className="row between small"><b>{tx("وضع المشروع", "Project posture")}</b><span className="badge accent">{tx("عينة", "Sample")}</span></div>
        <div className="small muted row between" style={{ marginTop: 10 }}><span>{tx("الشدة", "Severity")}</span><span style={{ color: tone(v[0]), fontWeight: 700 }}>{v[0]}%</span></div>
        <div className="bar"><i className="grad" style={{ width: `${v[0]}%`, backgroundSize: `${10000 / v[0]}% 100%` }} /></div>
        <div className="small muted row between"><span>{tx("الاحتمالية", "Likelihood")}</span><span style={{ color: tone(v[1]), fontWeight: 700 }}>{v[1]}%</span></div>
        <div className="bar"><i className="grad" style={{ width: `${v[1]}%`, backgroundSize: `${10000 / v[1]}% 100%` }} /></div>
        <div className="small muted row between"><span>{tx("الخطر", "Risk")}</span><span style={{ color: tone(v[2]), fontWeight: 700 }}>{v[2]}%</span></div>
        <div className="bar"><i className="grad" style={{ width: `${v[2]}%`, backgroundSize: `${10000 / v[2]}% 100%` }} /></div>
        <div className="scale" style={{ marginTop: 14 }}>
          <div className="scale-track" />
          <div className="row between small muted"><span>{tx("منخفض", "Low")}</span><span>{tx("حرج", "Critical")}</span></div>
        </div>
      </div>
      <svg className="orbit" viewBox="34 34 332 332">
        <g className="ring">
          <circle cx="200" cy="200" r="150" fill="none" stroke="#2a4560" strokeWidth="1.5" strokeDasharray="4 7" />
        </g>
        <g className="ring2">
          <circle cx="200" cy="200" r="104" fill="none" stroke="#1f3a52" strokeWidth="1.5" strokeDasharray="2 9" />
        </g>
        {nodes.map((n) => (
          <g key={n.n}>
            <circle cx={n.x} cy={n.y} r="15" fill="#0b1624" stroke="#2660ab" strokeWidth="2" />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#dce8ff">{n.n}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

"use client";

import { useState } from "react";
import { compact } from "@/lib/format";

/** Làm tròn trần "đẹp" cho trục tung. */
function niceMax(v: number) {
  if (v <= 0) return 5;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return m * p;
}

export function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const best = data.reduce((bi, d, i, a) => (d.value > a[bi].value ? i : bi), 0);
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? best;
  const ticks = [5, 4, 3, 2, 1, 0];
  return (
    <div>
      <div className="chart">
        {ticks.map((t) => (
          <div key={t} className="gridline" style={{ top: `${((5 - t) / 5) * 100}%` }}>
            <span>{compact((max / 5) * t)}</span>
          </div>
        ))}
        <div className="cols">
          {data.map((d, i) => {
            const h = (d.value / max) * 100;
            return (
              <div key={i} className={`col ${i === active ? "on" : ""}`} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <div className="cbar" style={{ height: `${h}%` }} />
                {i === active && d.value > 0 && (
                  <div className="tip" style={{ bottom: `calc(${h}% + 10px)` }}>{compact(d.value)}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="xlabels">{data.map((d, i) => <span key={i}>{d.label}</span>)}</div>
    </div>
  );
}

/** Biểu đồ vùng mượt từ dãy giá trị. */
export function AreaChart({ values }: { values: number[] }) {
  if (values.length < 2) return <div className="empty">Chưa đủ dữ liệu để vẽ biểu đồ.</div>;
  const W = 300, H = 120, pad = 6;
  const max = Math.max(...values, 1), min = Math.min(...values, 0);
  const x = (i: number) => (i / (values.length - 1)) * W;
  const y = (v: number) => H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
  let d = `M ${x(0)} ${y(values[0])}`;
  for (let i = 1; i < values.length; i++) {
    const mx = (x(i - 1) + x(i)) / 2;
    d += ` C ${mx} ${y(values[i - 1])}, ${mx} ${y(values[i])}, ${x(i)} ${y(values[i])}`;
  }
  return (
    <svg className="areasvg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#148a52" stopOpacity=".35" />
          <stop offset="100%" stopColor="#148a52" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${W} ${H} L 0 ${H} Z`} fill="url(#ag)" />
      <path d={d} fill="none" stroke="#148a52" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}

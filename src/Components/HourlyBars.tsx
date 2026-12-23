import { useState } from 'react';

type Bucket = { amount: number; count: number };

const inr = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}`;

/** Razorpay money received per hour today (IST). One series → one colour; hover shows the hour's figures. */
const HourlyBars = ({ hourly, nowHour }: { hourly: Bucket[]; nowHour: number }) => {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = 180;
  const pad = { l: 44, r: 8, t: 12, b: 24 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const max = Math.max(...hourly.map((h) => h.amount), 0);
  // Nice round top for the axis
  const step = max <= 0 ? 10 : Math.pow(10, Math.floor(Math.log10(max)));
  const top = max <= 0 ? 40 : Math.ceil(max / step) * step;
  const ticks = [0, top / 2, top];
  const slot = iw / 24;
  const bw = Math.max(4, slot - 6);
  const y = (v: number) => pad.t + ih - (v / top) * ih;

  const active = hover !== null ? hourly[hover] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Money received through Razorpay per hour today">
        {/* Grid + y-axis labels */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={pad.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="fill-slate-400" fontSize={11}>
              {inr(t)}
            </text>
          </g>
        ))}
        {/* Bars */}
        {hourly.map((h, i) => {
          const x = pad.l + i * slot + (slot - bw) / 2;
          const bh = Math.max(0, ih - (y(h.amount) - pad.t));
          const future = i > nowHour;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
              {/* generous hit area */}
              <rect x={pad.l + i * slot} y={pad.t} width={slot} height={ih} fill={hover === i ? '#f1f5f9' : 'transparent'} />
              {h.amount > 0 && (
                <path
                  d={`M${x},${pad.t + ih} V${y(h.amount) + Math.min(4, bh)} Q${x},${y(h.amount)} ${x + Math.min(4, bw / 2)},${y(h.amount)} H${x + bw - Math.min(4, bw / 2)} Q${x + bw},${y(h.amount)} ${x + bw},${y(h.amount) + Math.min(4, bh)} V${pad.t + ih} Z`}
                  fill="#1877f2"
                />
              )}
              {i % 3 === 0 && (
                <text x={pad.l + i * slot + slot / 2} y={H - 6} textAnchor="middle" fontSize={11} className={future ? 'fill-slate-300' : 'fill-slate-500'}>
                  {hourLabel(i)}
                </text>
              )}
            </g>
          );
        })}
        <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="#cbd5e1" strokeWidth={1} />
        {/* "Now" marker */}
        <line x1={pad.l + (nowHour + 1) * slot} x2={pad.l + (nowHour + 1) * slot} y1={pad.t} y2={pad.t + ih} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth={1} />
      </svg>

      {active && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%` }}
        >
          <p className="font-semibold text-slate-900">
            {hourLabel(hover)} – {hourLabel((hover + 1) % 24)}
          </p>
          <p className="text-slate-600">
            <span className="font-semibold text-slate-900 tabular-nums">{inr(active.amount)}</span> · {active.count} payment{active.count === 1 ? '' : 's'}
          </p>
        </div>
      )}

      {/* Same data as a table for screen readers */}
      <table className="sr-only">
        <caption>Razorpay payments per hour today</caption>
        <thead>
          <tr><th>Hour</th><th>Amount</th><th>Payments</th></tr>
        </thead>
        <tbody>
          {hourly.map((h, i) => (h.count > 0 ? <tr key={i}><td>{hourLabel(i)}</td><td>{inr(h.amount)}</td><td>{h.count}</td></tr> : null))}
        </tbody>
      </table>
    </div>
  );
};

export default HourlyBars;

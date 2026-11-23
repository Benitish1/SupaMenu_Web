import { useMemo, useState } from "react";
import { compactRwf, rwf } from "../../lib/format";

const BAR = "#a87c32"; // gold-600 — validated ≥3:1 on white/ivory surfaces

const dayLabel = (iso: string, long = false) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString([], long ? { weekday: "long", day: "numeric", month: "short" } : { weekday: "short" });

/** Daily revenue as single-series columns, with a hover tooltip per day. */
export function RevenueChart({ data }: { data: { date: string; revenue: number; orders: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const H = 240;
  const pad = { l: 44, r: 8, t: 12, b: 28 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;

  const { max, ticks } = useMemo(() => {
    const raw = Math.max(1, ...data.map((d) => d.revenue));
    const step = 10 ** Math.floor(Math.log10(raw));
    const nice = Math.ceil(raw / (step / 2)) * (step / 2);
    return { max: nice, ticks: [0, nice / 2, nice] };
  }, [data]);

  const slot = innerW / data.length;
  const barW = Math.min(36, slot - 2 * 6);
  const y = (v: number) => pad.t + innerH - (v / max) * innerH;
  const today = data.length - 1;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Daily revenue chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#131210" strokeOpacity={t === 0 ? 0.18 : 0.06} strokeDasharray={t === 0 ? undefined : "3 4"} />
            <text x={pad.l - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-500 text-[11px]">
              {compactRwf(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.l + i * slot + (slot - barW) / 2;
          const h = Math.max(d.revenue > 0 ? 2 : 0, innerH - (y(d.revenue) - pad.t));
          const top = pad.t + innerH - h;
          const r = Math.min(4, h);
          return (
            <g key={d.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              {/* hit target bigger than the mark */}
              <rect x={pad.l + i * slot} y={pad.t} width={slot} height={innerH} fill="transparent" />
              {hover === i && <rect x={pad.l + i * slot + 2} y={pad.t} width={slot - 4} height={innerH} rx={6} fill="#131210" fillOpacity={0.04} />}
              {h > 0 && (
                <path
                  d={`M${x},${top + h} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${top + h} Z`}
                  fill={BAR}
                  fillOpacity={i === today || hover === i ? 1 : 0.72}
                />
              )}
              <text x={pad.l + i * slot + slot / 2} y={H - 8} textAnchor="middle" className={i === today ? "fill-ink-900 text-[11px] font-semibold" : "fill-ink-500 text-[11px]"}>
                {i === today ? "Today" : dayLabel(d.date)}
              </text>
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl bg-ink-950 px-3 py-2 text-xs text-ivory-50 shadow-xl"
          style={{ left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%` }}
        >
          <div className="text-ivory-50/60">{dayLabel(data[hover].date, true)}</div>
          <div className="mt-0.5 font-semibold">{rwf(data[hover].revenue)}</div>
          <div className="text-ivory-50/60">
            {data[hover].orders} {data[hover].orders === 1 ? "order" : "orders"}
          </div>
        </div>
      )}
      <table className="sr-only">
        <caption>Revenue per day</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Revenue</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{d.date}</td>
              <td>{rwf(d.revenue)}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ranked horizontal bars with the value written in text, not colour. */
export function BarList({ rows, format = (n: number) => String(n) }: { rows: { label: string; value: number; sub?: string }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${format(r.value)}${r.sub ? ` · ${r.sub}` : ""}`}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium text-ink-900">{r.label}</span>
            <span className="shrink-0 tabular-nums text-ink-600">
              {format(r.value)}
              {r.sub && <span className="ml-2 text-xs text-ink-500">{r.sub}</span>}
            </span>
          </div>
          <div className="h-2 rounded-full bg-ink-900/[0.05]">
            <div className="h-2 rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: BAR }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

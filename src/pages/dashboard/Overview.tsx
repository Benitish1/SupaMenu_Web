import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowDownRight, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { BarList, RevenueChart } from "../../components/dashboard/Charts";
import { EmptyState, PageLoader, StatusBadge } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { api, errorMessage } from "../../lib/api";
import { rwf, timeAgo, TYPE_LABEL } from "../../lib/format";
import type { OrderType, Overview as OverviewData } from "../../lib/types";

function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return null;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold ${up ? "text-emerald-700" : "text-red-700"}`}>
      {up ? <FiArrowUpRight /> : <FiArrowDownRight />}
      {Math.abs(pct)}% vs yesterday
    </span>
  );
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

export default function Overview() {
  const { user } = useAuth();
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");
  const [days, setDays] = useState(7);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get<OverviewData>("/stats/overview", { params: { days } })
        .then((r) => alive && setData(r.data))
        .catch((e) => alive && setError(errorMessage(e)));
    load();
    const t = setInterval(load, 30000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [days]);

  if (error) return <EmptyState title="Couldn't load your overview" text={error} />;
  if (!data) return <PageLoader />;

  const typeTotal = Object.values(data.byType).reduce((s, n) => s + (n || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{new Date().toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">
            {greeting()}, {user?.fname}.
          </h2>
        </div>
        {data.active > 0 && (
          <Link to="/dashboard/orders" className="btn-dark self-start sm:self-auto">
            {data.active} active {data.active === 1 ? "order" : "orders"} <FiArrowRight />
          </Link>
        )}
      </div>

      {/* Hero numbers */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-2xl bg-ink-950 p-6 text-ivory-50 shadow-luxe">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-500/20 blur-2xl" />
          <p className="eyebrow !text-gold-400">Revenue today</p>
          <p className="mt-3 font-display text-4xl font-semibold text-gold-300">{rwf(data.today.revenue)}</p>
          <div className="mt-2 [&_span]:!text-ivory-50/70">
            <Delta now={data.today.revenue} before={data.yesterday.revenue} />
          </div>
        </div>
        <div className="card p-6">
          <p className="eyebrow">Orders today</p>
          <p className="mt-3 font-display text-4xl font-semibold">{data.today.orders}</p>
          <div className="mt-2">
            <Delta now={data.today.orders} before={data.yesterday.orders} />
          </div>
        </div>
        <div className="card p-6">
          <p className="eyebrow">Average spend</p>
          <p className="mt-3 font-display text-4xl font-semibold">{rwf(data.period.avgOrder)}</p>
          <p className="mt-2 text-xs text-ink-500">Per order, last {data.period.days} days</p>
        </div>
        <div className="card p-6">
          <p className="eyebrow">Last {data.period.days} days</p>
          <p className="mt-3 font-display text-4xl font-semibold">{rwf(data.period.revenue)}</p>
          <p className="mt-2 text-xs text-ink-500">{data.period.orders} orders · {data.menuCount} dishes on menu</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold">Revenue</h3>
              <p className="text-xs text-ink-500">Per day, excluding cancelled orders</p>
            </div>
            <div className="flex rounded-full bg-ink-900/5 p-1 text-xs font-semibold">
              {[7, 14].map((d) => (
                <button key={d} onClick={() => setDays(d)} className={`rounded-full px-3 py-1.5 transition ${days === d ? "bg-white shadow" : "text-ink-500"}`}>
                  {d} days
                </button>
              ))}
            </div>
          </div>
          <RevenueChart data={data.series} />
        </section>

        <section className="card p-6">
          <h3 className="font-display text-2xl font-semibold">Best sellers</h3>
          <p className="mb-6 text-xs text-ink-500">Portions sold, last 30 days</p>
          {data.topItems.length ? (
            <BarList rows={data.topItems.map((t) => ({ label: t.name, value: t.qty, sub: rwf(t.revenue) }))} />
          ) : (
            <p className="text-sm text-ink-500">Your best sellers will appear after your first orders.</p>
          )}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between px-6 pt-6">
            <h3 className="font-display text-2xl font-semibold">Latest orders</h3>
            <Link to="/dashboard/orders" className="text-sm font-semibold text-gold-700 hover:underline">
              View all
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="px-6 py-10 text-sm text-ink-500">No orders yet. Share your public menu link to start receiving them.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink-900/5">
              {data.recent.map((o) => (
                <li key={o._id} className="flex items-center gap-4 px-6 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {o.customer.name} <span className="font-normal text-ink-500">· {o.code}</span>
                    </p>
                    <p className="truncate text-xs text-ink-500">
                      {o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                    </p>
                  </div>
                  <span className="hidden text-xs text-ink-500 sm:block">{timeAgo(o.createdAt)}</span>
                  <StatusBadge status={o.status} />
                  <span className="w-28 text-right text-sm font-semibold tabular-nums">{rwf(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <h3 className="font-display text-2xl font-semibold">How guests order</h3>
          <p className="mb-6 text-xs text-ink-500">Share of orders, last {data.period.days} days</p>
          <BarList
            rows={(["dine-in", "takeaway", "delivery"] as OrderType[]).map((t) => ({ label: TYPE_LABEL[t], value: data.byType[t] || 0 }))}
            format={(n) => `${n} · ${typeTotal ? Math.round((n / typeTotal) * 100) : 0}%`}
          />
        </section>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { FiPhone, FiSearch } from "react-icons/fi";
import { Avatar, EmptyState, PageLoader } from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { rwf, shortDate, timeAgo, TYPE_LABEL } from "../../lib/format";
import type { Customer } from "../../lib/types";

const tier = (c: Customer) => (c.spent >= 400_000 || c.orders >= 10 ? "Patron" : c.orders >= 4 ? "Regular" : c.orders === 1 ? "New" : "Returning");

export default function Customers() {
  const [list, setList] = useState<Customer[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    api
      .get<Customer[]>("/stats/customers")
      .then((r) => setList(r.data))
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <EmptyState title="Couldn't load guests" text={error} />;
  if (!list) return <PageLoader />;

  const visible = list.filter((c) => !q || `${c.name} ${c.phone}`.toLowerCase().includes(q.toLowerCase()));
  const total = list.reduce((s, c) => s + c.spent, 0);
  const regulars = list.filter((c) => c.orders >= 4).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-6">
          <p className="eyebrow">Guests</p>
          <p className="mt-3 font-display text-4xl font-semibold">{list.length}</p>
        </div>
        <div className="card p-6">
          <p className="eyebrow">Regulars</p>
          <p className="mt-3 font-display text-4xl font-semibold">{regulars}</p>
          <p className="mt-1 text-xs text-ink-500">4 or more orders</p>
        </div>
        <div className="card p-6">
          <p className="eyebrow">Lifetime spend</p>
          <p className="mt-3 font-display text-4xl font-semibold">{rwf(total)}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-ink-900/5 p-5 sm:flex-row sm:items-center">
          <h3 className="font-display text-2xl font-semibold">Guest book</h3>
          <div className="flex items-center gap-2 rounded-full border border-ink-900/10 bg-white px-4 sm:w-64">
            <FiSearch className="text-ink-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or phone" className="w-full bg-transparent py-2 text-sm focus:outline-none" aria-label="Search guests" />
          </div>
        </div>
        {visible.length === 0 ? (
          <div className="p-6">
            <EmptyState title={list.length ? "No guests match" : "No guests yet"} text={list.length ? "Try another search." : "Guests appear here after their first order."} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.16em] text-ink-500">
                  <th className="px-5 py-3 font-semibold">Guest</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Orders</th>
                  <th className="px-5 py-3 text-right font-semibold">Spent</th>
                  <th className="px-5 py-3 font-semibold">Prefers</th>
                  <th className="px-5 py-3 font-semibold">Last visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/5">
                {visible.map((c) => {
                  const t = tier(c);
                  return (
                    <tr key={c.phone} className="hover:bg-ivory-100/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={c.name} className="h-9 w-9 text-sm" />
                          <div>
                            <p className="font-semibold">{c.name}</p>
                            <a href={`tel:${c.phone}`} className="flex items-center gap-1 text-xs text-ink-500 hover:text-gold-700">
                              <FiPhone /> {c.phone}
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`chip ${t === "Patron" ? "border-gold-500/40 bg-gold-200/50 text-gold-700" : "border-ink-900/10 text-ink-600"}`}>{t}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right tabular-nums">{c.orders}</td>
                      <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{rwf(c.spent)}</td>
                      <td className="px-5 py-3.5 text-ink-600">{c.types.map((x) => TYPE_LABEL[x]).join(", ")}</td>
                      <td className="px-5 py-3.5 text-ink-600">
                        {timeAgo(c.lastOrder)}
                        <span className="block text-xs text-ink-500">since {shortDate(c.firstOrder)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

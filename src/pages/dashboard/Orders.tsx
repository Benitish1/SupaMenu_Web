import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router-dom";
import { FiMapPin, FiMessageSquare, FiMinus, FiPhone, FiPlus, FiSearch } from "react-icons/fi";
import clsx from "clsx";
import { EmptyState, Field, FormError, Modal, PageLoader, Spinner, StatusBadge } from "../../components/ui";
import { useToast } from "../../context/ToastContext";
import { api, errorMessage } from "../../lib/api";
import { clock, PAYMENT_LABEL, rwf, STATUS_LABEL, timeAgo, TYPE_LABEL } from "../../lib/format";
import type { MenuItem, Order, OrderStatus, OrderType, PaymentMethod } from "../../lib/types";
import type { DashboardOutlet } from "./DashboardLayout";

const FILTERS: { key: string; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "pending", label: "New" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  pending: { to: "preparing", label: "Accept & prepare" },
  preparing: { to: "ready", label: "Mark ready" },
  ready: { to: "completed", label: "Complete" },
};

export default function Orders() {
  const { refreshCounts } = useOutletContext<DashboardOutlet>();
  const notify = useToast();
  const [filter, setFilter] = useState("active");
  const [q, setQ] = useState("");
  const [data, setData] = useState<{ orders: Order[]; counts: Record<string, number> } | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [creating, setCreating] = useState(false);

  const load = useCallback(
    () =>
      api
        .get("/orders", { params: { status: filter === "all" ? undefined : filter, q: q || undefined } })
        .then((r) => {
          setData(r.data);
          setError("");
        })
        .catch((e) => setError(errorMessage(e))),
    [filter, q]
  );

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    const poll = setInterval(load, 10000);
    return () => {
      clearTimeout(t);
      clearInterval(poll);
    };
  }, [load, q]);

  const update = async (o: Order, patch: Partial<Pick<Order, "status" | "paid">>) => {
    setBusyId(o._id);
    try {
      await api.patch(`/orders/${o._id}`, patch);
      if (patch.status) notify(`${o.code} → ${STATUS_LABEL[patch.status]}`);
      await load();
      refreshCounts();
    } catch (e) {
      notify(errorMessage(e), "error");
    } finally {
      setBusyId("");
    }
  };

  const counts = data?.counts || {};
  const countFor = (k: string) =>
    k === "active" ? (counts.pending || 0) + (counts.preparing || 0) + (counts.ready || 0) : k === "all" ? Object.values(counts).reduce((s, n) => s + n, 0) : counts[k] || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="scrollbar-none flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-luxe ring-1 ring-ink-900/5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={clsx(
                "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
                filter === f.key ? "bg-ink-950 text-ivory-50" : "text-ink-500 hover:text-ink-900"
              )}
            >
              {f.label}
              <span className={clsx("rounded-full px-1.5 text-[11px] tabular-nums", filter === f.key ? "bg-gold-500 text-ink-950" : "bg-ink-900/5")}>{countFor(f.key)}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-ink-900/10 bg-white px-4 lg:w-64 lg:flex-none">
            <FiSearch className="text-ink-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Code, guest, phone, table" className="w-full bg-transparent py-2.5 text-sm focus:outline-none" aria-label="Search orders" />
          </div>
          <button onClick={() => setCreating(true)} className="btn-gold shrink-0">
            <FiPlus /> New order
          </button>
        </div>
      </div>

      {error ? (
        <EmptyState title="Couldn't load orders" text={error} />
      ) : !data ? (
        <PageLoader />
      ) : data.orders.length === 0 ? (
        <EmptyState
          title={filter === "active" ? "All caught up" : "No orders here"}
          text={filter === "active" ? "New orders appear here automatically — this page refreshes every few seconds." : "Try another filter or search."}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {data.orders.map((o) => {
            const next = NEXT[o.status];
            const busy = busyId === o._id;
            return (
              <article key={o._id} className={clsx("card flex flex-col overflow-hidden", o.status === "pending" && "ring-2 ring-gold-500/50")}>
                <div className="flex items-start justify-between gap-3 border-b border-ink-900/5 px-5 py-4">
                  <div>
                    <p className="font-mono text-xs tracking-widest text-gold-700">{o.code}</p>
                    <p className="mt-1 font-display text-2xl font-semibold leading-tight">{o.customer.name}</p>
                    <a href={`tel:${o.customer.phone}`} className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-500 hover:text-gold-700">
                      <FiPhone /> {o.customer.phone}
                    </a>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={o.status} />
                    <span className="text-xs text-ink-500" title={new Date(o.createdAt).toLocaleString()}>
                      {clock(o.createdAt)} · {timeAgo(o.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="flex-1 px-5 py-4">
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="chip border-ink-900/10 bg-ivory-100 text-ink-700">
                      {TYPE_LABEL[o.type]}
                      {o.table && ` · Table ${o.table}`}
                    </span>
                    {o.address && (
                      <span className="flex items-center gap-1 text-ink-500">
                        <FiMapPin /> {o.address}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-1.5 text-sm">
                    {o.items.map((l, i) => (
                      <li key={i} className="flex justify-between gap-3">
                        <span>
                          <span className="font-semibold text-gold-700">{l.qty}×</span> {l.name}
                        </span>
                        <span className="tabular-nums text-ink-500">{rwf(l.price * l.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  {o.note && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl bg-gold-200/40 px-3 py-2 text-xs text-ink-700">
                      <FiMessageSquare className="mt-0.5 shrink-0 text-gold-700" /> {o.note}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-ink-900/5 bg-ivory-100/50 px-5 py-3 text-sm">
                  <span className="font-display text-2xl font-semibold">{rwf(o.total)}</span>
                  <button
                    disabled={busy || o.status === "cancelled"}
                    onClick={() => update(o, { paid: !o.paid })}
                    className={clsx("chip", o.paid ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-ink-900/10 bg-white text-ink-500 hover:border-gold-500")}
                    title="Toggle payment status"
                  >
                    {PAYMENT_LABEL[o.paymentMethod]} · {o.paid ? "Paid" : "Unpaid"}
                  </button>
                </div>
                {(next || o.status === "pending" || o.status === "preparing") && (
                  <div className="flex gap-2 border-t border-ink-900/5 p-3">
                    {o.status !== "ready" && (
                      <button disabled={busy} onClick={() => update(o, { status: "cancelled" })} className="btn-ghost !px-4 text-red-700 hover:!bg-red-50 hover:!text-red-800">
                        Cancel
                      </button>
                    )}
                    {next && (
                      <button disabled={busy} onClick={() => update(o, { status: next.to })} className="btn-dark flex-1">
                        {busy && <Spinner />} {next.label}
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <NewOrder
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(o) => {
          setCreating(false);
          notify(`Order ${o.code} created.`);
          setFilter("active");
          load();
          refreshCounts();
        }}
      />
    </div>
  );
}

/** Lets staff key in a walk-in or phone order. */
function NewOrder({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (o: Order) => void }) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [form, setForm] = useState({ name: "", phone: "", type: "dine-in" as OrderType, table: "", address: "", paymentMethod: "cash" as PaymentMethod, note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQty({});
    setError("");
    setForm({ name: "", phone: "", type: "dine-in", table: "", address: "", paymentMethod: "cash", note: "" });
    api.get<MenuItem[]>("/menu").then((r) => setMenu(r.data.filter((m) => m.available)));
  }, [open]);

  const total = menu.reduce((s, m) => s + (qty[m._id] || 0) * m.price, 0);
  const bump = (id: string, d: number) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] || 0) + d) }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const items = Object.entries(qty)
        .filter(([, n]) => n > 0)
        .map(([item, n]) => ({ item, qty: n }));
      const { data } = await api.post<Order>("/orders", { ...form, customer: { name: form.name, phone: form.phone }, items });
      onCreated(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New order" wide>
      <form onSubmit={submit} className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="label">Dishes</p>
          <ul className="max-h-[50vh] divide-y divide-ink-900/5 overflow-y-auto rounded-2xl border border-ink-900/10 bg-white">
            {menu.map((m) => (
              <li key={m._id} className="flex items-center gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-ink-500">{rwf(m.price)}</p>
                </div>
                <div className="flex items-center gap-1">
                  {!!qty[m._id] && (
                    <>
                      <button type="button" onClick={() => bump(m._id, -1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-ink-900/10" aria-label={`Remove ${m.name}`}>
                        <FiMinus className="text-xs" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{qty[m._id]}</span>
                    </>
                  )}
                  <button type="button" onClick={() => bump(m._id, 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 text-ivory-50" aria-label={`Add ${m.name}`}>
                    <FiPlus className="text-xs" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(["dine-in", "takeaway", "delivery"] as OrderType[]).map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setForm((f) => ({ ...f, type: t }))}
                className={clsx("rounded-xl border py-2 text-xs font-semibold", form.type === t ? "border-gold-500 bg-gold-200/50" : "border-ink-900/10 bg-white text-ink-500")}
              >
                {TYPE_LABEL[t]}
              </button>
            ))}
          </div>
          <Field label="Guest name">
            <input required className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </Field>
          <Field label="Phone">
            <input required className="input" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} inputMode="tel" />
          </Field>
          {form.type === "dine-in" && (
            <Field label="Table">
              <input required className="input" value={form.table} onChange={(e) => setForm((f) => ({ ...f, table: e.target.value }))} />
            </Field>
          )}
          {form.type === "delivery" && (
            <Field label="Address">
              <input required className="input" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
            </Field>
          )}
          <Field label="Payment">
            <select className="input" value={form.paymentMethod} onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value as PaymentMethod }))}>
              {(["cash", "momo", "card"] as PaymentMethod[]).map((p) => (
                <option key={p} value={p}>
                  {PAYMENT_LABEL[p]}
                </option>
              ))}
            </select>
          </Field>
          <FormError message={error} />
          <button disabled={busy || total === 0} className="btn-gold w-full !py-3">
            {busy && <Spinner />} Create order · {rwf(total)}
          </button>
        </div>
      </form>
    </Modal>
  );
}

import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FiCheck, FiCheckCircle, FiCopy, FiX } from "react-icons/fi";
import clsx from "clsx";
import SiteNav from "../components/site/SiteNav";
import SiteFooter from "../components/site/SiteFooter";
import { EmptyState, PageLoader } from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { clock, rwf, TYPE_LABEL } from "../lib/format";
import type { OrderLine, OrderStatus, OrderType } from "../lib/types";

interface Tracked {
  code: string;
  status: OrderStatus;
  type: OrderType;
  table: string;
  items: OrderLine[];
  total: number;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  restaurant: { name: string; slug: string; phone: string; address: string; coverImage: string };
}

const STEPS: { key: OrderStatus; label: string; text: (t: OrderType) => string }[] = [
  { key: "pending", label: "Received", text: () => "The restaurant has your order." },
  { key: "preparing", label: "In the kitchen", text: () => "Your dishes are being prepared." },
  { key: "ready", label: "Ready", text: (t) => (t === "delivery" ? "Packed and on its way to you." : t === "takeaway" ? "Ready for pickup at the counter." : "On its way to your table.") },
  { key: "completed", label: "Enjoy", text: () => "Bon appétit — thank you for dining with us." },
];

export default function TrackOrder() {
  const { code } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [order, setOrder] = useState<Tracked | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!code) return;
    let alive = true;
    const load = () =>
      api
        .get<Tracked>(`/public/orders/${code}`)
        .then((r) => alive && (setOrder(r.data), setError("")))
        .catch((e) => alive && setError(errorMessage(e)));
    setOrder(null);
    load();
    const t = setInterval(load, 8000); // live status updates
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [code]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim()) navigate(`/track/${input.trim().toUpperCase()}`);
  };

  const stepIndex = order ? STEPS.findIndex((s) => s.key === order.status) : -1;

  return (
    <div className="min-h-screen bg-ivory-50">
      <SiteNav />
      <section className="bg-ink-950 pb-14 pt-36 text-ivory-50">
        <div className="mx-auto max-w-3xl px-4 sm:px-8">
          <p className="eyebrow !text-gold-400">Order concierge</p>
          <h1 className="mt-3 font-display text-5xl font-semibold">Track your order</h1>
          <form onSubmit={submit} className="mt-8 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter your order code, e.g. SM-48213" className="input-dark flex-1 uppercase" aria-label="Order code" />
            <button className="btn-gold">Track</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        {!code ? (
          <p className="text-center text-sm text-ink-500">Your order code was shown when you placed your order.</p>
        ) : error ? (
          <EmptyState title="Order not found" text={error} />
        ) : !order ? (
          <PageLoader />
        ) : (
          <div className="space-y-6">
            {params.get("placed") && (
              <div className="flex items-start gap-4 rounded-3xl border border-gold-500/30 bg-gold-200/40 p-6">
                <FiCheckCircle className="mt-1 shrink-0 text-2xl text-gold-700" />
                <div>
                  <h2 className="font-display text-2xl font-semibold">Thank you, {order.customerName}.</h2>
                  <p className="mt-1 text-sm text-ink-600">Your order has been sent to {order.restaurant.name}. Keep this code to follow it:</p>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(order.code);
                      setCopied(true);
                    }}
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-ink-950 px-4 py-2 font-mono text-sm tracking-widest text-gold-300"
                  >
                    {order.code} {copied ? <FiCheck /> : <FiCopy />}
                  </button>
                </div>
              </div>
            )}

            <div className="card overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b border-ink-900/5 px-6 py-5">
                <div>
                  <p className="eyebrow">{order.code}</p>
                  <h2 className="mt-1 font-display text-3xl font-semibold">{order.restaurant.name}</h2>
                  <p className="text-sm text-ink-500">
                    {TYPE_LABEL[order.type]}
                    {order.table && ` · Table ${order.table}`} · placed at {clock(order.createdAt)}
                  </p>
                </div>
                <span className="flex items-center gap-2 text-xs text-ink-500">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Live
                </span>
              </div>

              {order.status === "cancelled" ? (
                <div className="flex items-center gap-3 px-6 py-8 text-red-700">
                  <FiX className="text-xl" />
                  <p>
                    This order was cancelled by the restaurant. Please call {order.restaurant.phone || "the restaurant"} for help.
                  </p>
                </div>
              ) : (
                <ol className="px-6 py-8">
                  {STEPS.map((s, i) => {
                    const done = i < stepIndex || order.status === "completed";
                    const current = i === stepIndex && order.status !== "completed";
                    return (
                      <li key={s.key} className="relative flex gap-4 pb-8 last:pb-0">
                        {i < STEPS.length - 1 && <span className={clsx("absolute left-[15px] top-8 h-[calc(100%-24px)] w-0.5", i < stepIndex ? "bg-gold-500" : "bg-ink-900/10")} />}
                        <span
                          className={clsx(
                            "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                            done ? "border-gold-500 bg-gold-500 text-ink-950" : current ? "border-gold-500 bg-white text-gold-700" : "border-ink-900/10 bg-white text-ink-500"
                          )}
                        >
                          {done ? <FiCheck /> : i + 1}
                          {current && <span className="absolute inset-0 animate-ping rounded-full border-2 border-gold-400" />}
                        </span>
                        <div>
                          <p className={clsx("font-semibold", !done && !current && "text-ink-500")}>{s.label}</p>
                          {(done || current) && <p className="text-sm text-ink-500">{s.text(order.type)}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div className="border-t border-ink-900/5 bg-ivory-100/60 px-6 py-5">
                <ul className="space-y-2 text-sm">
                  {order.items.map((l, i) => (
                    <li key={i} className="flex justify-between">
                      <span>
                        <span className="text-ink-500">{l.qty}×</span> {l.name}
                      </span>
                      <span>{rwf(l.price * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-between border-t border-ink-900/10 pt-4 font-semibold">
                  <span>Total</span>
                  <span>{rwf(order.total)}</span>
                </div>
              </div>
            </div>
            <div className="text-center">
              <Link to={`/r/${order.restaurant.slug}`} className="btn-outline">
                Back to {order.restaurant.name}
              </Link>
            </div>
          </div>
        )}
      </section>
      <SiteFooter />
    </div>
  );
}

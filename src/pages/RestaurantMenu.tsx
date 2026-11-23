import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiClock, FiMapPin, FiMinus, FiPhone, FiPlus, FiShoppingBag, FiStar, FiX } from "react-icons/fi";
import clsx from "clsx";
import SiteNav from "../components/site/SiteNav";
import SiteFooter from "../components/site/SiteFooter";
import { DishImage, EmptyState, Field, FormError, Modal, PageLoader, Spinner } from "../components/ui";
import { useCart } from "../context/CartContext";
import { api, errorMessage } from "../lib/api";
import { isOpenNow, PAYMENT_LABEL, priceLevel, rwf, TYPE_LABEL } from "../lib/format";
import type { MenuItem, OrderType, PaymentMethod, Restaurant } from "../lib/types";

export default function RestaurantMenu() {
  const { slug = "" } = useParams();
  const [data, setData] = useState<{ restaurant: Restaurant; menu: MenuItem[] } | null>(null);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const cart = useCart();

  useEffect(() => {
    setData(null);
    api
      .get(`/public/restaurants/${slug}`)
      .then((r) => setData(r.data))
      .catch((e) => setError(errorMessage(e)));
  }, [slug]);

  const categories = useMemo(() => ["All", ...new Set((data?.menu || []).map((m) => m.category))], [data]);
  const visible = (data?.menu || []).filter((m) => category === "All" || m.category === category);
  const signatures = (data?.menu || []).filter((m) => m.featured && m.available);
  const myCart = cart.slug === slug ? cart : null;

  if (error)
    return (
      <div className="min-h-screen bg-ivory-50 pt-32">
        <SiteNav />
        <div className="mx-auto max-w-xl px-4">
          <EmptyState title="Restaurant not found" text={error} action={<Link to="/restaurants" className="btn-dark">Browse restaurants</Link>} />
        </div>
      </div>
    );
  if (!data)
    return (
      <div className="min-h-screen bg-ivory-50 pt-32">
        <SiteNav />
        <PageLoader label="Setting the table" />
      </div>
    );

  const { restaurant: r } = data;
  const open = isOpenNow(r.openTime, r.closeTime);

  return (
    <div className="min-h-screen bg-ivory-50">
      <SiteNav overlay onCartClick={() => setCartOpen(true)} />

      {/* Hero */}
      <section className="relative flex min-h-[460px] items-end overflow-hidden bg-ink-950 pt-28">
        {r.coverImage && <img src={r.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-ink-950/40" />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 sm:px-8">
          <Link to="/restaurants" className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-ivory-50/60 hover:text-gold-300">
            <FiArrowLeft /> All venues
          </Link>
          <p className="eyebrow !text-gold-400">
            {r.type} · {r.cuisine}
          </p>
          <h1 className="mt-2 font-display text-5xl font-semibold text-ivory-50 sm:text-7xl">{r.name}</h1>
          {r.tagline && <p className="mt-3 max-w-2xl font-display text-xl italic text-ivory-50/75 sm:text-2xl">{r.tagline}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ivory-50/70">
            <span className="flex items-center gap-1.5 text-gold-300">
              <FiStar className="fill-gold-400" /> {r.rating.toFixed(1)}
            </span>
            <span className="tracking-widest text-gold-400">{priceLevel(r.priceLevel)}</span>
            <span className="flex items-center gap-1.5">
              <FiClock /> {r.openTime}–{r.closeTime}
              <span className={clsx("ml-1 font-semibold", open ? "text-emerald-300" : "text-ivory-50/50")}>{open ? "· Open now" : "· Closed"}</span>
            </span>
            {r.address && (
              <span className="flex items-center gap-1.5">
                <FiMapPin /> {r.address}, {r.city}
              </span>
            )}
            {r.phone && (
              <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:text-gold-300">
                <FiPhone /> {r.phone}
              </a>
            )}
          </div>
        </div>
      </section>

      {!r.acceptingOrders && (
        <div className="bg-gold-200/70 px-4 py-3 text-center text-sm font-medium text-gold-700">
          {r.name} isn't taking online orders right now — you can still browse the menu.
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          {r.description && <p className="max-w-3xl text-lg leading-relaxed text-ink-600">{r.description}</p>}

          {signatures.length > 0 && category === "All" && (
            <div className="mt-12">
              <p className="eyebrow">Chef's signatures</p>
              <div className="scrollbar-none -mx-4 mt-5 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
                {signatures.map((m) => (
                  <div key={m._id} className="w-60 shrink-0 rounded-3xl bg-ink-950 p-5 text-ivory-50">
                    <DishImage src={m.image} name={m.name} className="mx-auto aspect-square w-40" />
                    <h3 className="mt-4 font-display text-xl leading-tight">{m.name}</h3>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-semibold text-gold-300">{rwf(m.price)}</span>
                      <button
                        disabled={!r.acceptingOrders}
                        onClick={() => cart.add(slug, r.name, m)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-ink-950 transition hover:bg-gold-400 disabled:opacity-40"
                        aria-label={`Add ${m.name}`}
                      >
                        <FiPlus />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category tabs */}
          <div className="sticky top-[72px] z-20 -mx-4 mt-12 border-b border-ink-900/10 bg-ivory-50/95 px-4 backdrop-blur sm:mx-0 sm:px-0">
            <div className="scrollbar-none flex gap-7 overflow-x-auto">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={clsx(
                    "shrink-0 border-b-2 py-4 text-sm font-semibold transition",
                    c === category ? "border-gold-500 text-ink-900" : "border-transparent text-ink-500 hover:text-ink-900"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-6 divide-y divide-ink-900/[0.06]">
            {visible.map((m) => {
              const inCart = myCart?.lines.find((l) => l.item._id === m._id);
              return (
                <li key={m._id} className={clsx("flex gap-5 py-6", !m.available && "opacity-50")}>
                  <DishImage src={m.image} name={m.name} className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-2xl font-semibold leading-tight">
                          {m.name}
                          {m.featured && <span className="ml-2 align-middle text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-gold-600">Signature</span>}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-ink-500">{m.description}</p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap font-semibold text-ink-900">{rwf(m.price)}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-ink-500">{m.available ? `~${m.prepMinutes} min` : "Unavailable today"}</span>
                      {m.available && r.acceptingOrders &&
                        (inCart ? (
                          <QtyStepper qty={inCart.qty} onChange={(q) => cart.setQty(m._id, q)} />
                        ) : (
                          <button onClick={() => cart.add(slug, r.name, m)} className="btn-outline !px-4 !py-1.5 text-xs">
                            <FiPlus /> Add
                          </button>
                        ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {visible.length === 0 && <EmptyState title="Nothing here yet" text="This menu section is empty." />}
        </div>

        {/* Desktop cart */}
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <CartPanel slug={slug} onCheckout={() => setCheckoutOpen(true)} disabled={!r.acceptingOrders} />
          </div>
        </aside>
      </div>

      {/* Mobile cart bar + drawer */}
      {myCart && myCart.count > 0 && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-between rounded-full bg-ink-950 px-6 py-4 text-ivory-50 shadow-2xl ring-1 ring-gold-500/30 lg:hidden"
        >
          <span className="flex items-center gap-2 text-sm font-semibold">
            <FiShoppingBag className="text-gold-400" /> View order · {myCart.count}
          </span>
          <span className="font-semibold text-gold-300">{rwf(myCart.total)}</span>
        </button>
      )}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink-950/60 backdrop-blur-sm" onClick={() => setCartOpen(false)}>
          <div className="h-full w-full max-w-md animate-slide-in overflow-y-auto bg-ivory-50 p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex justify-end">
              <button onClick={() => setCartOpen(false)} className="rounded-full p-2 hover:bg-ink-900/5" aria-label="Close cart">
                <FiX />
              </button>
            </div>
            <CartPanel
              slug={slug}
              disabled={!r.acceptingOrders}
              onCheckout={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
            />
          </div>
        </div>
      )}

      <Checkout open={checkoutOpen} onClose={() => setCheckoutOpen(false)} restaurant={r} />
      <SiteFooter />
    </div>
  );
}

function QtyStepper({ qty, onChange }: { qty: number; onChange: (q: number) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-ink-900/10 bg-white p-1">
      <button onClick={() => onChange(qty - 1)} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-ink-900/5" aria-label="Remove one">
        <FiMinus className="text-xs" />
      </button>
      <span className="w-6 text-center text-sm font-semibold">{qty}</span>
      <button onClick={() => onChange(qty + 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 text-ivory-50 hover:bg-ink-700" aria-label="Add one">
        <FiPlus className="text-xs" />
      </button>
    </div>
  );
}

function CartPanel({ slug, onCheckout, disabled }: { slug: string; onCheckout: () => void; disabled: boolean }) {
  const cart = useCart();
  const mine = cart.slug === slug;
  const lines = mine ? cart.lines : [];

  return (
    <div className="card overflow-hidden">
      <div className="bg-ink-950 px-6 py-5 text-ivory-50">
        <p className="eyebrow !text-gold-400">Your order</p>
        <p className="mt-1 font-display text-2xl">{lines.length ? `${cart.count} ${cart.count === 1 ? "item" : "items"}` : "Nothing yet"}</p>
      </div>
      {!mine && cart.count > 0 && (
        <p className="border-b border-ink-900/5 bg-gold-200/40 px-6 py-3 text-xs text-gold-700">
          You have an order in progress at {cart.restaurantName}. Adding a dish here will start a new order.
        </p>
      )}
      {lines.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-ink-500">Add dishes from the menu to begin.</p>
      ) : (
        <>
          <ul className="divide-y divide-ink-900/5 px-6">
            {lines.map((l) => (
              <li key={l.item._id} className="flex items-center gap-3 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{l.item.name}</p>
                  <p className="text-xs text-ink-500">{rwf(l.item.price)}</p>
                </div>
                <QtyStepper qty={l.qty} onChange={(q) => cart.setQty(l.item._id, q)} />
              </li>
            ))}
          </ul>
          <div className="border-t border-ink-900/5 px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-500">Total</span>
              <span className="font-display text-3xl font-semibold">{rwf(cart.total)}</span>
            </div>
            <button onClick={onCheckout} disabled={disabled} className="btn-gold mt-4 w-full !py-3">
              Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Checkout({ open, onClose, restaurant }: { open: boolean; onClose: () => void; restaurant: Restaurant }) {
  const cart = useCart();
  const navigate = useNavigate();
  const types: OrderType[] = restaurant.offersDelivery ? ["dine-in", "takeaway", "delivery"] : ["dine-in", "takeaway"];
  const [form, setForm] = useState({ name: "", phone: "", type: "dine-in" as OrderType, table: "", address: "", paymentMethod: "momo" as PaymentMethod, note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post<{ code: string }>(`/public/restaurants/${restaurant.slug}/orders`, {
        customer: { name: form.name, phone: form.phone },
        type: form.type,
        table: form.type === "dine-in" ? form.table : "",
        address: form.type === "delivery" ? form.address : "",
        paymentMethod: form.paymentMethod,
        note: form.note,
        items: cart.lines.map((l) => ({ item: l.item._id, qty: l.qty })),
      });
      cart.clear();
      navigate(`/track/${data.code}?placed=1`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Complete your order">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-3 gap-2">
          {types.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => set("type", t)}
              className={clsx("rounded-xl border px-3 py-3 text-sm font-semibold transition", form.type === t ? "border-gold-500 bg-gold-200/50 text-ink-900" : "border-ink-900/10 bg-white text-ink-500 hover:border-ink-900/30")}
            >
              {TYPE_LABEL[t]}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name">
            <input required className="input" value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
          </Field>
          <Field label="Phone">
            <input required className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="078 123 4567" autoComplete="tel" inputMode="tel" />
          </Field>
        </div>
        {form.type === "dine-in" && (
          <Field label="Table number">
            <input required className="input" value={form.table} onChange={(e) => set("table", e.target.value)} placeholder={`1 – ${restaurant.tables || 20}`} />
          </Field>
        )}
        {form.type === "delivery" && (
          <Field label="Delivery address">
            <input required className="input" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, house number, landmark" autoComplete="street-address" />
          </Field>
        )}
        <Field label="Payment">
          <div className="grid grid-cols-3 gap-2">
            {(["momo", "card", "cash"] as PaymentMethod[]).map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => set("paymentMethod", p)}
                className={clsx("rounded-xl border px-3 py-2.5 text-xs font-semibold transition", form.paymentMethod === p ? "border-gold-500 bg-gold-200/50" : "border-ink-900/10 bg-white text-ink-500")}
              >
                {PAYMENT_LABEL[p]}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Note for the kitchen (optional)">
          <textarea className="input min-h-[72px]" value={form.note} onChange={(e) => set("note", e.target.value)} placeholder="Allergies, preferences, special occasions…" />
        </Field>
        <FormError message={error} />
        <div className="flex items-center justify-between rounded-2xl bg-ink-950 px-5 py-4 text-ivory-50">
          <span className="text-sm text-ivory-50/60">{cart.count} items</span>
          <span className="font-display text-2xl text-gold-300">{rwf(cart.total)}</span>
        </div>
        <button disabled={busy || cart.count === 0} className="btn-gold w-full !py-3">
          {busy && <Spinner />} Place order
        </button>
      </form>
    </Modal>
  );
}

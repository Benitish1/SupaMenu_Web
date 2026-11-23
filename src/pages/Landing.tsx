import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiBarChart2,
  FiBell,
  FiBookOpen,
  FiCheck,
  FiClock,
  FiSearch,
  FiSmartphone,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import SiteNav from "../components/site/SiteNav";
import SiteFooter from "../components/site/SiteFooter";
import RestaurantCard from "../components/site/RestaurantCard";
import { DishImage } from "../components/ui";
import { api } from "../lib/api";
import { rwf } from "../lib/format";
import type { MenuItem, Restaurant } from "../lib/types";

type Featured = MenuItem & { restaurant: { name: string; slug: string } };

const CATEGORIES = [
  { label: "Fine Dining", type: "Restaurant", img: "/images/venue-1.webp" },
  { label: "Hotels", type: "Hotel", img: "/images/venue-5.webp" },
  { label: "Cafés", type: "Café", img: "/images/venue-3.webp" },
  { label: "Lounges", type: "Lounge", img: "/images/venue-4.webp" },
];

const PARTNER_FEATURES = [
  { icon: FiBookOpen, title: "A menu worth reading", text: "Photograph, price and categorise every dish. Mark signatures, pause sold-out items in one tap." },
  { icon: FiBell, title: "Live order board", text: "Dine-in, takeaway and delivery orders arrive instantly and move from New to Ready with a click." },
  { icon: FiBarChart2, title: "Revenue at a glance", text: "Daily takings, average spend and best-selling dishes, updated as orders close." },
  { icon: FiUsers, title: "Know your regulars", text: "Every guest's visits, spend and preferences in one place — no spreadsheets." },
  { icon: FiSmartphone, title: "Table-side ordering", text: "Guests scan, browse your menu and order to their table. Your staff focuses on hospitality." },
  { icon: FiTruck, title: "Delivery built in", text: "Offer delivery across Kigali with address capture and Mobile Money at checkout." },
];

export default function Landing() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [featured, setFeatured] = useState<Featured[]>([]);

  useEffect(() => {
    api.get<Restaurant[]>("/public/restaurants").then((r) => setRestaurants(r.data)).catch(() => {});
    api.get<Featured[]>("/public/featured").then((r) => setFeatured(r.data)).catch(() => {});
  }, []);

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/restaurants${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  };

  return (
    <div className="bg-ivory-50">
      <SiteNav overlay />

      {/* Hero */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink-950">
        <img src="/images/venue-1.webp" alt="" className="absolute inset-0 h-full w-full scale-105 object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/50" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-20 pt-32 sm:px-8 lg:grid-cols-[1.15fr_.85fr]">
          <div className="animate-fade-up">
            <p className="eyebrow !text-gold-400">Kigali · Musanze · Rubavu</p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] text-ivory-50 sm:text-7xl">
              The city's finest tables,
              <br />
              <span className="gold-text italic">one menu away.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory-50/70 sm:text-lg">
              Discover exceptional restaurants, hotels and lounges. Order to your table, pick up on the way, or have it delivered — with the care of a private maître d'.
            </p>
            <form onSubmit={search} className="mt-9 flex max-w-xl items-center gap-2 rounded-full border border-ivory-50/15 bg-ivory-50/[0.06] p-1.5 pl-5 backdrop-blur-md focus-within:border-gold-400">
              <FiSearch className="shrink-0 text-gold-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search a restaurant, cuisine or neighbourhood"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ivory-50 placeholder:text-ivory-50/40 focus:outline-none"
                aria-label="Search restaurants"
              />
              <button className="btn-gold shrink-0">Explore</button>
            </form>
            <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-ivory-50">
              {(restaurants.length
                ? [
                    [String(restaurants.length), "Curated venues"],
                    [String(new Set(restaurants.map((r) => r.cuisine)).size), "Cuisines"],
                    [`${(restaurants.reduce((s, r) => s + r.rating, 0) / restaurants.length).toFixed(1)}★`, "Average rating"],
                  ]
                : []
              ).map(([n, l]) => (
                <div key={l}>
                  <div className="font-display text-3xl text-gold-300">{n}</div>
                  <div className="text-xs uppercase tracking-[0.2em] text-ivory-50/50">{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Signature plate */}
          <div className="relative hidden justify-center lg:flex">
            <div className="absolute inset-10 rounded-full bg-gold-500/20 blur-3xl" />
            <div className="relative aspect-square w-full max-w-md rounded-full border border-gold-400/30 p-6">
              <div className="absolute inset-0 animate-[spin_60s_linear_infinite] rounded-full border border-dashed border-gold-400/20" />
              <img src="/images/dish-steak.webp" alt="Prime ribeye with roasted potatoes" className="relative h-full w-full object-contain drop-shadow-[0_30px_50px_rgba(0,0,0,.6)]" />
            </div>
            <div className="absolute -left-4 bottom-10 rounded-2xl border border-gold-500/20 bg-ink-900/80 px-5 py-4 backdrop-blur-md">
              <p className="eyebrow !text-gold-400">Tonight's signature</p>
              <p className="mt-1 font-display text-xl text-ivory-50">Prime Ribeye 300g</p>
              <p className="text-sm text-ivory-50/60">Maison Ambre · {rwf(34000)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Curated collections</p>
            <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Where would you like to dine?</h2>
          </div>
          <Link to="/restaurants" className="group flex items-center gap-2 text-sm font-semibold text-ink-700 hover:text-gold-700">
            View all venues <FiArrowRight className="transition group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c.type} to={`/restaurants?type=${encodeURIComponent(c.type)}`} className="group relative aspect-[3/4] overflow-hidden rounded-3xl">
              <img src={c.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent" />
              <div className="absolute bottom-0 p-5">
                <h3 className="font-display text-2xl text-ivory-50 sm:text-3xl">{c.label}</h3>
                <span className="mt-1 flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-gold-300 opacity-0 transition group-hover:opacity-100">
                  Explore <FiArrowRight />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured restaurants */}
      {restaurants.length > 0 && (
        <section className="bg-ivory-100 py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <p className="eyebrow">Most celebrated</p>
            <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Reserve-worthy, delivered.</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {restaurants.slice(0, 3).map((r) => (
                <RestaurantCard key={r._id} r={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Signature dishes */}
      {featured.length > 0 && (
        <section className="relative overflow-hidden bg-ink-950 py-24 text-ivory-50">
          <div className="absolute -right-40 top-0 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
            <p className="eyebrow !text-gold-400">From the pass</p>
            <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Signature plates</h2>
            <div className="scrollbar-none -mx-4 mt-12 flex snap-x gap-6 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
              {featured.map((d) => (
                <Link
                  key={d._id}
                  to={`/r/${d.restaurant.slug}`}
                  className="group w-64 shrink-0 snap-start rounded-3xl border border-ivory-50/10 bg-ivory-50/[0.03] p-5 transition hover:border-gold-500/40 hover:bg-ivory-50/[0.06]"
                >
                  <DishImage src={d.image} name={d.name} className="mx-auto aspect-square w-48 transition duration-700 group-hover:rotate-12" />
                  <h3 className="mt-5 font-display text-2xl leading-tight">{d.name}</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-ivory-50/50">{d.restaurant.name}</p>
                  <p className="mt-3 font-semibold text-gold-300">{rwf(d.price)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works for guests */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Effortless by design</p>
          <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">From craving to course in three steps</h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            { n: "I", icon: FiSearch, t: "Choose your venue", d: "Browse menus with photographs, prices and live opening hours." },
            { n: "II", icon: FiSmartphone, t: "Order your way", d: "At your table, for pickup, or delivered — pay in cash, card or Mobile Money." },
            { n: "III", icon: FiClock, t: "Follow every course", d: "Track your order from the kitchen to your table with a single code." },
          ].map((s) => (
            <div key={s.n} className="card relative overflow-hidden p-8">
              <span className="absolute -right-2 -top-6 font-display text-[120px] italic leading-none text-gold-200/60">{s.n}</span>
              <s.icon className="relative text-2xl text-gold-600" />
              <h3 className="relative mt-6 font-display text-2xl font-semibold">{s.t}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-500">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* For restaurants */}
      <section id="for-restaurants" className="scroll-mt-20 bg-ink-950 py-24 text-ivory-50">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 sm:px-8 lg:grid-cols-[.9fr_1.1fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow !text-gold-400">For restaurants, hotels & lodges</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-6xl">
              Run your dining room <span className="gold-text italic">beautifully.</span>
            </h2>
            <p className="mt-6 max-w-md text-ivory-50/65">
              Register in minutes, publish a menu your guests will love, and manage every order from one elegant dashboard — free to list.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn-gold">
                Register your restaurant <FiArrowRight />
              </Link>
              <Link to="/login" className="btn-outline-light">
                Already a partner? Sign in
              </Link>
            </div>
            <ol className="mt-12 space-y-5">
              {["Create your account", "Build your profile & menu", "Start receiving orders"].map((s, i) => (
                <li key={s} className="flex items-center gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/40 font-display text-lg text-gold-300">{i + 1}</span>
                  <span className="text-ivory-50/85">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PARTNER_FEATURES.map((f) => (
              <div key={f.title} className="rounded-3xl border border-ivory-50/10 bg-ivory-50/[0.03] p-7 transition hover:border-gold-500/30">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500/15 text-gold-300">
                  <f.icon />
                </div>
                <h3 className="mt-5 font-display text-2xl">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory-50/60">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-24 sm:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-ivory-100 p-8 ring-1 ring-gold-500/20 sm:p-14">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold-300/30 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Simple pricing</p>
              <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Free to list. Grow on your terms.</h2>
              <p className="mt-4 max-w-md text-ink-500">No setup fees, no contracts. Bring your menu online today and only pay a small commission on delivered orders once you're up and running.</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {["Unlimited menu items", "Live order dashboard", "Sales analytics", "Guest directory", "Dine-in, pickup & delivery", "Mobile Money ready"].map((x) => (
                <li key={x} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm shadow-luxe">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-500 text-ink-950">
                    <FiCheck className="text-xs" />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

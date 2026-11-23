import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import clsx from "clsx";
import SiteNav from "../components/site/SiteNav";
import SiteFooter from "../components/site/SiteFooter";
import RestaurantCard from "../components/site/RestaurantCard";
import { EmptyState, PageLoader } from "../components/ui";
import { api, errorMessage } from "../lib/api";
import type { Restaurant } from "../lib/types";

const TYPES = ["All", "Restaurant", "Hotel", "Lodge", "Café", "Lounge", "Pub"];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const type = params.get("type") || "All";
  const q = params.get("q") || "";
  const [draft, setDraft] = useState(q);
  const [list, setList] = useState<Restaurant[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => setDraft(q), [q]);

  // Debounce typing into the URL so results follow the search box
  useEffect(() => {
    const t = setTimeout(() => {
      if (draft === q) return;
      const next = new URLSearchParams(params);
      if (draft.trim()) next.set("q", draft.trim());
      else next.delete("q");
      setParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(t);
  }, [draft, q, params, setParams]);

  useEffect(() => {
    setError("");
    api
      .get<Restaurant[]>("/public/restaurants", { params: { q: q || undefined, type: type === "All" ? undefined : type } })
      .then((r) => setList(r.data))
      .catch((e) => {
        setList([]);
        setError(errorMessage(e));
      });
  }, [q, type]);

  const setType = (t: string) => {
    const next = new URLSearchParams(params);
    if (t === "All") next.delete("type");
    else next.set("type", t);
    setParams(next);
  };

  return (
    <div className="min-h-screen bg-ivory-50">
      <SiteNav />
      <section className="relative overflow-hidden bg-ink-950 pb-16 pt-36">
        <img src="/images/venue-2.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 to-ink-950" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
          <p className="eyebrow !text-gold-400">The collection</p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-ivory-50 sm:text-6xl">Restaurants & venues</h1>
          <div className="mt-8 flex max-w-xl items-center gap-3 rounded-full border border-ivory-50/15 bg-ivory-50/[0.06] px-5 py-3 backdrop-blur focus-within:border-gold-400">
            <FiSearch className="text-gold-400" />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search by name, cuisine or area"
              className="flex-1 bg-transparent text-sm text-ivory-50 placeholder:text-ivory-50/40 focus:outline-none"
              aria-label="Search restaurants"
            />
          </div>
          <div className="scrollbar-none mt-6 flex gap-2 overflow-x-auto">
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={clsx(
                  "chip shrink-0 !px-4 !py-2 text-[13px]",
                  t === type ? "border-gold-400 bg-gold-500 text-ink-950" : "border-ivory-50/15 text-ivory-50/75 hover:border-gold-400/60 hover:text-ivory-50"
                )}
              >
                {t === "All" ? "All venues" : t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        {list === null ? (
          <PageLoader label="Finding tables" />
        ) : error ? (
          <EmptyState title="We couldn't load restaurants" text={error} />
        ) : list.length === 0 ? (
          <EmptyState title="No venues match" text="Try a different search or browse all venues." action={<button className="btn-outline" onClick={() => setParams({})}>Clear filters</button>} />
        ) : (
          <>
            <p className="mb-6 text-sm text-ink-500">
              {list.length} {list.length === 1 ? "venue" : "venues"}
              {q && <> for “{q}”</>}
            </p>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((r) => (
                <RestaurantCard key={r._id} r={r} />
              ))}
            </div>
          </>
        )}
      </section>
      <SiteFooter />
    </div>
  );
}

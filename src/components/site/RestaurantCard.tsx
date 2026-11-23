import { Link } from "react-router-dom";
import { FiClock, FiMapPin, FiStar } from "react-icons/fi";
import type { Restaurant } from "../../lib/types";
import { isOpenNow, priceLevel, rwf } from "../../lib/format";

export default function RestaurantCard({ r }: { r: Restaurant }) {
  const open = isOpenNow(r.openTime, r.closeTime);
  return (
    <Link to={`/r/${r.slug}`} className="group block overflow-hidden rounded-3xl bg-ink-900 shadow-luxe ring-1 ring-ink-900/5 transition duration-500 hover:-translate-y-1 hover:shadow-glow">
      <div className="relative aspect-[4/3] overflow-hidden">
        {r.coverImage ? (
          <img src={r.coverImage} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-ink-700 to-ink-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
        <div className="absolute left-4 top-4 flex gap-2">
          <span className="chip border-ivory-50/20 bg-ink-950/60 text-ivory-50 backdrop-blur">{r.type}</span>
          <span className={`chip backdrop-blur ${open ? "border-emerald-400/30 bg-emerald-950/50 text-emerald-200" : "border-ivory-50/15 bg-ink-950/60 text-ivory-50/70"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${open ? "bg-emerald-400" : "bg-ivory-50/40"}`} />
            {open ? "Open now" : "Closed"}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h3 className="font-display text-3xl font-semibold leading-tight text-ivory-50">{r.name}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-ivory-50/70">{r.tagline}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-4 text-xs text-ivory-50/60">
        <span className="flex items-center gap-1.5 text-gold-300">
          <FiStar className="fill-gold-400 text-gold-400" /> {r.rating.toFixed(1)}
        </span>
        <span>{r.cuisine}</span>
        <span className="tracking-widest text-gold-400">{priceLevel(r.priceLevel)}</span>
        <span className="hidden items-center gap-1 sm:flex">
          <FiMapPin /> {r.address.split(",").pop()?.trim() || r.city}
        </span>
        <span className="hidden items-center gap-1 lg:flex">
          <FiClock /> {r.openTime}–{r.closeTime}
        </span>
      </div>
      {!!r.minPrice && <div className="border-t border-ivory-50/5 px-5 py-3 text-xs text-ivory-50/50">{r.menuCount} dishes · from {rwf(r.minPrice)}</div>}
    </Link>
  );
}

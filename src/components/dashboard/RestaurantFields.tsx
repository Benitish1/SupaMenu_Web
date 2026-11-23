import clsx from "clsx";
import { Field, ImageInput, Toggle } from "../ui";
import { CUISINES, TYPES, type RestaurantForm } from "../../lib/restaurantForm";

interface Props {
  form: RestaurantForm;
  set: <K extends keyof RestaurantForm>(k: K, v: RestaurantForm[K]) => void;
}

export function DetailsSection({ form, set }: Props) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Restaurant name">
          <input required className="input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Maison Ambre" />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Tagline" hint="One line guests see under your name.">
          <input className="input" maxLength={120} value={form.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="Rwandan produce, Parisian technique." />
        </Field>
      </div>
      <Field label="Restaurant phone">
        <input className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+250 788 000 000" inputMode="tel" />
      </Field>
      <Field label="Restaurant email">
        <input type="email" className="input" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="hello@restaurant.rw" />
      </Field>
      <Field label="Street address">
        <input className="input" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="KN 4 Ave, Kiyovu" />
      </Field>
      <Field label="City">
        <input className="input" value={form.city} onChange={(e) => set("city", e.target.value)} />
      </Field>
    </div>
  );
}

export function TypeHoursSection({ form, set }: Props) {
  return (
    <div className="space-y-6">
      <Field label="Type of establishment">
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => set("type", t)}
              className={clsx("rounded-xl border px-3 py-2.5 text-sm font-semibold transition", form.type === t ? "border-gold-500 bg-gold-200/50" : "border-ink-900/10 bg-white text-ink-500 hover:border-ink-900/25")}
            >
              {t}
            </button>
          ))}
        </div>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Cuisine">
          <select className="input" value={form.cuisine} onChange={(e) => set("cuisine", e.target.value)}>
            {CUISINES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Price range">
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => set("priceLevel", n)}
                className={clsx("rounded-xl border py-2.5 text-sm font-semibold tracking-widest", form.priceLevel === n ? "border-gold-500 bg-gold-200/50 text-gold-700" : "border-ink-900/10 bg-white text-ink-500")}
              >
                {"$".repeat(n)}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Opens at">
          <input type="time" required className="input" value={form.openTime} onChange={(e) => set("openTime", e.target.value)} />
        </Field>
        <Field label="Closes at" hint="Past midnight is fine, e.g. 02:00.">
          <input type="time" required className="input" value={form.closeTime} onChange={(e) => set("closeTime", e.target.value)} />
        </Field>
        <Field label="Number of tables">
          <input type="number" min={0} max={500} className="input" value={form.tables} onChange={(e) => set("tables", Number(e.target.value))} />
        </Field>
      </div>
      <div className="divide-y divide-ink-900/5 rounded-2xl border border-ink-900/10 bg-white">
        <label className="flex items-center justify-between gap-4 p-4">
          <span>
            <span className="block text-sm font-semibold">Accept online orders</span>
            <span className="text-xs text-ink-500">Pause this when the kitchen is full.</span>
          </span>
          <Toggle label="Accept online orders" checked={form.acceptingOrders} onChange={(v) => set("acceptingOrders", v)} />
        </label>
        <label className="flex items-center justify-between gap-4 p-4">
          <span>
            <span className="block text-sm font-semibold">Offer delivery</span>
            <span className="text-xs text-ink-500">Guests can enter an address at checkout.</span>
          </span>
          <Toggle label="Offer delivery" checked={form.offersDelivery} onChange={(v) => set("offersDelivery", v)} />
        </label>
      </div>
    </div>
  );
}

export function StorySection({ form, set }: Props) {
  return (
    <div className="space-y-5">
      <Field label="Cover photo">
        <ImageInput value={form.coverImage} onChange={(v) => set("coverImage", v)} max={1800} label="Upload a photo of your dining room" />
      </Field>
      <Field label="About your restaurant">
        <textarea
          className="input min-h-[120px]"
          maxLength={1000}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Tell guests what makes an evening with you special — the room, the chef, the produce."
        />
      </Field>
    </div>
  );
}

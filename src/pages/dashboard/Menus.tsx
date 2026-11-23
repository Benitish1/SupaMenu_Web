import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { FiEdit2, FiPlus, FiSearch, FiStar, FiTrash2 } from "react-icons/fi";
import clsx from "clsx";
import { DishImage, EmptyState, Field, FormError, ImageInput, Modal, PageLoader, Spinner, Toggle } from "../../components/ui";
import { useToast } from "../../context/ToastContext";
import { api, errorMessage } from "../../lib/api";
import { rwf } from "../../lib/format";
import type { MenuItem } from "../../lib/types";

const CATEGORIES = ["Starters", "Mains", "Grill", "Sides", "Desserts", "Drinks", "Cocktails"];

type Draft = Omit<MenuItem, "_id" | "restaurant" | "tags"> & { _id?: string };
const blank = (): Draft => ({ name: "", description: "", price: 0, category: "Mains", image: "", available: true, featured: false, prepMinutes: 15 });

export default function Menus() {
  const notify = useToast();
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);

  const load = () =>
    api
      .get<MenuItem[]>("/menu")
      .then((r) => setItems(r.data))
      .catch((e) => setError(errorMessage(e)));

  useEffect(() => {
    load();
    if (params.get("new")) {
      setEditing(blank());
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cats = useMemo(() => ["All", ...new Set([...CATEGORIES.filter((c) => items?.some((i) => i.category === c)), ...(items || []).map((i) => i.category)])], [items]);
  const visible = (items || []).filter((i) => (cat === "All" || i.category === cat) && (!q || `${i.name} ${i.description}`.toLowerCase().includes(q.toLowerCase())));

  const quick = async (m: MenuItem, patch: Partial<Pick<MenuItem, "available" | "featured">>) => {
    setItems((list) => list?.map((x) => (x._id === m._id ? { ...x, ...patch } : x)) || null);
    try {
      await api.patch(`/menu/${m._id}`, patch);
    } catch (e) {
      notify(errorMessage(e), "error");
      load();
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/menu/${deleting._id}`);
      notify(`${deleting.name} removed from the menu.`);
      setDeleting(null);
      load();
    } catch (e) {
      notify(errorMessage(e), "error");
    }
  };

  if (error) return <EmptyState title="Couldn't load your menu" text={error} />;
  if (!items) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="scrollbar-none flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={clsx("chip shrink-0 !px-4 !py-2 text-sm", c === cat ? "border-ink-950 bg-ink-950 text-ivory-50" : "border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/30")}
            >
              {c}
              <span className="text-[11px] opacity-60">{c === "All" ? items.length : items.filter((i) => i.category === c).length}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-ink-900/10 bg-white px-4 lg:w-56 lg:flex-none">
            <FiSearch className="text-ink-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes" className="w-full bg-transparent py-2.5 text-sm focus:outline-none" aria-label="Search dishes" />
          </div>
          <button className="btn-gold shrink-0" onClick={() => setEditing(blank())}>
            <FiPlus /> Add dish
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="Your menu is empty" text="Add your first dish — a great photo and a short description go a long way." action={<button className="btn-gold" onClick={() => setEditing(blank())}><FiPlus /> Add your first dish</button>} />
      ) : visible.length === 0 ? (
        <EmptyState title="No dishes match" text="Try another category or search." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {visible.map((m) => (
            <article key={m._id} className={clsx("card group flex flex-col overflow-hidden", !m.available && "opacity-60")}>
              <div className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-ivory-100 to-ivory-200">
                <DishImage src={m.image} name={m.name} className="h-[78%] w-auto max-w-[78%] aspect-square transition duration-700 group-hover:rotate-6" />
                <button
                  onClick={() => quick(m, { featured: !m.featured })}
                  className={clsx("absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition", m.featured ? "bg-gold-500 text-ink-950" : "bg-white/80 text-ink-500 hover:text-gold-700")}
                  aria-label={m.featured ? "Remove from signatures" : "Mark as signature"}
                  title={m.featured ? "Signature dish" : "Mark as signature"}
                >
                  <FiStar className={m.featured ? "fill-ink-950" : ""} />
                </button>
                <span className="chip absolute left-3 top-3 border-ink-900/10 bg-white/80 text-ink-600 backdrop-blur">{m.category}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold leading-tight">{m.name}</h3>
                  <span className="shrink-0 text-sm font-semibold">{rwf(m.price)}</span>
                </div>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-ink-500">{m.description || "No description yet."}</p>
                <div className="mt-4 flex items-center justify-between border-t border-ink-900/5 pt-4">
                  <label className="flex items-center gap-2 text-xs font-semibold text-ink-600">
                    <Toggle label={`${m.name} available`} checked={m.available} onChange={(v) => quick(m, { available: v })} />
                    {m.available ? "Available" : "Sold out"}
                  </label>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing({ ...m })} className="rounded-full p-2 text-ink-500 hover:bg-ink-900/5 hover:text-ink-900" aria-label={`Edit ${m.name}`}>
                      <FiEdit2 />
                    </button>
                    <button onClick={() => setDeleting(m)} className="rounded-full p-2 text-ink-500 hover:bg-red-50 hover:text-red-700" aria-label={`Delete ${m.name}`}>
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <DishForm
          draft={editing}
          categories={[...new Set([...CATEGORIES, ...items.map((i) => i.category)])]}
          onClose={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setEditing(null);
            notify(isNew ? `${saved.name} added to your menu.` : `${saved.name} updated.`);
            load();
          }}
        />
      )}

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Remove dish?">
        <p className="text-ink-600">
          <strong>{deleting?.name}</strong> will be removed from your menu. Past orders keep their record. To hide it temporarily, mark it as sold out instead.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-ghost" onClick={() => setDeleting(null)}>
            Keep it
          </button>
          <button className="btn-danger" onClick={remove}>
            <FiTrash2 /> Remove
          </button>
        </div>
      </Modal>
    </div>
  );
}

function DishForm({ draft, categories, onClose, onSaved }: { draft: Draft; categories: string[]; onClose: () => void; onSaved: (m: MenuItem, isNew: boolean) => void }) {
  const [form, setForm] = useState<Draft>(draft);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isNew = !draft._id;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = { name: form.name, description: form.description, price: form.price, category: form.category, image: form.image, available: form.available, featured: form.featured, prepMinutes: form.prepMinutes };
      const { data } = isNew ? await api.post<MenuItem>("/menu", body) : await api.put<MenuItem>(`/menu/${draft._id}`, body);
      onSaved(data, isNew);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={isNew ? "Add a dish" : `Edit ${draft.name}`} wide>
      <form onSubmit={submit} className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div>
          <span className="label">Photo</span>
          <ImageInput value={form.image} onChange={(v) => set("image", v)} max={800} aspect="aspect-square" label="Dish photo" />
          <p className="mt-2 text-xs text-ink-500">Tip: a top-down shot of the plate on a clean background looks best.</p>
        </div>
        <div className="space-y-5">
          <Field label="Name">
            <input required minLength={2} className="input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Brochette Royale" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Price (RWF)">
              <input required type="number" min={0} step={100} className="input" value={form.price || ""} onChange={(e) => set("price", Number(e.target.value))} placeholder="12000" />
            </Field>
            <Field label="Category">
              <input list="dish-categories" required className="input" value={form.category} onChange={(e) => set("category", e.target.value)} />
              <datalist id="dish-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
          </div>
          <Field label="Description">
            <textarea className="input min-h-[90px]" maxLength={400} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Ingredients, preparation, what makes it special" />
          </Field>
          <Field label="Preparation time (minutes)">
            <input type="number" min={0} max={240} className="input" value={form.prepMinutes} onChange={(e) => set("prepMinutes", Number(e.target.value))} />
          </Field>
          <div className="divide-y divide-ink-900/5 rounded-2xl border border-ink-900/10 bg-white">
            <label className="flex items-center justify-between p-4 text-sm">
              <span>
                <span className="block font-semibold">Available</span>
                <span className="text-xs text-ink-500">Turn off when sold out.</span>
              </span>
              <Toggle label="Available" checked={form.available} onChange={(v) => set("available", v)} />
            </label>
            <label className="flex items-center justify-between p-4 text-sm">
              <span>
                <span className="block font-semibold">Signature dish</span>
                <span className="text-xs text-ink-500">Highlighted at the top of your menu and on the home page.</span>
              </span>
              <Toggle label="Signature dish" checked={form.featured} onChange={(v) => set("featured", v)} />
            </label>
          </div>
          <FormError message={error} />
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button disabled={busy} className="btn-gold">
              {busy && <Spinner />} {isNew ? "Add to menu" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

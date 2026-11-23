import { useState, type FormEvent } from "react";
import { FiCheck, FiCopy, FiExternalLink } from "react-icons/fi";
import { FormError, Spinner } from "../../components/ui";
import { DetailsSection, StorySection, TypeHoursSection } from "../../components/dashboard/RestaurantFields";
import { toForm, type RestaurantForm } from "../../lib/restaurantForm";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api, errorMessage } from "../../lib/api";
import type { Restaurant } from "../../lib/types";

export default function RestaurantSettings() {
  const { restaurant, setRestaurant } = useAuth();
  const notify = useToast();
  const [form, setForm] = useState<RestaurantForm>(() => toForm(restaurant!));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const set = <K extends keyof RestaurantForm>(k: K, v: RestaurantForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const publicUrl = `${window.location.origin}/r/${restaurant!.slug}`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.put<Restaurant>("/restaurant", form);
      setRestaurant(data);
      notify("Restaurant profile saved.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl bg-ink-950 p-6 text-ivory-50 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="eyebrow !text-gold-400">Your public menu</p>
          <p className="mt-1 truncate font-mono text-sm text-ivory-50/80">{publicUrl}</p>
          <p className="mt-1 text-xs text-ivory-50/50">Share this link with guests or add it to your table cards.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-outline-light"
            onClick={() => {
              navigator.clipboard?.writeText(publicUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <FiCheck /> : <FiCopy />} {copied ? "Copied" : "Copy link"}
          </button>
          <a href={publicUrl} target="_blank" rel="noreferrer" className="btn-gold">
            Open <FiExternalLink />
          </a>
        </div>
      </div>

      <section className="card p-6 sm:p-8">
        <h2 className="mb-6 font-display text-2xl font-semibold">Restaurant information</h2>
        <DetailsSection form={form} set={set} />
      </section>
      <section className="card p-6 sm:p-8">
        <h2 className="mb-6 font-display text-2xl font-semibold">Type, timings & service</h2>
        <TypeHoursSection form={form} set={set} />
      </section>
      <section className="card p-6 sm:p-8">
        <h2 className="mb-6 font-display text-2xl font-semibold">Look & story</h2>
        <StorySection form={form} set={set} />
      </section>

      <div className="sticky bottom-4 z-10 flex items-center justify-between gap-4 rounded-2xl bg-white/90 p-4 shadow-luxe ring-1 ring-ink-900/5 backdrop-blur">
        <div className="flex-1">
          <FormError message={error} />
        </div>
        <button disabled={busy} className="btn-gold">
          {busy && <Spinner />} Save changes
        </button>
      </div>
    </form>
  );
}

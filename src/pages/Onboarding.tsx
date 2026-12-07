import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiCheck } from "react-icons/fi";
import clsx from "clsx";
import { FormError, Logo, Spinner } from "../components/ui";
import { SignOutDialog } from "../components/SignOutDialog";
import { DetailsSection, StorySection, TypeHoursSection } from "../components/dashboard/RestaurantFields";
import { emptyRestaurant, type RestaurantForm } from "../lib/restaurantForm";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, errorMessage } from "../lib/api";
import type { Restaurant } from "../lib/types";

const STEPS = [
  { title: "Restaurant information", text: "Name, contacts and address" },
  { title: "Type & timings", text: "Establishment, cuisine and opening hours" },
  { title: "Your story", text: "Cover photo and description" },
];

export default function Onboarding() {
  const { user, restaurant, setRestaurant } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<RestaurantForm>(() => ({ ...emptyRestaurant(), email: user?.email || "", phone: user?.phone ? `+250 ${user.phone}` : "" }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  if (restaurant) return <Navigate to="/dashboard" replace />;

  const set = <K extends keyof RestaurantForm>(k: K, v: RestaurantForm[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (step < STEPS.length - 1) return setStep(step + 1);
    setBusy(true);
    try {
      const { data } = await api.post<Restaurant>("/restaurant", form);
      setRestaurant(data);
      notify(`Welcome to SupaMenu, ${data.name}! Now let's add your first dishes.`);
      navigate("/dashboard/menu?new=1", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory-50">
      <header className="border-b border-ink-900/5 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Logo />
          <button onClick={() => setConfirmSignOut(true)} className="text-sm text-ink-500 hover:text-ink-900">
            Sign out
          </button>
        </div>
      </header>
      <SignOutDialog open={confirmSignOut} onClose={() => setConfirmSignOut(false)} />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[300px_1fr]">
        <aside>
          <p className="eyebrow">Welcome, {user?.fname}</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-tight">Create your restaurant profile</h1>
          <ol className="mt-8 space-y-2">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => setStep(i)}
                  className={clsx("flex w-full items-start gap-4 rounded-2xl p-3 text-left transition", i === step ? "bg-white shadow-luxe" : "hover:bg-white/60 disabled:hover:bg-transparent")}
                >
                  <span
                    className={clsx(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-lg",
                      i < step ? "bg-gold-500 text-ink-950" : i === step ? "bg-ink-950 text-gold-300" : "bg-ink-900/5 text-ink-500"
                    )}
                  >
                    {i < step ? <FiCheck /> : i + 1}
                  </span>
                  <span>
                    <span className={clsx("block font-semibold", i > step && "text-ink-500")}>{s.title}</span>
                    <span className="text-xs text-ink-500">{s.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <form onSubmit={submit} className="card p-6 sm:p-10">
          <p className="eyebrow">
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 className="mb-8 mt-2 font-display text-3xl font-semibold">{STEPS[step].title}</h2>
          {step === 0 && <DetailsSection form={form} set={set} />}
          {step === 1 && <TypeHoursSection form={form} set={set} />}
          {step === 2 && <StorySection form={form} set={set} />}
          <div className="mt-6">
            <FormError message={error} />
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-ink-900/5 pt-6">
            <button type="button" onClick={() => setStep(step - 1)} className={clsx("btn-ghost", step === 0 && "invisible")}>
              <FiArrowLeft /> Back
            </button>
            <button disabled={busy} className="btn-gold">
              {busy && <Spinner />}
              {step < STEPS.length - 1 ? (
                <>
                  Continue <FiArrowRight />
                </>
              ) : (
                "Launch my restaurant"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import AuthLayout from "./AuthLayout";
import { Field, FormError, Spinner } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { errorMessage } from "../../lib/api";

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fname: "", lname: "", email: "", phone: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="List your restaurant" subtitle="Create your owner account — it's free. You'll set up your venue next." image="/images/venue-5.webp">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name">
            <input required minLength={2} className="input !py-3" value={form.fname} onChange={set("fname")} autoComplete="given-name" />
          </Field>
          <Field label="Last name">
            <input required minLength={2} className="input !py-3" value={form.lname} onChange={set("lname")} autoComplete="family-name" />
          </Field>
        </div>
        <Field label="Email">
          <input type="email" required className="input !py-3" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@restaurant.rw" />
        </Field>
        <Field label="Phone">
          <div className="flex items-center rounded-xl border border-ink-900/10 bg-white focus-within:border-gold-500 focus-within:ring-4 focus-within:ring-gold-400/15">
            <span className="border-r border-ink-900/10 px-4 text-sm text-ink-500">+250</span>
            <input className="w-full rounded-r-xl bg-transparent px-4 py-3 text-sm focus:outline-none" value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel-national" placeholder="788 123 456" />
          </div>
        </Field>
        <Field label="Password" hint="At least 6 characters.">
          <div className="relative">
            <input type={show ? "text" : "password"} required minLength={6} className="input !py-3 pr-12" value={form.password} onChange={set("password")} autoComplete="new-password" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-500 hover:text-ink-900" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </Field>
        <FormError message={error} />
        <button disabled={busy} className="btn-gold w-full !py-3.5">
          {busy && <Spinner />} Create account
        </button>
      </form>
      <p className="mt-10 text-center text-sm text-ink-500">
        Already a partner?{" "}
        <Link to="/login" className="font-semibold text-gold-700 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

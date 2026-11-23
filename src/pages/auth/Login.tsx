import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import AuthLayout from "./AuthLayout";
import { Field, FormError, Spinner } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { errorMessage } from "../../lib/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const next = (location.state as { from?: string } | null)?.from || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const signIn = async (e?: string, p?: string) => {
    setBusy(true);
    setError("");
    try {
      const s = await login(e ?? email, p ?? password);
      navigate(s.restaurant ? next : "/onboarding", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    signIn();
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your restaurant on SupaMenu.">
      <form onSubmit={submit} className="space-y-5">
        <Field label="Email">
          <input type="email" required className="input !py-3" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@restaurant.rw" />
        </Field>
        <Field label="Password">
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              required
              className="input !py-3 pr-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-500 hover:text-ink-900" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </Field>
        <FormError message={error} />
        <button disabled={busy} className="btn-dark w-full !py-3.5">
          {busy && <Spinner />} Sign in
        </button>
      </form>

      <div className="my-8 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-ink-500">
        <span className="h-px flex-1 bg-ink-900/10" /> or <span className="h-px flex-1 bg-ink-900/10" />
      </div>
      <button disabled={busy} onClick={() => signIn("demo@supamenu.rw", "supamenu123")} className="btn-outline w-full !py-3.5">
        Explore the demo restaurant
      </button>

      <p className="mt-10 text-center text-sm text-ink-500">
        New to SupaMenu?{" "}
        <Link to="/signup" className="font-semibold text-gold-700 hover:underline">
          Register your restaurant
        </Link>
      </p>
    </AuthLayout>
  );
}

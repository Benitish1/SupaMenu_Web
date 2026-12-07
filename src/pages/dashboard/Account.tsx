import { useState, type FormEvent } from "react";
import { FiLogOut } from "react-icons/fi";
import { Field, FormError, ImageInput, Spinner } from "../../components/ui";
import { SignOutDialog } from "../../components/SignOutDialog";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api, errorMessage } from "../../lib/api";
import type { User } from "../../lib/types";

export default function Account() {
  const { user, setUser } = useAuth();
  const notify = useToast();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [profile, setProfile] = useState({ fname: user!.fname, lname: user!.lname, phone: user!.phone, avatar: user!.avatar });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [errors, setErrors] = useState({ profile: "", pw: "" });
  const [busy, setBusy] = useState<"" | "profile" | "pw">("");

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("profile");
    setErrors((x) => ({ ...x, profile: "" }));
    try {
      const { data } = await api.put<{ user: User }>("/auth/me", profile);
      setUser(data.user);
      notify("Profile updated.");
    } catch (err) {
      setErrors((x) => ({ ...x, profile: errorMessage(err) }));
    } finally {
      setBusy("");
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return setErrors((x) => ({ ...x, pw: "The new passwords don't match." }));
    setBusy("pw");
    setErrors((x) => ({ ...x, pw: "" }));
    try {
      await api.put("/auth/password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      notify("Password changed.");
    } catch (err) {
      setErrors((x) => ({ ...x, pw: errorMessage(err) }));
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <form onSubmit={saveProfile} className="card p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold">Profile</h2>
        <p className="mb-6 text-sm text-ink-500">How you appear across your dashboard.</p>
        <div className="grid gap-8 md:grid-cols-[180px_1fr]">
          <div>
            <span className="label">Photo</span>
            <ImageInput value={profile.avatar} onChange={(v) => setProfile((p) => ({ ...p, avatar: v }))} max={400} aspect="aspect-square" label="Your photo" />
          </div>
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="First name">
                <input required minLength={2} className="input" value={profile.fname} onChange={(e) => setProfile((p) => ({ ...p, fname: e.target.value }))} />
              </Field>
              <Field label="Last name">
                <input required minLength={2} className="input" value={profile.lname} onChange={(e) => setProfile((p) => ({ ...p, lname: e.target.value }))} />
              </Field>
            </div>
            <Field label="Email" hint="Contact support to change your sign-in email.">
              <input className="input bg-ivory-100 text-ink-500" value={user!.email} disabled />
            </Field>
            <Field label="Phone">
              <input className="input" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} inputMode="tel" />
            </Field>
            <FormError message={errors.profile} />
            <div className="flex justify-end">
              <button disabled={busy === "profile"} className="btn-gold">
                {busy === "profile" && <Spinner />} Save profile
              </button>
            </div>
          </div>
        </div>
      </form>

      <form onSubmit={savePassword} className="card p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold">Password</h2>
        <p className="mb-6 text-sm text-ink-500">Use at least 6 characters.</p>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Current password">
            <input type="password" required className="input" value={pw.currentPassword} onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))} autoComplete="current-password" />
          </Field>
          <Field label="New password">
            <input type="password" required minLength={6} className="input" value={pw.newPassword} onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))} autoComplete="new-password" />
          </Field>
          <Field label="Confirm new password">
            <input type="password" required minLength={6} className="input" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} autoComplete="new-password" />
          </Field>
        </div>
        <div className="mt-5">
          <FormError message={errors.pw} />
        </div>
        <div className="mt-5 flex justify-end">
          <button disabled={busy === "pw"} className="btn-dark">
            {busy === "pw" && <Spinner />} Change password
          </button>
        </div>
      </form>

      <div className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-display text-2xl font-semibold">Sign out</h2>
          <p className="text-sm text-ink-500">End your session on this device.</p>
        </div>
        <button
          className="btn-outline"
          onClick={() => setConfirmSignOut(true)}
        >
          <FiLogOut /> Sign out
        </button>
      </div>
      <SignOutDialog open={confirmSignOut} onClose={() => setConfirmSignOut(false)} />
    </div>
  );
}

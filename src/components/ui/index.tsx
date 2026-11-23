import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { FiImage, FiUploadCloud, FiX } from "react-icons/fi";
import clsx from "clsx";
import { compressImage } from "../../lib/image";
import { initials, STATUS_LABEL } from "../../lib/format";
import type { OrderStatus } from "../../lib/types";

export function Logo({ light = false, to = "/", className = "" }: { light?: boolean; to?: string; className?: string }) {
  return (
    <Link to={to} className={clsx("group inline-flex items-baseline gap-0.5 font-display text-2xl font-semibold tracking-tight", className)}>
      <span className={light ? "text-ivory-50" : "text-ink-900"}>Supa</span>
      <span className="gold-text italic">Menu</span>
      <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-gold-500 transition group-hover:scale-125" />
    </Link>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return <span className={clsx("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} aria-hidden />;
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink-500" role="status">
      <Spinner className="h-6 w-6 text-gold-500" />
      <span className="text-xs uppercase tracking-[0.25em]">{label}</span>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={clsx(
          "max-h-[92vh] w-full animate-fade-up overflow-y-auto rounded-t-3xl bg-ivory-50 shadow-2xl sm:rounded-3xl",
          wide ? "sm:max-w-3xl" : "sm:max-w-lg"
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink-900/5 bg-ivory-50/95 px-6 py-4 backdrop-blur">
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-full p-2 text-ink-500 hover:bg-ink-900/5 hover:text-ink-900" aria-label="Close">
            <FiX />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "border-gold-500/40 bg-gold-200/50 text-gold-700",
  preparing: "border-sky-300/60 bg-sky-50 text-sky-800",
  ready: "border-emerald-300/70 bg-emerald-50 text-emerald-800",
  completed: "border-ink-900/10 bg-ink-900/[0.04] text-ink-600",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};
const STATUS_DOT: Record<OrderStatus, string> = {
  pending: "bg-gold-500 animate-pulse",
  preparing: "bg-sky-500",
  ready: "bg-emerald-500",
  completed: "bg-ink-500",
  cancelled: "bg-red-500",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={clsx("chip", STATUS_STYLE[status])}>
      <span className={clsx("h-1.5 w-1.5 rounded-full", STATUS_DOT[status])} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Avatar({ name, src, className = "h-10 w-10" }: { name: string; src?: string; className?: string }) {
  return src ? (
    <img src={src} alt="" className={clsx("rounded-full object-cover ring-2 ring-gold-500/40", className)} />
  ) : (
    <span
      className={clsx(
        "inline-flex items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 font-display font-semibold text-ink-950 ring-2 ring-gold-500/20",
        className
      )}
      aria-hidden
    >
      {initials(name) || "?"}
    </span>
  );
}

/** Shows a dish photo, or an elegant monogram when there isn't one. */
export function DishImage({ src, name, className = "" }: { src?: string; name: string; className?: string }) {
  if (src) return <img src={src} alt={name} loading="lazy" className={clsx("object-contain", className)} />;
  return (
    <div className={clsx("flex items-center justify-center rounded-full bg-gradient-to-br from-ink-800 to-ink-950 ring-1 ring-gold-500/30", className)} aria-hidden>
      <span className="font-display text-3xl italic text-gold-400">{initials(name)}</span>
    </div>
  );
}

export function ImageInput({
  value,
  onChange,
  max = 1200,
  aspect = "aspect-[16/9]",
  label = "Upload an image",
}: {
  value: string;
  onChange: (v: string) => void;
  max?: number;
  aspect?: string;
  label?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await compressImage(file, max));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div
        className={clsx(
          "group relative flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-ink-900/15 bg-white transition hover:border-gold-500",
          aspect
        )}
        onClick={() => ref.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && ref.current?.click()}
        aria-label={label}
      >
        {value ? (
          <>
            <img src={value} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center bg-ink-950/50 text-sm font-semibold text-ivory-50 opacity-0 transition group-hover:opacity-100">
              Replace image
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center text-ink-500">
            {busy ? <span className="text-sm">Processing…</span> : <FiUploadCloud className="text-2xl text-gold-600" />}
            <span className="text-sm font-medium text-ink-700">{label}</span>
            <span className="text-xs">Drag & drop or click · JPG, PNG, WebP</span>
          </div>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      <div className="mt-2 flex items-center justify-between text-xs">
        {error ? <span className="text-red-600">{error}</span> : <span className="text-ink-500">Images are resized automatically.</span>}
        {value && (
          <button type="button" className="font-semibold text-ink-500 hover:text-red-600" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-900/10 px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold-200/60 text-gold-700">
        <FiImage />
      </div>
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-500">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-gold-500" : "bg-ink-900/15")}
    >
      <span className={clsx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-500">{hint}</span>}
    </label>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      {message}
    </div>
  );
}

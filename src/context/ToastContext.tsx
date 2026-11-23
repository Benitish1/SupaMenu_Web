import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { FiAlertCircle, FiCheckCircle, FiX } from "react-icons/fi";

type Tone = "success" | "error";
interface Toast {
  id: number;
  tone: Tone;
  text: string;
}

const ToastContext = createContext<(text: string, tone?: Tone) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));

  const notify = useCallback((text: string, tone: Tone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, tone, text }]);
    setTimeout(() => dismiss(id), tone === "error" ? 6000 : 3500);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-md animate-fade-up items-start gap-3 rounded-2xl border border-gold-500/30 bg-ink-900/95 px-4 py-3 text-sm text-ivory-50 shadow-2xl backdrop-blur"
            role={t.tone === "error" ? "alert" : "status"}
          >
            {t.tone === "error" ? (
              <FiAlertCircle className="mt-0.5 shrink-0 text-red-400" />
            ) : (
              <FiCheckCircle className="mt-0.5 shrink-0 text-gold-400" />
            )}
            <span className="flex-1">{t.text}</span>
            <button onClick={() => dismiss(t.id)} className="text-ivory-50/50 hover:text-ivory-50" aria-label="Dismiss">
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);

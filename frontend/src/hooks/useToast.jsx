import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const TONE_ICON = { success: CheckCircle2, error: AlertCircle, info: Info };

export function ToastProvider({ children, accent = "#00E5A0", dark = false }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message, tone = "success") => {
      const id = ++counter.current;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 3200);
      return id;
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="fixed z-[100] left-1/2 -translate-x-1/2 bottom-5 md:left-auto md:right-5 md:translate-x-0 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = TONE_ICON[t.tone] || CheckCircle2;
            const toneColor = t.tone === "error" ? "#F43F5E" : t.tone === "info" ? (dark ? "#a3a3a3" : "#525252") : accent;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95, transition: { duration: 0.15 } }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 shadow-2xl backdrop-blur-xl ${
                  dark ? "bg-neutral-900/90 border-neutral-800 text-neutral-100" : "bg-white/90 border-neutral-200 text-neutral-900"
                }`}
              >
                <Icon size={17} style={{ color: toneColor }} className="shrink-0 mt-0.5" />
                <p className="text-xs leading-snug flex-1">{t.message}</p>
                <button
                  onClick={() => dismiss(t.id)}
                  className={`shrink-0 rounded-md p-0.5 transition-colors ${dark ? "text-neutral-500 hover:text-neutral-200" : "text-neutral-400 hover:text-neutral-700"}`}
                  aria-label="Dismiss notification"
                >
                  <X size={13} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}

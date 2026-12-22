import { AnimatePresence, motion } from "framer-motion";
import { contrastText } from "../lib/style";

/* ---------------------------------------------------------------
   BENCHMARK. — confirm dialog.
   Small reusable "are you sure?" modal for destructive or important
   actions (remove from wishlist, sign out, etc). Controlled by the
   parent — pass open/onConfirm/onCancel.
------------------------------------------------------------------*/
export default function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", danger = false, onConfirm, onCancel, dark, accent }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className={`fixed top-1/2 left-4 right-4 -translate-y-1/2 z-[125] max-w-xs mx-auto rounded-xl p-5 ${
              dark ? "bg-neutral-950 border border-neutral-800" : "bg-white border border-neutral-200"
            }`}
          >
            <h3 className={`font-display text-base font-semibold mb-1.5 ${dark ? "text-white" : "text-neutral-900"}`}>{title}</h3>
            {message && <p className={`text-xs mb-4 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>{message}</p>}

            <div className="flex gap-2">
              <button
                onClick={onCancel}
                className={`flex-1 text-xs font-medium py-2 rounded-lg border transition-colors ${
                  dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 text-xs font-semibold py-2 rounded-lg transition-transform hover:scale-[1.02] active:scale-95"
                style={danger ? { background: "#FF5470", color: "#fff" } : { background: accent, color: contrastText(accent) }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

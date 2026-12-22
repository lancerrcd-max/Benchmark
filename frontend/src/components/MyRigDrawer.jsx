import { AnimatePresence, motion } from "framer-motion";
import { X, Cpu, MonitorSmartphone, Trash2 } from "lucide-react";
import { contrastText } from "../lib/style";
import { useMyRig } from "../hooks/useMyRig";

/* ---------------------------------------------------------------
   BENCHMARK. — "My Rig" drawer.
   Lets the user record what GPU/CPU they currently own, once, so
   every product page can show "X% faster than what you have."
   Only gpu/cpu for now — that's what the backend has real benchmark
   data for (curated GPU index + live Geekbench CPU feed).
------------------------------------------------------------------*/
const RIG_FIELDS = [
  { key: "gpu", label: "Graphics card", icon: MonitorSmartphone, placeholder: "e.g. RTX 3070, RX 6700 XT" },
  { key: "cpu", label: "Processor", icon: Cpu, placeholder: "e.g. Ryzen 5 5600X, Core i5-12400" },
];

export default function MyRigDrawer({ open, onClose, dark, accent }) {
  const { rig, setPart, clearPart, clearAll, hasAny } = useMyRig();

  const inputCls = `text-sm px-3 py-2 rounded-lg border outline-none transition-colors duration-200 focus:ring-2 flex-1 ${
    dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-white/70 border-neutral-200"
  }`;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="rig-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            key="rig-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className={`fixed top-0 right-0 bottom-0 z-[95] w-full max-w-sm p-5 overflow-y-auto ${
              dark ? "bg-neutral-950 border-l border-neutral-800" : "bg-white border-l border-neutral-200"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className={`font-display text-lg font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>My Rig</h2>
              <button onClick={onClose} className={`p-1.5 rounded-lg ${dark ? "hover:bg-neutral-900" : "hover:bg-neutral-100"}`} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <p className={`text-xs mb-5 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
              Tell us what you already own, and every product page shows how much faster (or not) the new part would be.
            </p>

            <div className="flex flex-col gap-4">
              {RIG_FIELDS.map(({ key, label, icon: Icon, placeholder }) => (
                <div key={key}>
                  <label className={`text-xs font-medium mb-1.5 flex items-center gap-1.5 ${dark ? "text-neutral-300" : "text-neutral-700"}`}>
                    <Icon size={13} /> {label}
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={rig[key] || ""}
                      onChange={(e) => setPart(key, e.target.value)}
                      placeholder={placeholder}
                      className={inputCls}
                    />
                    {rig[key] && (
                      <button
                        onClick={() => clearPart(key)}
                        className={`px-2.5 rounded-lg border transition-colors ${
                          dark ? "border-neutral-700 text-neutral-400 hover:bg-neutral-900" : "border-neutral-200 text-neutral-500 hover:bg-neutral-100"
                        }`}
                        aria-label={`Clear ${label}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {hasAny && (
              <button
                onClick={clearAll}
                className={`mt-6 text-xs underline ${dark ? "text-neutral-500 hover:text-neutral-300" : "text-neutral-400 hover:text-neutral-600"}`}
              >
                Clear entire rig
              </button>
            )}

            <div className={`mt-6 pt-4 border-t text-[11px] ${dark ? "border-neutral-800 text-neutral-600" : "border-neutral-200 text-neutral-400"}`}>
              Saved on this device only — not tied to an account. GPU comparisons use a curated performance index; CPU comparisons pull live Geekbench data.
            </div>

            <button
              onClick={onClose}
              className="mt-5 w-full text-sm font-semibold py-2.5 rounded-lg transition-transform hover:scale-[1.02] active:scale-95"
              style={{ background: accent, color: contrastText(accent) }}
            >
              Done
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

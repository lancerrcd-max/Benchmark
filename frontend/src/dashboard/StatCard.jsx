import { motion } from "framer-motion";
import { glass } from "../lib/style";

export default function StatCard({ label, value, dark, icon: Icon, tint }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`rounded-xl p-4 flex items-center gap-3 transition-all duration-300 hover:-translate-y-0.5 ${glass(dark)}`}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center"
        style={{ background: tint ? `${tint}22` : dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)" }}
      >
        <Icon size={16} style={{ color: tint || (dark ? "#d4d4d4" : "#525252") }} />
      </div>
      <div>
        <div className={`text-xl font-bold font-mono ${dark ? "text-white" : "text-neutral-900"}`}>{value}</div>
        <div className={`text-[11px] uppercase tracking-wide ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{label}</div>
      </div>
    </motion.div>
  );
}

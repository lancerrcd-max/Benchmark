import { motion } from "framer-motion";
import { TRUST_BADGES } from "../data/catalog";

export default function TrustBar({ dark }) {
  return (
    <div className={`px-5 md:px-8 py-5 border-b ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {TRUST_BADGES.map((b, i) => {
          const Icon = b.icon;
          return (
            <motion.div
              key={b.label}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="flex items-center gap-2.5"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${dark ? "bg-neutral-900" : "bg-neutral-100"}`}>
                <Icon size={15} className={dark ? "text-neutral-300" : "text-neutral-600"} />
              </div>
              <div className="min-w-0">
                <div className={`text-xs font-semibold leading-tight ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{b.label}</div>
                <div className={`text-[11px] leading-tight ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{b.detail}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

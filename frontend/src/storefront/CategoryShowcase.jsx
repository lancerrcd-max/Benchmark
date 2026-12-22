import { motion } from "framer-motion";
import { CATEGORIES } from "../data/catalog";

export default function CategoryShowcase({ products, dark, onSelect }) {
  const counts = {};
  products.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1));

  return (
    <div className={`px-5 md:px-8 py-8 border-b ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
      <div className="flex items-baseline justify-between mb-4">
        <h2 className={`font-display text-lg font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>Shop by category</h2>
        <span className={`text-xs font-mono ${dark ? "text-neutral-500" : "text-neutral-400"}`}>{products.length} SKUs total</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CATEGORIES.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.button
              key={c.id}
              onClick={() => onSelect(c.id)}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              className={`text-left rounded-xl border p-4 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 ${
                dark ? "border-neutral-800 hover:border-neutral-700" : "border-neutral-200 hover:border-neutral-300"
              }`}
              style={{ background: `linear-gradient(160deg, ${c.tag}14, transparent 60%)` }}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${c.tag}22` }}>
                <Icon size={18} style={{ color: c.tag }} />
              </div>
              <div>
                <div className={`text-sm font-semibold ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{c.label}</div>
                <div className={`text-[11px] font-mono mt-0.5 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
                  {counts[c.id] || 0} in catalog
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { TESTIMONIALS } from "../data/catalog";

export default function Testimonials({ dark, accent }) {
  return (
    <div className={`px-5 md:px-8 py-12 border-b ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
      <h2 className={`font-display text-lg font-semibold mb-1 ${dark ? "text-white" : "text-neutral-900"}`}>
        From builders who've ordered
      </h2>
      <p className={`text-xs mb-6 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
        Fictional reviews for this demo — replace with real ones before launch.
      </p>
      <div className="grid md:grid-cols-3 gap-4">
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: i * 0.08 }}
            className={`rounded-xl border p-4 flex flex-col gap-3 ${dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"}`}
          >
            <Quote size={18} style={{ color: accent }} />
            <p className={`text-sm leading-relaxed flex-1 ${dark ? "text-neutral-300" : "text-neutral-700"}`}>{t.quote}</p>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, s) => (
                <Star key={s} size={12} fill={s < t.rating ? accent : "none"} color={s < t.rating ? accent : dark ? "#404040" : "#d4d4d4"} />
              ))}
            </div>
            <div>
              <div className={`text-xs font-semibold ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{t.name}</div>
              <div className={`text-[11px] ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{t.role}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

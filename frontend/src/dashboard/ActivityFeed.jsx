import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity } from "lucide-react";
import { timeAgo } from "../data/catalog";

export default function ActivityFeed({ log, dark }) {
  const [, forceTick] = useState(0);

  // re-render every 30s so relative timestamps ("2m ago") stay fresh
  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`rounded-xl border p-4 h-full ${dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"}`}>
      <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${dark ? "text-neutral-100" : "text-neutral-900"}`}>
        <Activity size={14} /> Recent activity
      </h3>
      {log.length === 0 ? (
        <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
          Nothing yet — changes you make in this console will show up here.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {log.map((entry) => (
              <motion.li
                key={entry.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className={`text-xs pb-2.5 border-b last:border-0 ${dark ? "border-neutral-900" : "border-neutral-100"}`}
              >
                <p className={dark ? "text-neutral-300" : "text-neutral-700"}>{entry.text}</p>
                <p className={`text-[10px] mt-0.5 font-mono ${dark ? "text-neutral-600" : "text-neutral-400"}`}>{timeAgo(entry.ts)}</p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

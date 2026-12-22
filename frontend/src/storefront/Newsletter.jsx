import { useState } from "react";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { useToast } from "../hooks/useToast";
import { contrastText } from "../lib/style";

export default function Newsletter({ dark, accent }) {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const submit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast("Enter a valid email to subscribe", "error");
      return;
    }
    toast("Subscribed — restock alerts are on their way");
    setEmail("");
  };

  return (
    <div className="px-5 md:px-8 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className={`rounded-2xl border p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5 justify-between ${
          dark ? "bg-neutral-950 border-neutral-800" : "bg-neutral-50 border-neutral-200"
        }`}
      >
        <div className="flex items-start gap-3 max-w-md">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${accent}22` }}>
            <Mail size={16} style={{ color: accent }} />
          </div>
          <div>
            <h3 className={`font-display text-base font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>
              Get restock and price-drop alerts
            </h3>
            <p className={`text-xs mt-1 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
              One email when a saved part comes back in stock or drops in price. No spam, unsubscribe any time.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="flex gap-2 w-full md:w-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className={`text-sm px-3 py-2 rounded-lg border outline-none flex-1 md:w-56 transition-colors focus:ring-2 ${
              dark ? "bg-neutral-900 border-neutral-700 text-neutral-100 placeholder-neutral-600" : "bg-white border-neutral-200 placeholder-neutral-400"
            }`}
          />
          <button
            type="submit"
            className="text-sm font-semibold px-4 py-2 rounded-lg transition-transform duration-150 hover:scale-105 active:scale-95 whitespace-nowrap"
            style={{ background: accent, color: contrastText(accent) }}
          >
            Subscribe
          </button>
        </form>
      </motion.div>
    </div>
  );
}

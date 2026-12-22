import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2 } from "lucide-react";
import { CATEGORIES } from "../data/catalog";
import { glass, contrastText } from "../lib/style";
import { api } from "../lib/api";
import ImagePicker from "./ImagePicker";

export default function ProductForm({ initial, onSave, onCancel, dark, accent }) {
  const [form, setForm] = useState(
    initial || { name: "", category: "gpu", sku: "", price: "", stock: true, isNew: false, specs: "", description: "", images: [], socket: "", ramType: "" }
  );
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const [generatingDesc, setGeneratingDesc] = useState(false);

  const generateDescription = async () => {
    if (!form.name.trim()) return;
    setGeneratingDesc(true);
    try {
      const res = await api.generateDescription(form.name, form.category, form.specs);
      set("description", res.description);
    } catch {
      // Silent-ish failure is fine here — worst case the admin just
      // types the description themselves, like before this existed.
    } finally {
      setGeneratingDesc(false);
    }
  };

  const showSocket = form.category === "cpu" || form.category === "motherboard";
  const showRamType = form.category === "ram" || form.category === "motherboard";

  const inputCls = `text-sm px-3 py-2 rounded-lg border outline-none transition-colors duration-200 focus:ring-2 ${
    dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-white/70 border-neutral-200"
  }`;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25 }}
      className={`rounded-xl p-4 mb-4 ${glass(dark)}`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Product name" className={inputCls} />
        <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputCls}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <input value={form.sku} onChange={(e) => set("sku", e.target.value)} placeholder="SKU" className={`${inputCls} font-mono`} />
        <input value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="Price (USD)" type="number" className={`${inputCls} font-mono`} />
        <input value={form.specs} onChange={(e) => set("specs", e.target.value)} placeholder="Specs summary" className={`${inputCls} md:col-span-2`} />
        {(showSocket || showRamType) && (
          <div className={`md:col-span-2 rounded-lg border p-3 flex flex-wrap gap-3 ${dark ? "border-neutral-800 bg-neutral-900/40" : "border-neutral-200 bg-neutral-50"}`}>
            <p className={`text-[11px] uppercase tracking-wide w-full ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
              PC Builder compatibility — leave blank if unknown, the builder just skips the check
            </p>
            {showSocket && (
              <input
                value={form.socket || ""}
                onChange={(e) => set("socket", e.target.value)}
                placeholder={form.category === "cpu" ? "Socket, e.g. AM5" : "Socket, e.g. AM5"}
                className={`${inputCls} font-mono flex-1 min-w-[140px]`}
              />
            )}
            {showRamType && (
              <input
                value={form.ramType || ""}
                onChange={(e) => set("ramType", e.target.value)}
                placeholder="RAM type, e.g. DDR5"
                className={`${inputCls} font-mono flex-1 min-w-[140px]`}
              />
            )}
          </div>
        )}
        <div className="md:col-span-2 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <input
              value={form.description || ""}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Description (shown in Quick View)"
              className={`${inputCls} flex-1`}
            />
            <button
              type="button"
              onClick={generateDescription}
              disabled={generatingDesc || !form.name.trim()}
              title={!form.name.trim() ? "Enter a product name first" : "Draft a description with AI — you can edit before saving"}
              className={`text-xs px-3 py-2 rounded-lg border flex items-center gap-1.5 shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-800" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {generatingDesc ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} style={{ color: accent }} />}
              {generatingDesc ? "Writing…" : "Generate with AI"}
            </button>
          </div>
          <p className={`text-[10px] ${dark ? "text-neutral-600" : "text-neutral-400"}`}>
            AI drafts, you decide — nothing saves until you hit Save below.
          </p>
        </div>
        <ImagePicker value={form.images} onChange={(images) => set("images", images)} dark={dark} accent={accent} />
        <label className={`flex items-center gap-2 text-sm ${dark ? "text-neutral-300" : "text-neutral-700"}`}>
          <input type="checkbox" checked={form.stock} onChange={(e) => set("stock", e.target.checked)} />
          In stock
        </label>
        <label className={`flex items-center gap-2 text-sm ${dark ? "text-neutral-300" : "text-neutral-700"}`}>
          <input type="checkbox" checked={form.isNew} onChange={(e) => set("isNew", e.target.checked)} />
          Mark as new arrival
        </label>
      </div>
      <div className="flex gap-2 mt-3 justify-end">
        <button
          onClick={onCancel}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-colors duration-200 ${
            dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-800" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
          }`}
        >
          Cancel
        </button>
        <button
          onClick={() => {
            if (!form.name.trim() || !form.price) return;
            onSave({ ...form, price: Number(form.price) });
          }}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-transform duration-150 hover:scale-105 active:scale-95"
          style={{ background: accent, color: contrastText(accent) }}
        >
          Save
        </button>
      </div>
    </motion.div>
  );
}

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Pencil, Package, ArrowLeft, Check } from "lucide-react";
import { fmtPrice, catById } from "../data/catalog";
import { contrastText } from "../lib/style";
import { api } from "../lib/api";
import ImagePicker from "./ImagePicker";

/* ---------------------------------------------------------------
   BENCHMARK. — admin Prebuilt PC manager.
   Lets the admin bundle existing catalog products into a named,
   discounted prebuilt. Price is always computed backend-side from
   current component prices, so it can't drift out of sync.
------------------------------------------------------------------*/
export default function PrebuildManager({ products, prebuilds, setPrebuilds, dark, accent, pushLog }) {
  const [editing, setEditing] = useState(null); // prebuild object being edited, or "new"
  const [busyError, setBusyError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openNew = () =>
    setEditing({ id: null, name: "", description: "", discountPct: 10, active: true, items: [] });

  const openEdit = (pb) =>
    setEditing({
      id: pb.id,
      name: pb.name,
      description: pb.description || "",
      discountPct: pb.discountPct,
      active: pb.active,
      items: pb.items.map((i) => ({ productId: i.productId, qty: i.qty })),
    });

  const save = async (form) => {
    setBusyError("");
    try {
      if (form.id) {
        const updated = await api.updatePrebuild(form.id, form);
        setPrebuilds((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        pushLog?.(`Updated prebuild — ${form.name}`);
      } else {
        const created = await api.createPrebuild(form);
        setPrebuilds((prev) => [created, ...prev]);
        pushLog?.(`Added new prebuild — ${form.name}`);
      }
      setEditing(null);
    } catch (e) {
      setBusyError(e.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deletePrebuild(deleteTarget.id);
      setPrebuilds((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      pushLog?.(`Deleted prebuild — ${deleteTarget.name}`);
    } catch (e) {
      setBusyError(e.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  // Editing/creating replaces the whole tab content with a dedicated
  // in-page view — not a modal — so there's real room to work.
  if (editing) {
    return <PrebuildForm initial={editing} products={products} onCancel={() => setEditing(null)} onSave={save} dark={dark} accent={accent} />;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className={`text-sm font-semibold flex items-center gap-1.5 ${dark ? "text-neutral-200" : "text-neutral-800"}`}>
          <Package size={15} /> Prebuilt PCs
        </h2>
        <button
          onClick={openNew}
          className="text-xs font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-transform duration-150 hover:scale-105 active:scale-95"
          style={{ background: accent, color: contrastText(accent) }}
        >
          <Plus size={14} /> New prebuild
        </button>
      </div>

      {busyError && (
        <div className={`mb-4 text-xs px-3 py-2 rounded-lg border border-rose-500/40 text-rose-500 ${dark ? "bg-rose-500/10" : "bg-rose-50"}`}>
          {busyError}
        </div>
      )}

      {prebuilds.length === 0 && (
        <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
          No prebuilts yet — create one from your existing catalog.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {prebuilds.map((pb) => (
          <div key={pb.id} className={`rounded-xl border p-4 ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className={`text-sm font-semibold ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{pb.name}</h3>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(pb)} className={`p-1.5 rounded-md ${dark ? "hover:bg-neutral-900 text-neutral-400" : "hover:bg-neutral-100 text-neutral-500"}`}>
                  <Pencil size={13} />
                </button>
                <button onClick={() => setDeleteTarget(pb)} className={`p-1.5 rounded-md ${dark ? "hover:bg-neutral-900 text-rose-500" : "hover:bg-neutral-100 text-rose-500"}`}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
            {!pb.active && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wide ${dark ? "bg-neutral-800 text-neutral-400" : "bg-neutral-100 text-neutral-500"}`}>
                Hidden from storefront
              </span>
            )}
            <p className={`text-xs mt-1.5 mb-2 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{pb.componentCount} components · {pb.discountPct}% off</p>
            <div className="flex items-baseline gap-2 mb-2">
              <span className={`text-lg font-bold font-mono ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(pb.price)}</span>
              {pb.discountPct > 0 && (
                <span className={`text-xs line-through font-mono ${dark ? "text-neutral-600" : "text-neutral-400"}`}>{fmtPrice(pb.listPrice)}</span>
              )}
            </div>
            <ul className={`text-xs space-y-0.5 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>
              {pb.items.map((i) => (
                <li key={i.productId}>
                  {i.qty}× {i.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {deleteTarget && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteTarget(null)}
              className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className={`fixed top-1/2 left-4 right-4 -translate-y-1/2 z-[125] max-w-xs mx-auto rounded-xl p-5 ${
                dark ? "bg-neutral-950 border border-neutral-800" : "bg-white border border-neutral-200"
              }`}
            >
              <h3 className={`text-sm font-semibold mb-1.5 ${dark ? "text-white" : "text-neutral-900"}`}>Delete "{deleteTarget.name}"?</h3>
              <p className={`text-xs mb-4 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>This can't be undone.</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className={`flex-1 text-xs font-medium py-2 rounded-lg border ${dark ? "border-neutral-700 text-neutral-300" : "border-neutral-200 text-neutral-600"}`}
                >
                  Cancel
                </button>
                <button onClick={confirmDelete} className="flex-1 text-xs font-semibold py-2 rounded-lg" style={{ background: "#FF5470", color: "#fff" }}>
                  Delete
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function PrebuildForm({ initial, products, onCancel, onSave, dark, accent }) {
  const [form, setForm] = useState(initial);
  const [search, setSearch] = useState("");
  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const inputCls = `w-full text-sm px-3 py-2 rounded-lg border outline-none transition-colors duration-200 focus:ring-2 ${
    dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-white/70 border-neutral-200"
  }`;

  const itemQty = (productId) => form.items.find((i) => i.productId === productId)?.qty || 0;

  const setItemQty = (productId, qty) => {
    setForm((f) => {
      const existing = f.items.find((i) => i.productId === productId);
      if (qty <= 0) return { ...f, items: f.items.filter((i) => i.productId !== productId) };
      if (existing) return { ...f, items: f.items.map((i) => (i.productId === productId ? { ...i, qty } : i)) };
      return { ...f, items: [...f.items, { productId, qty }] };
    });
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const listTotal = form.items.reduce((sum, i) => {
    const p = products.find((x) => x.id === i.productId);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
  const discountedTotal = Math.round(listTotal * (1 - form.discountPct / 100));

  // ImagePicker works on an array (product galleries can hold up to 5);
  // a prebuild only needs one header image, so we just take/store the first.
  const imageArray = form.image ? [form.image] : [];
  const setImageArray = (arr) => set("image", arr[0] || "");

  return (
    <div className={dark ? "text-neutral-100" : "text-neutral-900"}>
      <div className={`flex items-center justify-between mb-4 pb-3 border-b ${dark ? "border-neutral-800" : "border-neutral-100"}`}>
        <button
          onClick={onCancel}
          className={`text-xs font-medium flex items-center gap-1 ${dark ? "text-neutral-400 hover:text-neutral-200" : "text-neutral-500 hover:text-neutral-800"}`}
        >
          <ArrowLeft size={14} /> Back to prebuilts
        </button>
        <h3 className={`text-sm font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>{form.id ? "Edit prebuild" : "New prebuild"}</h3>
      </div>

      <div className="flex flex-col gap-3 mb-4">
        <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Prebuild name, e.g. Budget Gaming Rig" className={inputCls} />
        <textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Short description" rows={2} className={inputCls} />

            <ImagePicker value={imageArray} onChange={setImageArray} dark={dark} accent={accent} />

            <div className="flex items-center gap-3">
              <label className={`text-xs shrink-0 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>Discount %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.discountPct}
                onChange={(e) => set("discountPct", Math.max(0, Math.min(100, Number(e.target.value))))}
                className={`${inputCls} w-20`}
              />
              <label className={`text-xs flex items-center gap-1.5 ml-auto ${dark ? "text-neutral-400" : "text-neutral-500"}`}>
                <input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} />
                Visible on storefront
              </label>
            </div>
      </div>

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products to add…" className={`${inputCls} mb-2`} />

          <div className={`max-h-52 overflow-y-auto rounded-lg border ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
            {filtered.map((p) => {
              const qty = itemQty(p.id);
              return (
                <div key={p.id} className={`flex items-center gap-2 px-3 py-2 border-b last:border-b-0 ${dark ? "border-neutral-900" : "border-neutral-100"}`}>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs truncate ${dark ? "text-neutral-200" : "text-neutral-800"}`}>{p.name}</div>
                    <div className={`text-[10px] ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
                      {catById(p.category).label} · {fmtPrice(p.price)}
                    </div>
                  </div>
                  <button onClick={() => setItemQty(p.id, qty - 1)} disabled={qty === 0} className={`px-2 py-0.5 rounded text-xs ${dark ? "bg-neutral-900 text-neutral-300" : "bg-neutral-100 text-neutral-600"} disabled:opacity-30`}>
                    −
                  </button>
                  <span className={`text-xs w-4 text-center ${dark ? "text-neutral-200" : "text-neutral-800"}`}>{qty}</span>
                  <button onClick={() => setItemQty(p.id, qty + 1)} className={`px-2 py-0.5 rounded text-xs ${dark ? "bg-neutral-900 text-neutral-300" : "bg-neutral-100 text-neutral-600"}`}>
                    +
                  </button>
                </div>
              );
            })}
          </div>

      <div className={`sticky bottom-0 -mx-1 px-1 pt-4 pb-1 ${dark ? "bg-neutral-950" : "bg-white"}`}>
        <div className={`p-4 rounded-xl border ${dark ? "border-neutral-800 bg-neutral-900/60" : "border-neutral-200 bg-neutral-50"}`}>
          <div className="flex items-center justify-between text-sm mb-3">
            <span className={dark ? "text-neutral-400" : "text-neutral-500"}>{form.items.length} components selected</span>
            <span className="font-mono font-semibold" style={{ color: accent }}>
              {fmtPrice(discountedTotal)} {form.discountPct > 0 && listTotal > 0 && <span className="line-through opacity-50 ml-1">{fmtPrice(listTotal)}</span>}
            </span>
          </div>

          <button
            onClick={() => onSave(form)}
            disabled={!form.name.trim() || form.items.length === 0}
            className="w-full text-sm font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1.5 disabled:opacity-50"
            style={{ background: accent, color: contrastText(accent) }}
          >
            <Check size={14} /> Save prebuild
          </button>
        </div>
      </div>
    </div>
  );
}

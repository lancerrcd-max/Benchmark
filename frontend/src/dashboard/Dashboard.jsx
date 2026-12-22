import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, LogOut, Check, Sparkles, PackageX, PackageCheck, Package, Boxes } from "lucide-react";
import { CATEGORIES, uid } from "../data/catalog";
import { contrastText } from "../lib/style";
import { ACTIVITY_KEY, storageGet, storageSet } from "../lib/storage";
import { getToken, setToken, api } from "../lib/api";
import LoginGate from "./LoginGate";
import StatCard from "./StatCard";
import AnalyticsPanel from "./AnalyticsPanel";
import ActivityFeed from "./ActivityFeed";
import ProductForm from "./ProductForm";
import ProductTable from "./ProductTable";
import PrebuildManager from "./PrebuildManager";

export default function Dashboard({ products, setProducts, createProduct, updateProduct: apiUpdateProduct, deleteProduct: apiDeleteProduct, bulkDelete: apiBulkDelete, dark, accent }) {
  const [authed, setAuthed] = useState(() => !!getToken());
  const [editingId, setEditingId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [filterCat, setFilterCat] = useState("all");
  const [log, setLog] = useState([]);
  const [busyError, setBusyError] = useState("");
  const [section, setSection] = useState("products"); // "products" | "prebuilts"
  const [prebuilds, setPrebuilds] = useState([]);
  const [prebuildsLoaded, setPrebuildsLoaded] = useState(false);

  useEffect(() => {
    if (!authed || prebuildsLoaded) return;
    api
      .getPrebuilds(true)
      .then(setPrebuilds)
      .catch(() => setPrebuilds([]))
      .finally(() => setPrebuildsLoaded(true));
  }, [authed, prebuildsLoaded]);

  useEffect(() => {
    const raw = storageGet(ACTIVITY_KEY, false);
    if (raw) {
      try {
        setLog(JSON.parse(raw));
      } catch (e) {
        setLog([]);
      }
    }
  }, []);

  const pushLog = (text) => {
    setLog((prev) => {
      const next = [{ id: uid("act"), text, ts: Date.now() }, ...prev].slice(0, 20);
      storageSet(ACTIVITY_KEY, JSON.stringify(next), false);
      return next;
    });
  };

  const stats = useMemo(
    () => ({
      total: products.length,
      inStock: products.filter((p) => p.stock).length,
      outOfStock: products.filter((p) => !p.stock).length,
      newArrivals: products.filter((p) => p.isNew).length,
    }),
    [products]
  );

  const visible = filterCat === "all" ? products : products.filter((p) => p.category === filterCat);

  const updateProduct = async (id, patch) => {
    const p = products.find((x) => x.id === id);
    try {
      await apiUpdateProduct(id, patch);
      if (p) {
        if (patch.stock !== undefined) pushLog(`${patch.stock ? "Marked in stock" : "Marked out of stock"} — ${p.name}`);
        else if (patch.isNew !== undefined) pushLog(`${patch.isNew ? "Flagged as new arrival" : "Removed new-arrival tag"} — ${p.name}`);
        else if (patch.price !== undefined) pushLog(`Price updated for ${p.name}`);
        else pushLog(`Edited ${p.name}`);
      }
    } catch (e) {
      setBusyError(e.message);
    }
  };

  const deleteProduct = async (id) => {
    const p = products.find((x) => x.id === id);
    try {
      await apiDeleteProduct(id);
      if (p) pushLog(`Deleted ${p.name}`);
    } catch (e) {
      setBusyError(e.message);
    }
  };

  const bulkDelete = async (ids) => {
    try {
      await apiBulkDelete(ids);
      pushLog(`Bulk deleted ${ids.length} product${ids.length > 1 ? "s" : ""}`);
    } catch (e) {
      setBusyError(e.message);
    }
  };

  const addProduct = async (form) => {
    try {
      await createProduct({ id: uid("prod"), prevPrice: form.price, ...form });
      pushLog(`Added new product — ${form.name}`);
      setAdding(false);
    } catch (e) {
      setBusyError(e.message);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setAuthed(false);
  };

  if (!authed) return <LoginGate onLogin={() => setAuthed(true)} dark={dark} accent={accent} />;

  return (
    <div className="px-5 md:px-8 py-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className={`font-display text-xl font-bold ${dark ? "text-white" : "text-neutral-900"}`}>Owner console</h2>
          <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
            Changes save to the shared inventory and appear on the storefront instantly.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className={`text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors duration-200 ${
            dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
          }`}
        >
          <LogOut size={13} /> Sign out
        </button>
      </div>

      {busyError && (
        <div className={`mb-4 text-xs px-3 py-2 rounded-lg border border-rose-500/40 text-rose-500 ${dark ? "bg-rose-500/10" : "bg-rose-50"}`}>
          {busyError}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total SKUs" value={stats.total} dark={dark} icon={PackageCheck} tint={accent} />
        <StatCard label="In stock" value={stats.inStock} dark={dark} icon={Check} tint="#10B981" />
        <StatCard label="Out of stock" value={stats.outOfStock} dark={dark} icon={PackageX} tint="#F43F5E" />
        <StatCard label="New arrivals" value={stats.newArrivals} dark={dark} icon={Sparkles} tint="#F7B733" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2">
          <AnalyticsPanel products={products} dark={dark} />
        </div>
        <ActivityFeed log={log} dark={dark} />
      </div>

      <div className={`flex gap-1 mb-6 rounded-lg border p-0.5 w-fit ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
        <button
          onClick={() => setSection("products")}
          className="text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors"
          style={section === "products" ? { background: accent, color: contrastText(accent) } : { color: dark ? "#a3a3a3" : "#737373" }}
        >
          <Boxes size={13} /> Products
        </button>
        <button
          onClick={() => setSection("prebuilts")}
          className="text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors"
          style={section === "prebuilts" ? { background: accent, color: contrastText(accent) } : { color: dark ? "#a3a3a3" : "#737373" }}
        >
          <Package size={13} /> Prebuilt PCs {prebuilds.length > 0 && `(${prebuilds.length})`}
        </button>
      </div>

      {section === "prebuilts" ? (
        <PrebuildManager products={products} prebuilds={prebuilds} setPrebuilds={setPrebuilds} dark={dark} accent={accent} pushLog={pushLog} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className={`text-xs rounded-lg border px-2 py-1.5 outline-none ${dark ? "bg-neutral-900 border-neutral-700 text-neutral-200" : "bg-white border-neutral-200 text-neutral-700"}`}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => setAdding((v) => !v)}
              className="text-xs font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-lg ml-auto transition-transform duration-150 hover:scale-105 active:scale-95"
              style={{ background: accent, color: contrastText(accent) }}
            >
              <Plus size={14} className={`transition-transform duration-200 ${adding ? "rotate-45" : ""}`} /> {adding ? "Close" : "Add product"}
            </button>
          </div>

          <AnimatePresence>{adding && <ProductForm onSave={addProduct} onCancel={() => setAdding(false)} dark={dark} accent={accent} />}</AnimatePresence>

          <ProductTable
            products={visible}
            editingId={editingId}
            setEditingId={setEditingId}
            updateProduct={updateProduct}
            deleteProduct={deleteProduct}
            bulkDelete={bulkDelete}
            dark={dark}
            accent={accent}
          />
        </>
      )}
    </div>
  );
}

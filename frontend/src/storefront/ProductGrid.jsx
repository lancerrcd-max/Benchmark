import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Heart } from "lucide-react";
import { CATEGORIES } from "../data/catalog";
import { useWishlist } from "../hooks/useWishlist";
import { contrastText } from "../lib/style";
import ProductCard from "./ProductCard";
import GridSkeleton from "../components/Skeleton";

export default function ProductGrid({ products, dark, accent, activeCat, setActiveCat, onQuickView, gridRef }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("relevance");
  const [savedOnly, setSavedOnly] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const { has, count: savedCount } = useWishlist();

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 420);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    let list = products.filter(
      (p) =>
        (activeCat === "all" || p.category === activeCat) &&
        (query.trim() === "" || p.name.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase())) &&
        (!savedOnly || has(p.id))
    );
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "new") list = [...list].sort((a, b) => (b.isNew === true) - (a.isNew === true));
    return list;
  }, [products, activeCat, query, sort, savedOnly, has]);

  const counts = useMemo(() => {
    const m = {};
    products.forEach((p) => (m[p.category] = (m[p.category] || 0) + 1));
    return m;
  }, [products]);

  return (
    <div ref={gridRef}>
      {/* Filter bar — glassmorphic so content scrolling beneath it stays legible */}
      <div
        className={`sticky top-[57px] z-20 px-5 md:px-8 py-3 flex flex-col md:flex-row gap-3 md:items-center border-b backdrop-blur-xl transition-colors duration-300 ${
          dark ? "bg-neutral-950/65 border-neutral-800" : "bg-white/65 border-neutral-200"
        }`}
      >
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 -mx-1 px-1">
          <button
            onClick={() => setActiveCat("all")}
            className="text-xs font-medium px-3 py-1.5 rounded-full whitespace-nowrap border transition-all duration-200"
            style={
              activeCat === "all"
                ? { background: accent, color: contrastText(accent), borderColor: accent }
                : { color: dark ? "#a3a3a3" : "#525252", borderColor: dark ? "#404040" : "#e5e5e5" }
            }
          >
            All ({products.length})
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              className="text-xs font-medium px-3 py-1.5 rounded-full whitespace-nowrap border transition-all duration-200 hover:scale-105"
              style={
                activeCat === c.id
                  ? { background: accent, color: contrastText(accent), borderColor: accent }
                  : { color: dark ? "#a3a3a3" : "#525252", borderColor: dark ? "#404040" : "#e5e5e5" }
              }
            >
              {c.label} ({counts[c.id] || 0})
            </button>
          ))}
          <button
            onClick={() => setSavedOnly((v) => !v)}
            className="text-xs font-medium px-3 py-1.5 rounded-full whitespace-nowrap border transition-all duration-200 flex items-center gap-1.5"
            style={
              savedOnly
                ? { background: "#FF5470", color: "#000", borderColor: "#FF5470" }
                : { color: dark ? "#a3a3a3" : "#525252", borderColor: dark ? "#404040" : "#e5e5e5" }
            }
          >
            <Heart size={12} fill={savedOnly ? "#000" : "none"} /> Saved ({savedCount})
          </button>
        </div>
        <div className="flex gap-2 md:ml-auto">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors duration-200 focus-within:ring-2 ${
              dark ? "border-neutral-700 bg-neutral-900/70" : "border-neutral-200 bg-neutral-50/70"
            }`}
          >
            <Search size={14} className={dark ? "text-neutral-500" : "text-neutral-400"} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search parts or SKU"
              className={`bg-transparent outline-none text-xs w-36 md:w-48 ${dark ? "text-neutral-100 placeholder-neutral-600" : "text-neutral-800 placeholder-neutral-400"}`}
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={`text-xs rounded-lg border px-2 outline-none transition-colors duration-200 ${
              dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-200" : "bg-neutral-50/70 border-neutral-200 text-neutral-700"
            }`}
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="new">Newest first</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="px-5 md:px-8 py-6">
        {initialLoading ? (
          <GridSkeleton dark={dark} />
        ) : filtered.length === 0 ? (
          <div className={`text-center py-20 text-sm ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
            No parts match that search. Try another term or category.
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ProductCard p={p} dark={dark} accent={accent} index={i} onQuickView={onQuickView} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

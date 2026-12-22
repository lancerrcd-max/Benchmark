import { Heart, Eye, ShoppingCart, TrendingDown, TrendingUp, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { catById, fmtPrice } from "../data/catalog";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useToast } from "../hooks/useToast";
import ProductVisual from "../components/ProductVisual";
import BenchmarkBadge from "../components/BenchmarkBadge";
import { contrastText } from "../lib/style";

export default function ProductCard({ p, dark, accent, index = 0, onQuickView }) {
  const cat = catById(p.category);
  const priceUp = p.price > p.prevPrice;
  const priceDown = p.price < p.prevPrice;
  const { addItem, setQty, getQty } = useCart();
  const { has, toggle } = useWishlist();
  const { toast } = useToast();
  const saved = has(p.id);

  return (
    <div
      className={`anim-card group relative rounded-xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 ${
        dark
          ? "bg-neutral-950 border-neutral-800 hover:border-neutral-700 hover:shadow-2xl"
          : "bg-white border-neutral-200 hover:border-neutral-300 hover:shadow-xl"
      }`}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 z-10" style={{ background: cat.tag }} />

      <button
        onClick={() => {
          toggle(p.id);
          toast(saved ? `Removed ${p.name} from your list` : `Saved ${p.name} to your list`, "info");
        }}
        className={`absolute top-2 left-3 z-20 p-1.5 rounded-full transition-all duration-200 hover:scale-110 ${
          dark ? "bg-neutral-950/70 backdrop-blur-md" : "bg-white/70 backdrop-blur-md"
        }`}
        aria-label={saved ? "Remove from saved parts" : "Save this part"}
      >
        <Heart size={14} fill={saved ? "#FF5470" : "none"} color={saved ? "#FF5470" : dark ? "#a3a3a3" : "#737373"} />
      </button>

      <div
        className={`h-32 flex items-center justify-center relative overflow-hidden ${
          dark ? "bg-neutral-900" : "bg-neutral-50"
        }`}
      >
        <ProductVisual product={p} cat={cat} size={48} />
        {!p.stock && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
            <span className="text-[11px] tracking-widest uppercase text-white font-medium px-2 py-1 rounded-full bg-black/30 border border-white/20">
              Out of stock
            </span>
          </div>
        )}
        {p.isNew && p.stock && (
          <span
            className="anim-new-badge absolute top-2 right-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{ background: accent, color: contrastText(accent) }}
          >
            New
          </span>
        )}
        {onQuickView && (
          <button
            onClick={() => onQuickView(p)}
            className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 text-[11px] font-medium py-1.5 rounded-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 bg-black/60 text-white backdrop-blur-md"
          >
            <Eye size={12} /> Quick view
          </button>
        )}
      </div>

      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <span className="text-[10px] uppercase tracking-widest font-medium font-mono" style={{ color: cat.tag }}>
          {cat.label}
        </span>
        <h3 className={`font-display text-sm font-semibold leading-snug ${dark ? "text-neutral-100" : "text-neutral-900"}`}>
          {p.name}
        </h3>
        <p className={`text-xs font-mono ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{p.specs}</p>
        <div className="mt-1">
          <BenchmarkBadge product={p} dark={dark} compact />
        </div>

        <div className="mt-auto pt-2 flex items-end justify-between">
          <div className="flex flex-col">
            <span className={`text-lg font-bold font-mono ${dark ? "text-white" : "text-neutral-900"}`}>
              {fmtPrice(p.price)}
            </span>
            {(priceUp || priceDown) && (
              <span
                className={`text-[11px] font-mono flex items-center gap-1 ${
                  priceDown ? "text-emerald-500" : "text-rose-500"
                }`}
              >
                {priceDown ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                {fmtPrice(p.prevPrice)}
              </span>
            )}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {getQty(p.id) > 0 ? (
              <motion.div
                key="stepper"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={`flex items-center rounded-lg overflow-hidden ${dark ? "bg-neutral-900" : "bg-neutral-100"}`}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setQty(p.id, getQty(p.id) - 1)}
                  className={`p-1.5 transition-colors ${dark ? "text-neutral-300 hover:bg-neutral-800" : "text-neutral-600 hover:bg-neutral-200"}`}
                  aria-label={`Decrease ${p.name} quantity`}
                >
                  <Minus size={13} />
                </button>
                <motion.span
                  key={getQty(p.id)}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.12 }}
                  className={`w-6 text-center text-xs font-mono ${dark ? "text-neutral-100" : "text-neutral-900"}`}
                >
                  {getQty(p.id)}
                </motion.span>
                <button
                  onClick={() => setQty(p.id, getQty(p.id) + 1)}
                  className={`p-1.5 transition-colors ${dark ? "text-neutral-300 hover:bg-neutral-800" : "text-neutral-600 hover:bg-neutral-200"}`}
                  aria-label={`Increase ${p.name} quantity`}
                >
                  <Plus size={13} />
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="add"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                disabled={!p.stock}
                onClick={() => {
                  addItem(p, 1);
                  toast(`Added ${p.name} to cart`);
                }}
                className="text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: p.stock ? accent : (dark ? "#262626" : "#e5e5e5"), color: p.stock ? contrastText(accent) : (dark ? "#666" : "#999") }}
                whileHover={p.stock ? { scale: 1.05 } : {}}
                whileTap={p.stock ? { scale: 0.95 } : {}}
              >
                <ShoppingCart size={13} />
                Add
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingCart, Heart, TrendingDown, TrendingUp } from "lucide-react";
import { catById, fmtPrice } from "../data/catalog";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useToast } from "../hooks/useToast";
import { contrastText } from "../lib/style";
import ProductGallery from "./ProductGallery";
import BenchmarkBadge from "./BenchmarkBadge";
import FpsComparePanel from "./FpsComparePanel";

export default function QuickView({ product, products, dark, accent, onClose, onSelect }) {
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const { toast } = useToast();

  useEffect(() => {
    setQty(1);
  }, [product]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!product) return null;
  const cat = catById(product.category);
  const saved = has(product.id);
  const priceUp = product.price > product.prevPrice;
  const priceDown = product.price < product.prevPrice;
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-5"
      >
        <motion.div
          key="panel"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className={`w-full md:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-2xl md:rounded-2xl border ${
            dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"
          }`}
        >
          <div className="flex items-center justify-between p-4 border-b sticky top-0 z-10 backdrop-blur-xl" style={{ borderColor: dark ? "#262626" : "#e5e5e5", background: dark ? "rgba(10,10,10,0.85)" : "rgba(255,255,255,0.85)" }}>
            <span className="text-[10px] uppercase tracking-widest font-mono" style={{ color: cat.tag }}>{cat.label}</span>
            <button onClick={onClose} className={`p-1.5 rounded-lg ${dark ? "hover:bg-neutral-900 text-neutral-400" : "hover:bg-neutral-100 text-neutral-500"}`} aria-label="Close quick view">
              <X size={16} />
            </button>
          </div>

          <div className="p-5">
            <ProductGallery product={product} cat={cat} dark={dark} />

            <h2 className={`font-display text-xl font-bold ${dark ? "text-white" : "text-neutral-900"}`}>{product.name}</h2>
            <p className={`text-xs font-mono mt-1 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>SKU {product.sku}</p>
            <p className={`text-sm font-mono mt-3 ${dark ? "text-neutral-300" : "text-neutral-700"}`}>{product.specs}</p>
            {product.description && (
              <p className={`text-sm mt-2 leading-relaxed ${dark ? "text-neutral-400" : "text-neutral-600"}`}>{product.description}</p>
            )}
            <div className="mt-3">
              <BenchmarkBadge product={product} dark={dark} />
              <FpsComparePanel product={product} dark={dark} accent={accent} />
            </div>

            <div className="flex items-end justify-between mt-4">
              <div>
                <div className={`text-2xl font-bold font-mono ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(product.price)}</div>
                {(priceUp || priceDown) && (
                  <div className={`text-xs font-mono flex items-center gap-1 ${priceDown ? "text-emerald-500" : "text-rose-500"}`}>
                    {priceDown ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                    was {fmtPrice(product.prevPrice)}
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  toggle(product.id);
                  toast(saved ? `Removed ${product.name} from your list` : `Saved ${product.name} to your list`, "info");
                }}
                className={`p-2 rounded-lg border ${dark ? "border-neutral-700" : "border-neutral-200"}`}
                aria-label={saved ? "Remove from saved parts" : "Save this part"}
              >
                <Heart size={16} fill={saved ? "#FF5470" : "none"} color={saved ? "#FF5470" : dark ? "#a3a3a3" : "#737373"} />
              </button>
            </div>

            <div className="flex items-center gap-3 mt-5">
              <div className={`flex items-center rounded-lg border ${dark ? "border-neutral-700" : "border-neutral-200"}`}>
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className={`p-2.5 ${dark ? "text-neutral-200" : "text-neutral-700"}`} aria-label="Decrease quantity">
                  <Minus size={14} />
                </button>
                <span className={`w-8 text-center text-sm font-mono ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} className={`p-2.5 ${dark ? "text-neutral-200" : "text-neutral-700"}`} aria-label="Increase quantity">
                  <Plus size={14} />
                </button>
              </div>
              <button
                disabled={!product.stock}
                onClick={() => {
                  addItem(product, qty);
                  toast(`Added ${qty > 1 ? qty + "x " : ""}${product.name} to cart`);
                }}
                className="flex-1 text-sm font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{ background: product.stock ? accent : dark ? "#262626" : "#e5e5e5", color: product.stock ? contrastText(accent) : dark ? "#666" : "#999" }}
              >
                <ShoppingCart size={15} /> Add to cart
              </button>
            </div>

            {related.length > 0 && (
              <div className="mt-7">
                <h3 className={`text-xs uppercase tracking-wide font-semibold mb-2 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>Related in {cat.label}</h3>
                <div className="flex flex-col gap-2">
                  {related.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => onSelect(p)}
                      className={`text-left flex items-center gap-3 rounded-lg border p-2.5 transition-colors ${dark ? "border-neutral-800 hover:border-neutral-700" : "border-neutral-200 hover:border-neutral-300"}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className={`text-xs font-medium truncate ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{p.name}</div>
                        <div className={`text-[11px] font-mono ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{fmtPrice(p.price)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

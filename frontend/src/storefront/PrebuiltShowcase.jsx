import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Package, ShoppingCart, ChevronRight, ChevronLeft } from "lucide-react";
import { fmtPrice } from "../data/catalog";
import { contrastText } from "../lib/style";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import { api } from "../lib/api";

/* ---------------------------------------------------------------
   BENCHMARK. — Prebuilt PCs storefront section.
   Horizontal auto-advancing carousel (same 5s-interval pattern as
   ProductGallery's image slider), plus native swipe/scroll — pauses
   auto-advance on hover or manual interaction, same as the gallery.
   Renders nothing if there are no active prebuilts.
------------------------------------------------------------------*/
export default function PrebuiltShowcase({ dark, accent }) {
  const [prebuilds, setPrebuilds] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const scrollerRef = useRef(null);
  const { addBuild } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    api
      .getPrebuilds()
      .then(setPrebuilds)
      .catch(() => setPrebuilds([]))
      .finally(() => setLoaded(true));
  }, []);

  // Auto-advance every 5s, only with more than one card and not paused
  // (hover, or the user just swiped/clicked a nav arrow).
  useEffect(() => {
    if (prebuilds.length <= 1 || paused) return;
    const t = setInterval(() => setActive((i) => (i + 1) % prebuilds.length), 5000);
    return () => clearInterval(t);
  }, [prebuilds.length, paused]);

  // Keep the scroller in sync when `active` changes from auto-advance
  // or the arrow buttons (not from the user's own manual scroll).
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.children[active];
    if (card) card.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }, [active]);

  if (!loaded || prebuilds.length === 0) return null;

  const goTo = (i) => {
    setActive((i + prebuilds.length) % prebuilds.length);
    setPaused(true);
  };

  const handleAdd = (pb) => {
    const expanded = pb.items.flatMap((i) =>
      Array.from({ length: i.qty }, () => ({
        id: i.productId,
        name: i.name,
        price: i.price,
        category: i.category,
        sku: i.productId,
        image: null,
      }))
    );
    addBuild(expanded);
    toast(`Added ${pb.name} (${pb.componentCount} parts) to cart`);
  };

  return (
    <section className="max-w-6xl mx-auto px-5 md:px-8 py-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Package size={16} style={{ color: accent }} />
          <h2 className={`font-display text-lg font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>Prebuilt PCs</h2>
        </div>
        {prebuilds.length > 1 && (
          <div className="hidden sm:flex gap-1.5">
            <button
              onClick={() => goTo(active - 1)}
              className={`p-1.5 rounded-full border transition-colors ${dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"}`}
              aria-label="Previous prebuild"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              onClick={() => goTo(active + 1)}
              className={`p-1.5 rounded-full border transition-colors ${dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"}`}
              aria-label="Next prebuild"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
      <p className={`text-xs mb-5 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
        Curated builds, ready to ship — all parts bundled at a discount.
      </p>

      <div
        ref={scrollerRef}
        onTouchStart={() => setPaused(true)}
        onScroll={() => setPaused(true)}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 -mx-5 px-5 md:mx-0 md:px-0"
        style={{ scrollbarWidth: "none" }}
      >
        {prebuilds.map((pb, idx) => (
          <motion.div
            key={pb.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.05, duration: 0.3 }}
            className={`snap-start shrink-0 w-[82vw] sm:w-[340px] rounded-xl border overflow-hidden flex flex-col ${
              dark ? "border-neutral-800 bg-neutral-900/40" : "border-neutral-200 bg-neutral-50/60"
            }`}
          >
            {pb.image ? (
              <img src={pb.image} alt={pb.name} className="w-full h-36 object-cover" />
            ) : (
              <div className={`w-full h-36 flex items-center justify-center ${dark ? "bg-neutral-900" : "bg-neutral-100"}`}>
                <Package size={32} className={dark ? "text-neutral-700" : "text-neutral-300"} />
              </div>
            )}

            <div className="p-4 flex flex-col flex-1">
              <h3 className={`font-display text-sm font-semibold mb-1 ${dark ? "text-white" : "text-neutral-900"}`}>{pb.name}</h3>
              {pb.description && (
                <p className={`text-xs mb-3 line-clamp-2 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>{pb.description}</p>
              )}

              <ul className={`text-[11px] space-y-0.5 mb-3 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
                {pb.items.slice(0, 4).map((i) => (
                  <li key={i.productId} className="flex items-center gap-1">
                    <ChevronRight size={10} /> {i.qty > 1 ? `${i.qty}× ` : ""}
                    {i.name}
                  </li>
                ))}
                {pb.items.length > 4 && <li className="opacity-70">+{pb.items.length - 4} more</li>}
              </ul>

              <div className="mt-auto">
                <div className="flex items-baseline gap-2 mb-3">
                  <span className={`text-lg font-bold font-mono ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(pb.price)}</span>
                  {pb.discountPct > 0 && (
                    <>
                      <span className={`text-xs line-through font-mono ${dark ? "text-neutral-600" : "text-neutral-400"}`}>{fmtPrice(pb.listPrice)}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full" style={{ background: `${accent}22`, color: accent }}>
                        {pb.discountPct}% off
                      </span>
                    </>
                  )}
                </div>
                <button
                  onClick={() => handleAdd(pb)}
                  className="w-full text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02] active:scale-95"
                  style={{ background: accent, color: contrastText(accent) }}
                >
                  <ShoppingCart size={13} /> Add build to cart
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {prebuilds.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-4">
          {prebuilds.map((pb, idx) => (
            <button
              key={pb.id}
              onClick={() => goTo(idx)}
              aria-label={`Go to ${pb.name}`}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: idx === active ? 18 : 6,
                background: idx === active ? accent : dark ? "#404040" : "#d4d4d4",
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

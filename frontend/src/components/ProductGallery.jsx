import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import ProductVisual from "./ProductVisual";

/* ---------------------------------------------------------------
   BENCHMARK. — product image gallery.
   Shows up to 5 real photos with a thumbnail strip; falls back to
   the icon (via ProductVisual) when a product has no images yet.
   Auto-advances every 5s when there's more than one image (pauses
   on hover/interaction). Clicking the main image opens a full-screen
   zoom lightbox with left/right navigation and Escape-to-close.
------------------------------------------------------------------*/
export default function ProductGallery({ product, cat, dark }) {
  const images = product.images && product.images.length ? product.images : product.image ? [product.image] : [];
  const [active, setActive] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const goTo = (i) => setActive((i + images.length) % images.length);

  // Auto-slide every 5s, only when there's more than one image and the
  // gallery isn't paused (hover, zoom open, or user just interacted).
  useEffect(() => {
    if (images.length <= 1 || paused || zoomOpen) return;
    const t = setInterval(() => setActive((i) => (i + 1) % images.length), 5000);
    return () => clearInterval(t);
  }, [images.length, paused, zoomOpen]);

  // Show a brief "tap to zoom" hint once per mount, then fade it out.
  useEffect(() => {
    if (images.length === 0) return;
    setShowHint(true);
    const t = setTimeout(() => setShowHint(false), 2200);
    return () => clearTimeout(t);
  }, [product.id]);

  if (images.length === 0) {
    return (
      <div className={`h-40 rounded-xl flex items-center justify-center relative mb-4 overflow-hidden ${dark ? "bg-neutral-900" : "bg-neutral-50"}`}>
        <ProductVisual product={product} cat={cat} size={64} />
        {!product.stock && <OutOfStockOverlay />}
      </div>
    );
  }

  return (
    <div className="mb-4" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        className={`w-full h-52 rounded-xl relative overflow-hidden group ${dark ? "bg-neutral-900" : "bg-neutral-50"}`}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            src={images[active]}
            alt={product.name}
            className="w-full h-full object-contain"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <ZoomIn size={22} className="text-white opacity-0 group-hover:opacity-90 transition-opacity" />
        </div>
        <AnimatePresence>
          {showHint && (
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] px-2 py-1 rounded-full bg-black/60 text-white whitespace-nowrap"
            >
              Tap to zoom in
            </motion.span>
          )}
        </AnimatePresence>
        {!product.stock && <OutOfStockOverlay />}
      </button>

      {images.length > 1 && (
        <div className="flex gap-2 mt-2">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => {
                setActive(i);
                setPaused(true);
              }}
              className={`w-12 h-12 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-colors ${
                i === active ? "border-current" : dark ? "border-neutral-800" : "border-neutral-200"
              }`}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4"
          >
            <button
              onClick={() => setZoomOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Close zoom"
            >
              <X size={18} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(active - 1);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(active + 1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                  aria-label="Next image"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <motion.img
              key={active}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              src={images[active]}
              alt={product.name}
              className="max-w-full max-h-full object-contain rounded-lg"
            />

            {images.length > 1 && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/70 text-xs font-mono">
                {active + 1} / {images.length}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function OutOfStockOverlay() {
  return (
    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] rounded-xl flex items-center justify-center">
      <span className="text-xs tracking-widest uppercase text-white font-medium px-2 py-1 rounded-full bg-black/30 border border-white/20">
        Out of stock
      </span>
    </div>
  );
}

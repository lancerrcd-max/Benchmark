import { useState, useEffect } from "react";

/* Renders product.image if it's set and loads successfully; otherwise
   falls back to the category icon treatment. This means dropping real
   photos into /public/images/products/ and setting `image` on a product
   in data/catalog.js is the only change needed — no component edits. */
export default function ProductVisual({ product, cat, size = 48, className = "" }) {
  const [failed, setFailed] = useState(false);
  const Icon = cat.icon;

  useEffect(() => setFailed(false), [product.image]);

  if (product.image && !failed) {
    return (
      <img
        src={product.image}
        alt={product.name}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return <Icon size={size} strokeWidth={1.15} style={{ color: cat.tag }} className={`transition-transform duration-300 group-hover:scale-110 ${className}`} />;
}

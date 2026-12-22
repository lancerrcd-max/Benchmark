import { useState } from "react";
import Hero from "./Hero";
import TrustBar from "./TrustBar";
import CategoryShowcase from "./CategoryShowcase";
import PrebuiltShowcase from "./PrebuiltShowcase";
import ProductGrid from "./ProductGrid";
import Testimonials from "./Testimonials";
import Newsletter from "./Newsletter";
import QuickView from "../components/QuickView";

export default function Storefront({ products, dark, accent, activeCat, setActiveCat, onBuild }) {
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const scrollToCatalog = () => {
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      <Hero productCount={products.length} dark={dark} accent={accent} onBrowse={scrollToCatalog} onBuild={onBuild} />
      <TrustBar dark={dark} />
      <CategoryShowcase
        products={products}
        dark={dark}
        onSelect={(id) => {
          setActiveCat(id);
          scrollToCatalog();
        }}
      />
      <PrebuiltShowcase dark={dark} accent={accent} />
      <div id="catalog">
        <ProductGrid
          products={products}
          dark={dark}
          accent={accent}
          activeCat={activeCat}
          setActiveCat={setActiveCat}
          onQuickView={setQuickViewProduct}
        />
      </div>
      <Testimonials dark={dark} accent={accent} />
      <Newsletter dark={dark} accent={accent} />

      {quickViewProduct && (
        <QuickView
          product={quickViewProduct}
          products={products}
          dark={dark}
          accent={accent}
          onClose={() => setQuickViewProduct(null)}
          onSelect={(p) => setQuickViewProduct(p)}
        />
      )}
    </div>
  );
}

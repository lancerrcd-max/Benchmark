import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CART_KEY, storageGet, storageSet } from "../lib/storage";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raw = storageGet(CART_KEY, false);
    if (raw) {
      try {
        setItems(JSON.parse(raw));
      } catch (e) {
        setItems([]);
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    storageSet(CART_KEY, JSON.stringify(items), false);
  }, [items, loaded]);

  const addItem = (product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i));
      }
      return [
        ...prev,
        { id: product.id, name: product.name, sku: product.sku, price: product.price, category: product.category, image: product.image, qty },
      ];
    });
  };

  const addBuild = (products) => {
    setItems((prev) => {
      const next = [...prev];
      products.forEach((product) => {
        const idx = next.findIndex((i) => i.id === product.id);
        if (idx >= 0) next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        else next.push({ id: product.id, name: product.name, sku: product.sku, price: product.price, category: product.category, image: product.image, qty: 1 });
      });
      return next;
    });
  };

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const setQty = (id, qty) =>
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))));

  const clear = () => setItems([]);

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);
  const getQty = (id) => items.find((i) => i.id === id)?.qty || 0;

  return (
    <CartContext.Provider value={{ items, addItem, addBuild, removeItem, setQty, getQty, clear, subtotal, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

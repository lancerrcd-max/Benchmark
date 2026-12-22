import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";

/* ---------------------------------------------------------------
   BENCHMARK. — real inventory hook, backed by the Flask API.
   Both the storefront and admin apps call this. The storefront only
   ever calls setProducts locally after an admin write elsewhere —
   for live cross-device sync you'd add polling or websockets later;
   for now each app fetches fresh on load, and the admin app's own
   writes update local state immediately after the API confirms them.
------------------------------------------------------------------*/
export function useInventory() {
  const [products, setProducts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Admin writes go through the API, then we resync local state from
  // the response so the UI never drifts from what's actually saved.
  const createProduct = async (product) => {
    const created = await api.createProduct(product);
    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const updateProduct = async (id, patch) => {
    const updated = await api.updateProduct(id, patch);
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const deleteProduct = async (id) => {
    await api.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const bulkDelete = async (ids) => {
    await api.bulkDeleteProducts(ids);
    setProducts((prev) => prev.filter((p) => !ids.includes(p.id)));
  };

  return { products, setProducts, loaded, error, refresh, createProduct, updateProduct, deleteProduct, bulkDelete };
}

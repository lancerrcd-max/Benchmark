import { createContext, useContext, useEffect, useState } from "react";
import { WISHLIST_KEY, storageGet, storageSet } from "../lib/storage";
import { api, getCustomerToken } from "../lib/api";

const WishlistContext = createContext(null);

/* Guests: plain localStorage, as before.
   Logged-in customers: reads/writes go to the server; local storage
   is only used as the source for the one-time sync right after login
   (handled in useCustomer.jsx), not as ongoing storage once synced. */
export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const loadFromServer = async () => {
    try {
      const data = await api.getServerWishlist();
      setIds(data.productIds || []);
    } catch {
      setIds([]);
    } finally {
      setLoaded(true);
    }
  };

  const loadFromLocal = () => {
    const raw = storageGet(WISHLIST_KEY, false);
    if (raw) {
      try {
        setIds(JSON.parse(raw));
      } catch (e) {
        setIds([]);
      }
    }
    setLoaded(true);
  };

  useEffect(() => {
    if (getCustomerToken()) loadFromServer();
    else loadFromLocal();
  }, []);

  useEffect(() => {
    if (!loaded || getCustomerToken()) return; // server-backed wishlist doesn't mirror to localStorage
    storageSet(WISHLIST_KEY, JSON.stringify(ids), false);
  }, [ids, loaded]);

  const has = (id) => ids.includes(id);

  const toggle = async (id) => {
    const isLoggedIn = !!getCustomerToken();
    const currentlyHas = ids.includes(id);

    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    if (!isLoggedIn) return;
    try {
      if (currentlyHas) await api.removeFromServerWishlist(id);
      else await api.addToServerWishlist(id);
    } catch {
      // revert local state if the server call failed
      setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }
  };

  return (
    <WishlistContext.Provider value={{ ids, has, toggle, count: ids.length, reloadFromServer: loadFromServer }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}

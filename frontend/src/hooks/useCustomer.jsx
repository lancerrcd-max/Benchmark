import { createContext, useContext, useEffect, useState } from "react";
import { api, getCustomerToken, setCustomerToken } from "../lib/api";
import { WISHLIST_KEY, storageGet } from "../lib/storage";

/* ---------------------------------------------------------------
   BENCHMARK. — customer account.
   Separate from admin auth entirely (different token, different
   backend routes). On successful login/signup, merges whatever the
   guest had in their local wishlist into the server-side one so
   nothing they saved before logging in is lost, then tells the
   wishlist hook to reload from the server so the UI reflects it.
------------------------------------------------------------------*/
const CustomerContext = createContext(null);

export function CustomerProvider({ children, onWishlistShouldReload }) {
  const [customer, setCustomer] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) {
      setLoaded(true);
      return;
    }
    api
      .customerMe()
      .then((data) => setCustomer(data.customer))
      .catch(() => setCustomerToken(null))
      .finally(() => setLoaded(true));
  }, []);

  const syncGuestWishlist = async () => {
    try {
      const raw = storageGet(WISHLIST_KEY, false);
      const localIds = raw ? JSON.parse(raw) : [];
      if (localIds.length > 0) await api.syncWishlist(localIds);
    } catch {
      /* best-effort — login/signup still succeeds even if this fails */
    }
    if (onWishlistShouldReload) await onWishlistShouldReload();
  };

  const signup = async (email, password, name) => {
    const data = await api.customerSignup(email, password, name);
    setCustomerToken(data.token);
    setCustomer(data.customer);
    await syncGuestWishlist();
    return data.customer;
  };

  const login = async (email, password) => {
    const data = await api.customerLogin(email, password);
    setCustomerToken(data.token);
    setCustomer(data.customer);
    await syncGuestWishlist();
    return data.customer;
  };

  const logout = () => {
    setCustomerToken(null);
    setCustomer(null);
  };

  return (
    <CustomerContext.Provider value={{ customer, loaded, isLoggedIn: !!customer, signup, login, logout }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) throw new Error("useCustomer must be used within a CustomerProvider");
  return ctx;
}

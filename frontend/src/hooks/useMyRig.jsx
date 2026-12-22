import { createContext, useContext, useEffect, useState } from "react";
import { MY_RIG_KEY, storageGet, storageSet } from "../lib/storage";

/* ---------------------------------------------------------------
   BENCHMARK. — "My Rig" profile.
   What the user says they currently own, keyed by category (gpu, cpu,
   etc). Set once, reused everywhere the storefront shows a benchmark
   comparison. Entries are free text — the user's owned part doesn't
   need to exist in our catalog (e.g. an old GTX 1660 we don't sell).
   Local-only: there's no customer account system, so this follows the
   same localStorage pattern as cart/wishlist.
------------------------------------------------------------------*/
const MyRigContext = createContext(null);

export function MyRigProvider({ children }) {
  const [rig, setRig] = useState({}); // { gpu: "RTX 3070", cpu: "Ryzen 5 5600X", ... }
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raw = storageGet(MY_RIG_KEY, false);
    if (raw) {
      try {
        setRig(JSON.parse(raw));
      } catch (e) {
        setRig({});
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    storageSet(MY_RIG_KEY, JSON.stringify(rig), false);
  }, [rig, loaded]);

  const setPart = (category, value) => setRig((prev) => ({ ...prev, [category]: value }));
  const clearPart = (category) =>
    setRig((prev) => {
      const next = { ...prev };
      delete next[category];
      return next;
    });
  const clearAll = () => setRig({});
  const hasAny = Object.keys(rig).length > 0;

  return (
    <MyRigContext.Provider value={{ rig, setPart, clearPart, clearAll, hasAny, loaded }}>
      {children}
    </MyRigContext.Provider>
  );
}

export function useMyRig() {
  const ctx = useContext(MyRigContext);
  if (!ctx) throw new Error("useMyRig must be used within a MyRigProvider");
  return ctx;
}

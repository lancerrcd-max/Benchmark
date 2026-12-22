import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, LogOut, Package, Heart, Trash2, ChevronDown } from "lucide-react";
import { fmtPrice } from "../data/catalog";
import { useCustomer } from "../hooks/useCustomer";
import { useWishlist } from "../hooks/useWishlist";
import { api } from "../lib/api";
import ConfirmDialog from "./ConfirmDialog";

/* ---------------------------------------------------------------
   BENCHMARK. — account panel.
   Order history, wishlist, and logout for a logged-in customer.
   Orders are "placed" records only — no real payment processing
   exists yet. Wishlist here reads the same synced ids useWishlist()
   already tracks server-side once logged in; this just resolves
   those ids to full product info for display.
------------------------------------------------------------------*/
export default function AccountPanel({ open, onClose, dark, accent }) {
  const { customer, logout } = useCustomer();
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlist();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(true);
  const [wishlistExpanded, setWishlistExpanded] = useState(true);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmRemoveProduct, setConfirmRemoveProduct] = useState(null); // product object, or null

  const WISHLIST_COLLAPSE_THRESHOLD = 3;

  useEffect(() => {
    if (!open) return;
    setLoadingOrders(true);
    api
      .getOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (wishlistIds.length === 0) {
      setWishlistProducts([]);
      setLoadingWishlist(false);
      return;
    }
    setLoadingWishlist(true);
    Promise.all(wishlistIds.map((id) => api.getProduct(id).catch(() => null)))
      .then((products) => {
        const found = products.filter(Boolean);
        setWishlistProducts(found);
        setWishlistExpanded(found.length <= WISHLIST_COLLAPSE_THRESHOLD);
      })
      .finally(() => setLoadingWishlist(false));
  }, [open, wishlistIds]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="account-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            key="account-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className={`fixed top-0 right-0 bottom-0 z-[95] w-full max-w-sm p-5 overflow-y-auto ${
              dark ? "bg-neutral-950 border-l border-neutral-800" : "bg-white border-l border-neutral-200"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className={`font-display text-lg font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>My Account</h2>
              <button onClick={onClose} className={`p-1.5 rounded-lg ${dark ? "hover:bg-neutral-900" : "hover:bg-neutral-100"}`} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <p className={`text-xs mb-5 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{customer?.email}</p>

            <button
              onClick={() => setWishlistExpanded((v) => !v)}
              className={`w-full flex items-center justify-between mb-2 text-xs font-semibold uppercase tracking-wide ${dark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              <span className="flex items-center gap-1.5">
                <Heart size={12} /> Wishlist {wishlistProducts.length > 0 && `(${wishlistProducts.length})`}
              </span>
              {wishlistProducts.length > 0 && (
                <ChevronDown size={14} className={`transition-transform ${wishlistExpanded ? "rotate-180" : ""}`} />
              )}
            </button>

            {loadingWishlist && <p className={`text-xs mb-5 ${dark ? "text-neutral-500" : "text-neutral-400"}`}>Loading…</p>}

            {!loadingWishlist && wishlistProducts.length === 0 && (
              <p className={`text-xs mb-5 ${dark ? "text-neutral-500" : "text-neutral-400"}`}>Nothing saved yet.</p>
            )}

            <AnimatePresence initial={false}>
              {!loadingWishlist && wishlistProducts.length > 0 && wishlistExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-2 mb-5 max-h-64 overflow-y-auto pr-1">
                    {wishlistProducts.map((p) => (
                      <div
                        key={p.id}
                        className={`flex items-center gap-3 rounded-lg border p-2.5 shrink-0 ${dark ? "border-neutral-800" : "border-neutral-200"}`}
                      >
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-md object-cover shrink-0 border border-white/10" />
                        ) : (
                          <div className={`w-10 h-10 rounded-md shrink-0 ${dark ? "bg-neutral-900" : "bg-neutral-100"}`} />
                        )}
                        <div className="flex-1 min-w-0 text-left">
                          <div className={`text-xs font-medium truncate ${dark ? "text-neutral-200" : "text-neutral-800"}`}>{p.name}</div>
                          <div className={`text-xs font-mono ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{fmtPrice(p.price)}</div>
                        </div>
                        <button
                          onClick={() => setConfirmRemoveProduct(p)}
                          className={`p-1.5 rounded-md shrink-0 ${dark ? "text-neutral-500 hover:bg-neutral-900" : "text-neutral-400 hover:bg-neutral-100"}`}
                          aria-label={`Remove ${p.name} from wishlist`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <h3 className={`text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>
              <Package size={12} /> Order history
            </h3>

            {loadingOrders && <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-400"}`}>Loading…</p>}

            {!loadingOrders && orders.length === 0 && (
              <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-400"}`}>No orders yet.</p>
            )}

            {!loadingOrders && orders.length > 0 && (
              <div className="flex flex-col gap-3">
                {orders.map((o) => (
                  <div key={o.id} className={`rounded-lg border p-3 ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-xs font-mono ${dark ? "text-neutral-500" : "text-neutral-400"}`}>{o.id}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wide ${dark ? "bg-neutral-800 text-neutral-300" : "bg-neutral-100 text-neutral-600"}`}>
                        {o.status}
                      </span>
                    </div>
                    {o.items.map((i, idx) => (
                      <div key={idx} className={`text-xs flex justify-between py-0.5 ${dark ? "text-neutral-300" : "text-neutral-700"}`}>
                        <span>
                          {i.qty}× {i.name}
                        </span>
                        <span className="font-mono">{fmtPrice(i.price * i.qty)}</span>
                      </div>
                    ))}
                    <div className={`flex justify-between text-xs font-semibold mt-1.5 pt-1.5 border-t ${dark ? "border-neutral-800" : "border-neutral-100"}`}>
                      <span>Total</span>
                      <span className="font-mono">{fmtPrice(o.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setConfirmSignOut(true)}
              className={`mt-6 w-full text-xs font-medium flex items-center justify-center gap-1.5 py-2.5 rounded-lg border transition-colors ${
                dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              <LogOut size={13} /> Sign out
            </button>
          </motion.div>
        </>
      )}

      <ConfirmDialog
        open={confirmSignOut}
        title="Sign out?"
        message="You'll need to sign in again to see your wishlist and order history."
        confirmLabel="Sign out"
        danger
        onConfirm={() => {
          logout();
          setConfirmSignOut(false);
          onClose();
        }}
        onCancel={() => setConfirmSignOut(false)}
        dark={dark}
        accent={accent}
      />

      <ConfirmDialog
        open={!!confirmRemoveProduct}
        title="Remove from wishlist?"
        message={confirmRemoveProduct ? `"${confirmRemoveProduct.name}" will be removed.` : ""}
        confirmLabel="Remove"
        danger
        onConfirm={() => {
          toggleWishlist(confirmRemoveProduct.id);
          setConfirmRemoveProduct(null);
        }}
        onCancel={() => setConfirmRemoveProduct(null)}
        dark={dark}
        accent={accent}
      />
    </AnimatePresence>
  );
}

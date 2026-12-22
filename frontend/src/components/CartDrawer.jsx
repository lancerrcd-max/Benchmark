import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag, CheckCircle2 } from "lucide-react";
import { catById, fmtPrice } from "../data/catalog";
import { contrastText } from "../lib/style";
import { useCart } from "../hooks/useCart";
import { useCustomer } from "../hooks/useCustomer";
import { api } from "../lib/api";

export default function CartDrawer({ open, onClose, dark, accent, onRequireLogin }) {
  const { items, setQty, removeItem, clear, subtotal, count } = useCart();
  const { isLoggedIn } = useCustomer();
  const [confirmed, setConfirmed] = useState(null); // order id string, or null
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  const checkout = async () => {
    if (!isLoggedIn) {
      onRequireLogin?.();
      return;
    }
    setCheckingOut(true);
    setCheckoutError(null);
    try {
      const order = await api.createOrder(
        items.map((i) => ({ productId: i.id, qty: i.qty }))
      );
      setConfirmed(order.id);
      clear();
    } catch (e) {
      // Server rejected the order (out of stock, product removed, bad
      // qty, etc). Show the real reason — don't fake a success, since
      // that would clear the cart for an order that was never placed.
      setCheckoutError(e.message || "Checkout failed. Please try again.");
    } finally {
      setCheckingOut(false);
    }
  };

  const handleClose = () => {
    onClose();
    window.setTimeout(() => setConfirmed(null), 300);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            key="cart-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className={`fixed right-0 top-0 bottom-0 z-[95] w-full sm:w-[400px] flex flex-col border-l ${
              dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"
            }`}
          >
            <div className={`flex items-center justify-between px-4 py-3.5 border-b ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
              <h2 className={`font-display text-sm font-semibold flex items-center gap-2 ${dark ? "text-white" : "text-neutral-900"}`}>
                <ShoppingBag size={16} /> {confirmed ? "Order confirmed" : `Cart (${count})`}
              </h2>
              <button onClick={handleClose} className={`p-1.5 rounded-lg ${dark ? "hover:bg-neutral-900 text-neutral-400" : "hover:bg-neutral-100 text-neutral-500"}`} aria-label="Close cart">
                <X size={16} />
              </button>
            </div>

            {confirmed ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18 }}>
                  <CheckCircle2 size={44} style={{ color: accent }} />
                </motion.div>
                <h3 className={`font-display text-lg font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>Order {confirmed} placed</h3>
                <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
                  This is a demo checkout — no payment was charged and nothing ships. Wire this button to a real
                  payment provider when this becomes a live store.
                </p>
                <button
                  onClick={handleClose}
                  className="mt-2 text-xs font-semibold px-4 py-2 rounded-lg transition-transform hover:scale-105 active:scale-95"
                  style={{ background: accent, color: contrastText(accent) }}
                >
                  Continue shopping
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 px-6 text-center">
                <ShoppingBag size={32} className={dark ? "text-neutral-700" : "text-neutral-300"} />
                <p className={`text-sm ${dark ? "text-neutral-500" : "text-neutral-500"}`}>Your cart is empty.</p>
                <p className={`text-xs ${dark ? "text-neutral-600" : "text-neutral-400"}`}>Add a part from the storefront or PC Builder.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
                  {items.map((i) => {
                    const c = catById(i.category);
                    return (
                      <div key={i.id} className={`flex items-center gap-3 rounded-xl border p-3 ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
                        {i.image ? (
                          <img src={i.image} alt={i.name} className="w-12 h-12 rounded-lg object-cover shrink-0 border border-white/10" />
                        ) : (
                          <span className="w-1.5 h-10 rounded-full shrink-0" style={{ background: c.tag }} />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className={`text-sm font-medium truncate ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{i.name}</div>
                          <div className={`text-xs font-mono ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{fmtPrice(i.price)} each</div>
                          <div className={`flex items-center rounded-lg border mt-1.5 w-fit ${dark ? "border-neutral-700" : "border-neutral-200"}`}>
                            <button onClick={() => setQty(i.id, i.qty - 1)} className={`p-1.5 ${dark ? "text-neutral-200" : "text-neutral-700"}`} aria-label={`Decrease ${i.name} quantity`}>
                              <Minus size={12} />
                            </button>
                            <span className={`w-6 text-center text-xs font-mono ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{i.qty}</span>
                            <button onClick={() => setQty(i.id, i.qty + 1)} className={`p-1.5 ${dark ? "text-neutral-200" : "text-neutral-700"}`} aria-label={`Increase ${i.name} quantity`}>
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className={`text-sm font-mono font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(i.price * i.qty)}</span>
                          <button onClick={() => removeItem(i.id)} className="text-rose-500 hover:text-rose-600" aria-label={`Remove ${i.name}`}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className={`p-4 border-t ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
                  <div className="flex items-baseline justify-between mb-3">
                    <span className={`text-xs uppercase tracking-wide ${dark ? "text-neutral-500" : "text-neutral-500"}`}>Subtotal</span>
                    <span className={`text-xl font-bold font-mono ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(subtotal)}</span>
                  </div>
                  <button
                    onClick={checkout}
                    disabled={checkingOut}
                    className="w-full text-sm font-semibold py-2.5 rounded-lg transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60"
                    style={{ background: accent, color: contrastText(accent) }}
                  >
                    {checkingOut ? "Placing order…" : isLoggedIn ? "Checkout (demo)" : "Sign in to checkout"}
                  </button>
                  {checkoutError && (
                    <p className="text-[11px] text-center mt-2 text-rose-500">{checkoutError}</p>
                  )}
                  {!isLoggedIn && (
                    <p className={`text-[11px] text-center mt-2 ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
                      Your cart is saved — sign in to place your order.
                    </p>
                  )}
                  <p className={`text-[11px] mt-2 text-center ${dark ? "text-neutral-600" : "text-neutral-400"}`}>
                    Simulated checkout for this demo — no real payment is processed.
                  </p>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

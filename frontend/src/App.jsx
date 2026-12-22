import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "./hooks/useTheme";
import { useInventory } from "./hooks/useInventory";
import { ToastProvider } from "./hooks/useToast";
import { CartProvider } from "./hooks/useCart";
import { WishlistProvider, useWishlist } from "./hooks/useWishlist";
import { MyRigProvider } from "./hooks/useMyRig";
import { CustomerProvider, useCustomer } from "./hooks/useCustomer";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import MyRigDrawer from "./components/MyRigDrawer";
import AccountModal from "./components/AccountModal";
import AccountPanel from "./components/AccountPanel";
import ChatWidget from "./components/ChatWidget";
import Storefront from "./storefront/Storefront";
import Configurator from "./storefront/Configurator";

/* ---------------------------------------------------------------
   BENCHMARK. — customer-facing storefront app.
   This bundle has ZERO import path to the admin console (see
   admin-main.jsx / AdminApp.jsx) — customers never download admin
   code, and the console is only reachable at its own /admin/ URL.
   Inventory persists to simulate a shared backend; cart/wishlist/
   theme persist per-viewer. See README for what a real backend adds.
------------------------------------------------------------------*/

function StoreShell({ mode, setMode, accent, setAccent, dark }) {
  const { products, loaded, refresh } = useInventory();
  const [view, setView] = useState("store");
  const [activeCat, setActiveCat] = useState("all");
  const [cartOpen, setCartOpen] = useState(false);
  const [rigOpen, setRigOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountPanelOpen, setAccountPanelOpen] = useState(false);
  const { isLoggedIn } = useCustomer();

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${dark ? "bg-neutral-950" : "bg-white"}`}>
      <Header
        view={view}
        setView={setView}
        mode={mode}
        setMode={setMode}
        accent={accent}
        setAccent={setAccent}
        dark={dark}
        onRefresh={refresh}
        onOpenCart={() => setCartOpen(true)}
        onOpenRig={() => setRigOpen(true)}
        onOpenAccount={() => (isLoggedIn ? setAccountPanelOpen(true) : setAccountModalOpen(true))}
      />

      {!loaded ? (
        <div className={`py-24 text-center text-sm ${dark ? "text-neutral-500" : "text-neutral-400"}`}>Loading catalog…</div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {view === "store" && (
              <Storefront
                products={products}
                dark={dark}
                accent={accent}
                activeCat={activeCat}
                setActiveCat={setActiveCat}
                onBuild={() => setView("configurator")}
              />
            )}
            {view === "configurator" && <Configurator products={products} dark={dark} accent={accent} />}
          </motion.div>
        </AnimatePresence>
      )}

      <Footer dark={dark} accent={accent} setActiveCat={setActiveCat} setView={setView} />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        dark={dark}
        accent={accent}
        onRequireLogin={() => {
          setCartOpen(false);
          setAccountModalOpen(true);
        }}
      />
      <MyRigDrawer open={rigOpen} onClose={() => setRigOpen(false)} dark={dark} accent={accent} />
      <AccountModal open={accountModalOpen} onClose={() => setAccountModalOpen(false)} dark={dark} accent={accent} />
      <AccountPanel open={accountPanelOpen} onClose={() => setAccountPanelOpen(false)} dark={dark} accent={accent} />
      <ChatWidget dark={dark} accent={accent} />
    </div>
  );
}

export default function App() {
  const { mode, setMode, accent, setAccent, dark } = useTheme();

  return (
    <ToastProvider accent={accent} dark={dark}>
      <CartProvider>
        <WishlistProvider>
          <MyRigProvider>
            <CustomerProviderBridge mode={mode} setMode={setMode} accent={accent} setAccent={setAccent} dark={dark} />
          </MyRigProvider>
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
  );
}

/* Small bridge so CustomerProvider can call useWishlist()'s reload
   function (it needs to run as a child of WishlistProvider) while
   still wrapping StoreShell, which itself calls useCustomer(). */
function CustomerProviderBridge(props) {
  const { reloadFromServer } = useWishlist();
  return (
    <CustomerProvider onWishlistShouldReload={reloadFromServer}>
      <StoreShell {...props} />
    </CustomerProvider>
  );
}

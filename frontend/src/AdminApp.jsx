import { useTheme } from "./hooks/useTheme";
import { useInventory } from "./hooks/useInventory";
import { ToastProvider } from "./hooks/useToast";
import AdminHeader from "./components/AdminHeader";
import Dashboard from "./dashboard/Dashboard";

/* ---------------------------------------------------------------
   BENCHMARK. — owner console app.
   Built and served as its own bundle (see admin/index.html +
   vite.config.js). Not linked from the storefront and not
   downloaded by customers visiting "/". Shares the same
   localStorage-based inventory as the storefront app since both
   run on the same origin — swap useInventory for a real API call
   to sync across separate domains/devices.
------------------------------------------------------------------*/

function AdminShell({ mode, setMode, dark, accent }) {
  const { products, setProducts, loaded, error, refresh, createProduct, updateProduct, deleteProduct, bulkDelete } = useInventory();

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${dark ? "bg-neutral-950" : "bg-white"}`}>
      <AdminHeader mode={mode} setMode={setMode} dark={dark} accent={accent} onRefresh={refresh} />
      {!loaded ? (
        <div className={`py-24 text-center text-sm ${dark ? "text-neutral-500" : "text-neutral-400"}`}>Loading inventory…</div>
      ) : error ? (
        <div className={`py-24 text-center text-sm px-6 ${dark ? "text-rose-400" : "text-rose-500"}`}>{error}</div>
      ) : (
        <Dashboard
          products={products}
          setProducts={setProducts}
          createProduct={createProduct}
          updateProduct={updateProduct}
          deleteProduct={deleteProduct}
          bulkDelete={bulkDelete}
          dark={dark}
          accent={accent}
        />
      )}
    </div>
  );
}

export default function AdminApp() {
  const { mode, setMode, accent, dark } = useTheme();

  return (
    <ToastProvider accent={accent} dark={dark}>
      <AdminShell mode={mode} setMode={setMode} dark={dark} accent={accent} />
    </ToastProvider>
  );
}

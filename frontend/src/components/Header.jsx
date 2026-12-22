import { motion } from "framer-motion";
import { Wrench, Sun, Moon, RefreshCw, ShoppingCart, Gauge, User, Home } from "lucide-react";
import { contrastText } from "../lib/style";
import { useMyRig } from "../hooks/useMyRig";
import { useCustomer } from "../hooks/useCustomer";
import FanAccentPicker from "./FanAccentPicker";
import { useCart } from "../hooks/useCart";

const NAV = [
  { key: "store", label: "Storefront", icon: Home },
  { key: "configurator", label: "PC Builder", icon: Wrench },
];

export default function Header({ view, setView, mode, setMode, accent, setAccent, dark, onRefresh, onOpenCart, onOpenRig, onOpenAccount }) {
  const { hasAny: rigHasAny } = useMyRig();
  const { count: cartCount } = useCart();
  const { isLoggedIn } = useCustomer();

  return (
    <header
      className={`sticky top-0 z-30 flex items-center gap-2 md:gap-3 px-4 md:px-8 py-3 border-b transition-colors duration-300 backdrop-blur-xl ${
        dark ? "bg-neutral-950/70 border-neutral-800" : "bg-white/70 border-neutral-200"
      }`}
    >
      <div className="flex items-center gap-2 shrink-0">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center font-mono font-bold text-sm transition-colors duration-300"
          style={{ background: accent, color: contrastText(accent) }}
        >
          B
        </div>
        <span className={`font-display font-bold tracking-tight text-sm hidden sm:inline ${dark ? "text-white" : "text-neutral-900"}`}>
          BENCHMARK<span style={{ color: accent }}>.</span>
        </span>
      </div>

      <nav className={`ml-1 md:ml-2 flex items-center gap-0.5 rounded-lg border p-0.5 transition-colors duration-300 ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
        {NAV.map((n) => {
          const active = view === n.key;
          return (
            <button
              key={n.key}
              onClick={() => setView(n.key)}
              className="relative text-xs font-medium px-2.5 md:px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors duration-200"
              style={{ color: active ? contrastText(accent) : dark ? "#a3a3a3" : "#737373" }}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-md"
                  style={{ background: accent }}
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative flex items-center gap-1">
                {n.icon && <n.icon size={11} />}
                <span className="hidden sm:inline">{n.label}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-1.5 md:gap-3">
        <button
          onClick={onRefresh}
          title="Refresh stock"
          className={`p-1.5 rounded-lg transition-all duration-300 hover:rotate-180 ${dark ? "hover:bg-neutral-900 text-neutral-500" : "hover:bg-neutral-100 text-neutral-400"}`}
        >
          <RefreshCw size={14} />
        </button>



        <button
          onClick={onOpenAccount}
          title={isLoggedIn ? "My account" : "Sign in"}
          className={`relative p-1.5 rounded-lg transition-colors ${dark ? "hover:bg-neutral-900 text-neutral-400" : "hover:bg-neutral-100 text-neutral-500"}`}
        >
          <User size={16} />
          {isLoggedIn && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ background: accent }} />}
        </button>

        <button
          onClick={onOpenRig}
          title="My Rig — what you currently own"
          className={`relative p-1.5 rounded-lg transition-colors ${dark ? "hover:bg-neutral-900 text-neutral-400" : "hover:bg-neutral-100 text-neutral-500"}`}
        >
          <Gauge size={16} />
          {rigHasAny && (
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
          )}
        </button>

        <button
          onClick={onOpenCart}
          title="Cart"
          className={`relative p-1.5 rounded-lg transition-colors ${dark ? "hover:bg-neutral-900 text-neutral-400" : "hover:bg-neutral-100 text-neutral-500"}`}
        >
          <ShoppingCart size={16} />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center" style={{ background: accent, color: contrastText(accent) }}>
              {cartCount}
            </span>
          )}
        </button>

        <div className={`flex items-center rounded-lg border p-0.5 transition-colors duration-300 ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
          <button
            onClick={() => setMode("white")}
            className="p-1.5 rounded-md transition-all duration-200"
            style={mode === "white" ? { background: accent, color: contrastText(accent) } : { color: dark ? "#737373" : "#a3a3a3" }}
            title="White theme"
          >
            <Sun size={13} />
          </button>
          <button
            onClick={() => setMode("dark")}
            className="p-1.5 rounded-md transition-all duration-200"
            style={mode === "dark" ? { background: accent, color: contrastText(accent) } : { color: dark ? "#a3a3a3" : "#737373" }}
            title="Dark monochrome theme"
          >
            <Moon size={13} />
          </button>
        </div>

        <FanAccentPicker accent={accent} setAccent={setAccent} dark={dark} />
      </div>
    </header>
  );
}

import { Sun, Moon, RefreshCw, ArrowLeft } from "lucide-react";
import { contrastText } from "../lib/style";

export default function AdminHeader({ mode, setMode, dark, accent, onRefresh }) {
  return (
    <header
      className={`sticky top-0 z-30 flex items-center gap-3 px-4 md:px-8 py-3 border-b backdrop-blur-xl transition-colors duration-300 ${
        dark ? "bg-neutral-950/80 border-neutral-800" : "bg-white/80 border-neutral-200"
      }`}
    >
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-md flex items-center justify-center font-mono font-bold text-sm" style={{ background: accent, color: contrastText(accent) }}>
          B
        </div>
        <span className={`font-display font-bold tracking-tight text-sm ${dark ? "text-white" : "text-neutral-900"}`}>
          BENCHMARK<span style={{ color: accent }}>.</span>{" "}
          <span className={`font-normal ${dark ? "text-neutral-500" : "text-neutral-400"}`}>Console</span>
        </span>
      </div>

      <a
        href="/"
        className={`ml-2 text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors ${
          dark ? "border-neutral-800 text-neutral-400 hover:bg-neutral-900" : "border-neutral-200 text-neutral-500 hover:bg-neutral-50"
        }`}
      >
        <ArrowLeft size={12} /> View store
      </a>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          onClick={onRefresh}
          title="Refresh from server"
          className={`p-1.5 rounded-lg transition-all duration-300 hover:rotate-180 ${dark ? "hover:bg-neutral-900 text-neutral-500" : "hover:bg-neutral-100 text-neutral-400"}`}
        >
          <RefreshCw size={14} />
        </button>
        <div className={`flex items-center rounded-lg border p-0.5 ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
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
            title="Dark theme"
          >
            <Moon size={13} />
          </button>
        </div>
      </div>
    </header>
  );
}

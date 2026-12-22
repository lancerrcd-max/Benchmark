import { ArrowUp } from "lucide-react";
import { NAV_LINKS } from "../data/catalog";
import { contrastText } from "../lib/style";

export default function Footer({ dark, accent, setActiveCat, setView }) {
  const goCategory = (id) => {
    setView("store");
    setActiveCat(id);
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50);
  };

  return (
    <footer className={`border-t ${dark ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-white"}`}>
      <div className="px-5 md:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold text-xs" style={{ background: accent, color: contrastText(accent) }}>
              B
            </div>
            <span className={`font-display font-bold tracking-tight text-sm ${dark ? "text-white" : "text-neutral-900"}`}>
              BENCHMARK<span style={{ color: accent }}>.</span>
            </span>
          </div>
          <p className={`text-xs leading-relaxed ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
            PC hardware, tracked against what you already own. Demo storefront for client presentation purposes.
          </p>
        </div>

        <div>
          <h4 className={`text-[11px] uppercase tracking-widest font-semibold mb-3 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>Shop</h4>
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.shop.map((c) => (
              <li key={c.id}>
                <button onClick={() => goCategory(c.id)} className={`text-xs transition-colors ${dark ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-neutral-900"}`}>
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={`text-[11px] uppercase tracking-widest font-semibold mb-3 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>Company</h4>
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.company.map((label) => (
              <li key={label}>
                <a href="#" onClick={(e) => e.preventDefault()} className={`text-xs transition-colors ${dark ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-neutral-900"}`}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={`text-[11px] uppercase tracking-widest font-semibold mb-3 ${dark ? "text-neutral-400" : "text-neutral-500"}`}>Support</h4>
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.support.map((label) => (
              <li key={label}>
                <a href="#" onClick={(e) => e.preventDefault()} className={`text-xs transition-colors ${dark ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-neutral-900"}`}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`px-5 md:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-3 border-t ${dark ? "border-neutral-900" : "border-neutral-100"}`}>
        <p className={`text-[11px] text-center md:text-left ${dark ? "text-neutral-600" : "text-neutral-400"}`}>
          © {new Date().getFullYear()} BENCHMARK. Demo storefront — product names, specs, and prices are fictional.
        </p>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={`flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg border transition-colors ${
            dark ? "border-neutral-800 text-neutral-400 hover:bg-neutral-900" : "border-neutral-200 text-neutral-500 hover:bg-neutral-50"
          }`}
        >
          <ArrowUp size={12} /> Back to top
        </button>
      </div>
    </footer>
  );
}

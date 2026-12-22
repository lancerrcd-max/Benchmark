import { useState } from "react";
import { Search, Check, ExternalLink, X, Star } from "lucide-react";
import { api } from "../lib/api";
import { contrastText } from "../lib/style";

/* ---------------------------------------------------------------
   BENCHMARK. — image picker.
   Lets the admin pick up to 5 images per product. The first image
   in the list is the "primary" one shown on cards; admins can
   reorder by tapping a picked thumbnail's star to make it primary,
   or remove one with the x. value/onChange now work with an array.
------------------------------------------------------------------*/
const MAX_IMAGES = 5;

export default function ImagePicker({ value, onChange, dark, accent }) {
  const images = value || [];
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("product");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState("");

  const inputCls = `text-sm px-3 py-2 rounded-lg border outline-none transition-colors duration-200 focus:ring-2 ${
    dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-white/70 border-neutral-200"
  }`;

  const runSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.searchImages(query.trim(), mode);
      setResults(data.results || []);
      setSource(data.source || "");
      setOpen(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addImage = (url) => {
    if (images.includes(url)) return;
    if (images.length >= MAX_IMAGES) {
      setError(`Max ${MAX_IMAGES} images per product — remove one first.`);
      return;
    }
    onChange([...images, url]);
    setError("");
  };

  const removeImage = (url) => onChange(images.filter((u) => u !== url));
  const makePrimary = (url) => onChange([url, ...images.filter((u) => u !== url)]);

  return (
    <div className="md:col-span-2 flex flex-col gap-2">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((url, i) => (
            <div key={url} className="relative w-14 h-14 rounded-lg overflow-hidden border border-white/10 group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              {i === 0 && (
                <div className="absolute bottom-0 inset-x-0 text-[9px] text-center bg-black/60 text-white py-0.5">Primary</div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {i !== 0 && (
                  <button type="button" onClick={() => makePrimary(url)} title="Make primary" className="p-1 rounded bg-white/20 hover:bg-white/30">
                    <Star size={11} className="text-white" />
                  </button>
                )}
                <button type="button" onClick={() => removeImage(url)} title="Remove" className="p-1 rounded bg-white/20 hover:bg-white/30">
                  <X size={11} className="text-white" />
                </button>
              </div>
            </div>
          ))}
          <span className={`text-[11px] self-center ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
            {images.length}/{MAX_IMAGES}
          </span>
        </div>
      )}

      <div className="flex gap-2 text-xs">
        <button
          type="button"
          onClick={() => setMode("product")}
          className={`px-2.5 py-1 rounded-lg border transition-colors ${
            mode === "product" ? "" : dark ? "border-neutral-700 text-neutral-400" : "border-neutral-200 text-neutral-500"
          }`}
          style={mode === "product" ? { background: accent, borderColor: accent, color: contrastText(accent) } : {}}
        >
          Real product photo
        </button>
        <button
          type="button"
          onClick={() => setMode("stock")}
          className={`px-2.5 py-1 rounded-lg border transition-colors ${
            mode === "stock" ? "" : dark ? "border-neutral-700 text-neutral-400" : "border-neutral-200 text-neutral-500"
          }`}
          style={mode === "stock" ? { background: accent, borderColor: accent, color: contrastText(accent) } : {}}
        >
          Generic/lifestyle photo
        </button>
      </div>

      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && runSearch(e)}
          placeholder={mode === "product" ? "Full product name, e.g. MSI RTX 4070 Super Gaming X" : "e.g. gaming desk setup"}
          className={`${inputCls} flex-1`}
        />
        <button
          onClick={runSearch}
          disabled={loading}
          type="button"
          className="text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 disabled:opacity-60"
          style={{ background: accent, color: contrastText(accent) }}
        >
          <Search size={13} /> {loading ? "Searching…" : "Search"}
        </button>
      </div>

      {error && <span className="text-xs text-rose-500">{error}</span>}

      {open && results.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {results.map((r) => {
            const picked = images.includes(r.regular);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => (picked ? removeImage(r.regular) : addImage(r.regular))}
                className={`relative rounded-lg overflow-hidden border-2 transition-all ${picked ? "border-current" : "border-transparent"}`}
                style={picked ? { borderColor: accent } : {}}
                title={picked ? "Remove from selection" : `Add — from ${r.credit}`}
              >
                <img src={r.thumb} alt={r.credit} className="w-full h-16 object-cover" onError={(e) => (e.target.style.opacity = 0.2)} />
                {picked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <Check size={16} className="text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {open && results.length === 0 && !loading && (
        <span className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
          No results — try the generic/lifestyle tab, or a shorter search term.
        </span>
      )}

      <p className={`text-[11px] flex items-center gap-1 ${dark ? "text-neutral-600" : "text-neutral-400"}`}>
        {source === "serpapi" ? (
          <>Manufacturer photos via image search <ExternalLink size={10} /> — hotlinked directly, up to {MAX_IMAGES} per product.</>
        ) : (
          <>Photos via Unsplash <ExternalLink size={10} /> — free for commercial use.</>
        )}
      </p>
    </div>
  );
}

import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Pencil, Trash2, Search, Download, Check } from "lucide-react";
import { catById, fmtPrice } from "../data/catalog";
import { contrastText } from "../lib/style";
import ProductForm from "./ProductForm";

function Checkbox({ checked, dark, accent }) {
  return (
    <span
      className="w-4 h-4 rounded border flex items-center justify-center transition-colors duration-150"
      style={checked ? { background: accent, borderColor: accent } : { borderColor: dark ? "#525252" : "#d4d4d4" }}
    >
      {checked && <Check size={11} strokeWidth={3} style={{ color: contrastText(accent) }} />}
    </span>
  );
}

function exportCSV(products) {
  const headers = ["SKU", "Name", "Category", "Price", "PrevPrice", "Stock", "New", "Specs"];
  const rows = products.map((p) => [p.sku, p.name, catById(p.category).label, p.price, p.prevPrice, p.stock ? "Yes" : "No", p.isNew ? "Yes" : "No", p.specs]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "benchmark-inventory.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ProductTable({ products, editingId, setEditingId, updateProduct, deleteProduct, bulkDelete, dark, accent }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);

  const visible = useMemo(() => {
    if (!query.trim()) return products;
    const q = query.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  }, [products, query]);

  const allSelected = visible.length > 0 && visible.every((p) => selected.includes(p.id));
  const toggleAll = () => setSelected(allSelected ? [] : visible.map((p) => p.id));
  const toggleOne = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const runBulkDelete = () => {
    bulkDelete(selected);
    setSelected([]);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${dark ? "border-neutral-700 bg-neutral-900" : "border-neutral-200 bg-white"}`}>
          <Search size={13} className={dark ? "text-neutral-500" : "text-neutral-400"} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search table"
            className={`bg-transparent outline-none text-xs w-40 ${dark ? "text-neutral-100 placeholder-neutral-600" : "text-neutral-800 placeholder-neutral-400"}`}
          />
        </div>
        {selected.length > 0 && (
          <button
            onClick={runBulkDelete}
            className="text-xs font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors"
          >
            <Trash2 size={13} /> Delete {selected.length} selected
          </button>
        )}
        <button
          onClick={() => exportCSV(products)}
          className={`ml-auto text-xs font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
            dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
          }`}
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      <div className={`rounded-xl border overflow-hidden ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
        <table className="w-full text-sm">
          <thead>
            <tr className={dark ? "bg-neutral-900 text-neutral-400" : "bg-neutral-50 text-neutral-500"}>
              <th className="px-3 py-2 w-8">
                <button onClick={toggleAll} aria-label="Select all rows">
                  <Checkbox checked={allSelected} dark={dark} accent={accent} />
                </button>
              </th>
              <th className="text-left font-medium px-3 py-2">Product</th>
              <th className="text-left font-medium px-3 py-2 hidden md:table-cell">Category</th>
              <th className="text-left font-medium px-3 py-2">Price</th>
              <th className="text-left font-medium px-3 py-2">Stock</th>
              <th className="text-left font-medium px-3 py-2">New</th>
              <th className="text-right font-medium px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className={`text-center py-10 text-sm ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
                  No products match that search.
                </td>
              </tr>
            ) : (
              <AnimatePresence initial={false}>
                {visible.map((p) =>
                  editingId === p.id ? (
                    <tr key={p.id} className={dark ? "border-t border-neutral-800" : "border-t border-neutral-200"}>
                      <td colSpan={7} className="p-3">
                        <ProductForm
                          initial={{ ...p, price: String(p.price) }}
                          onSave={(form) => {
                            updateProduct(p.id, { ...form, price: Number(form.price) });
                            setEditingId(null);
                          }}
                          onCancel={() => setEditingId(null)}
                          dark={dark}
                          accent={accent}
                        />
                      </td>
                    </tr>
                  ) : (
                    <tr
                      key={p.id}
                      className={`transition-colors duration-150 ${
                        dark ? "border-t border-neutral-800 hover:bg-neutral-900/60" : "border-t border-neutral-200 hover:bg-neutral-50"
                      }`}
                    >
                      <td className="px-3 py-2">
                        <button onClick={() => toggleOne(p.id)} aria-label={`Select ${p.name}`}>
                          <Checkbox checked={selected.includes(p.id)} dark={dark} accent={accent} />
                        </button>
                      </td>
                      <td className="px-3 py-2">
                        <div className={`font-medium ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{p.name}</div>
                        <div className={`text-xs font-mono ${dark ? "text-neutral-500" : "text-neutral-400"}`}>{p.sku}</div>
                      </td>
                      <td className="px-3 py-2 hidden md:table-cell" style={{ color: catById(p.category).tag }}>
                        {catById(p.category).label}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {fmtPrice(p.price)}
                        {p.price !== p.prevPrice && (
                          <span className={`ml-1 text-xs ${p.price < p.prevPrice ? "text-emerald-500" : "text-rose-500"}`}>
                            ({p.price < p.prevPrice ? "↓" : "↑"} was {fmtPrice(p.prevPrice)})
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => updateProduct(p.id, { stock: !p.stock })}
                          className={`text-xs px-2 py-1 rounded-full font-medium transition-transform duration-150 hover:scale-105 active:scale-95 ${
                            p.stock ? "bg-emerald-500/15 text-emerald-500" : "bg-rose-500/15 text-rose-500"
                          }`}
                        >
                          {p.stock ? "In stock" : "Out of stock"}
                        </button>
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => updateProduct(p.id, { isNew: !p.isNew })}
                          className={`text-xs px-2 py-1 rounded-full font-medium transition-transform duration-150 hover:scale-105 active:scale-95 ${
                            p.isNew ? "" : dark ? "bg-neutral-800 text-neutral-500" : "bg-neutral-100 text-neutral-400"
                          }`}
                          style={p.isNew ? { background: accent, color: contrastText(accent) } : {}}
                        >
                          {p.isNew ? "New" : "—"}
                        </button>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => setEditingId(p.id)}
                            className={`p-1.5 rounded-lg transition-all duration-150 hover:scale-110 ${
                              dark ? "hover:bg-neutral-800 text-neutral-400" : "hover:bg-neutral-100 text-neutral-500"
                            }`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => deleteProduct(p.id)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-500 transition-all duration-150 hover:scale-110"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

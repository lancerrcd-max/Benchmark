import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, PieChart, Pie } from "recharts";
import { CATEGORIES } from "../data/catalog";

export default function AnalyticsPanel({ products, dark }) {
  const byCategory = CATEGORIES.map((c) => ({
    name: c.label.split(" ")[0],
    count: products.filter((p) => p.category === c.id).length,
    fill: c.tag,
  }));

  const inStock = products.filter((p) => p.stock).length;
  const outStock = products.length - inStock;
  const stockSplit = [
    { name: "In stock", value: inStock, fill: "#10B981" },
    { name: "Out of stock", value: outStock, fill: "#F43F5E" },
  ];

  const axisColor = dark ? "#737373" : "#a3a3a3";
  const gridColor = dark ? "#262626" : "#e5e5e5";
  const tooltipStyle = {
    background: dark ? "#0a0a0a" : "#fff",
    border: `1px solid ${dark ? "#262626" : "#e5e5e5"}`,
    borderRadius: 8,
    fontSize: 12,
    color: dark ? "#f5f5f5" : "#171717",
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className={`rounded-xl border p-4 ${dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"}`}>
        <h3 className={`text-sm font-semibold mb-3 ${dark ? "text-neutral-100" : "text-neutral-900"}`}>Stock by category</h3>
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <BarChart data={byCategory} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: axisColor }} axisLine={{ stroke: gridColor }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: axisColor }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {byCategory.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={`rounded-xl border p-4 ${dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"}`}>
        <h3 className={`text-sm font-semibold mb-3 ${dark ? "text-neutral-100" : "text-neutral-900"}`}>Stock availability</h3>
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={stockSplit} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {stockSplit.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-center gap-4 mt-1">
          {stockSplit.map((s) => (
            <div key={s.name} className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full" style={{ background: s.fill }} />
              <span className={dark ? "text-neutral-400" : "text-neutral-600"}>
                {s.name} ({s.value})
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

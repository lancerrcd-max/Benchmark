import { useEffect, useState } from "react";
import { Gamepad2 } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { api } from "../lib/api";
import { useMyRig } from "../hooks/useMyRig";
import { contrastText } from "../lib/style";

/* ---------------------------------------------------------------
   BENCHMARK. — FPS comparison panel.
   Only renders for GPU products with a saved "My Rig" GPU. Shows a
   grouped vertical bar chart — games along the X-axis, two bars per
   game (owned vs candidate) — for the selected resolution. Real
   sourced FPS numbers only; games with no published data for either
   GPU at this resolution are simply left out of the chart.
------------------------------------------------------------------*/
const RESOLUTIONS = [
  { key: "1080p", label: "1080p" },
  { key: "1440p", label: "1440p" },
  { key: "4k", label: "4K" },
];

export default function FpsComparePanel({ product, dark, accent }) {
  const { rig } = useMyRig();
  const owned = rig.gpu;

  const [games, setGames] = useState([]);
  const [resolution, setResolution] = useState("1080p");
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (product.category !== "gpu" || !owned) return;
    api
      .getFpsGames()
      .then((data) => setGames(data.games || []))
      .catch(() => setGames([]));
  }, [product.category, owned]);

  useEffect(() => {
    if (!owned || games.length === 0 || product.category !== "gpu") return;
    let cancelled = false;
    setLoading(true);
    Promise.all(
      games.map((g) =>
        api
          .compareFps(owned, product.id, g.slug, resolution)
          .then((data) => [g.slug, data])
          .catch(() => [g.slug, null])
      )
    ).then((pairs) => {
      if (cancelled) return;
      const next = {};
      for (const [slug, data] of pairs) next[slug] = data;
      setResults(next);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [owned, games, resolution, product.id, product.category]);

  if (product.category !== "gpu" || !owned) return null;

  const chartData = games
    .map((g) => {
      const r = results[g.slug];
      if (!r || !r.available) return null;
      // Shorten long game names so X-axis labels don't collide
      const shortName = g.name.length > 14 ? g.name.split(":")[0].trim() : g.name;
      return {
        name: shortName,
        fullName: g.name,
        owned: r.owned.fps,
        candidate: r.candidate.fps,
        ownedLabel: r.owned.matched,
        ownedLow1pct: r.owned.low1pctFps ?? null,
        candidateLow1pct: r.candidate.low1pctFps ?? null,
      };
    })
    .filter(Boolean);

  const axisColor = dark ? "#737373" : "#a3a3a3";
  const gridColor = dark ? "#262626" : "#e5e5e5";
  const ownedColor = dark ? "#525252" : "#d4d4d4";
  const tooltipStyle = {
    background: dark ? "#0a0a0a" : "#fff",
    border: `1px solid ${dark ? "#262626" : "#e5e5e5"}`,
    borderRadius: 8,
    fontSize: 12,
    color: dark ? "#f5f5f5" : "#171717",
  };

  return (
    <div className={`mt-3 p-3 rounded-lg border ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
      <div className="flex items-center justify-between mb-2">
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${dark ? "text-neutral-200" : "text-neutral-800"}`}>
          <Gamepad2 size={13} /> FPS comparison
        </div>
        <div className="flex gap-1">
          {RESOLUTIONS.map((r) => {
            const active = resolution === r.key;
            return (
              <button
                key={r.key}
                onClick={() => setResolution(r.key)}
                className={`text-[11px] px-2 py-1 rounded-md border transition-colors ${
                  active ? "" : dark ? "border-neutral-700 text-neutral-400" : "border-neutral-200 text-neutral-500"
                }`}
                style={active ? { background: accent, borderColor: accent, color: contrastText(accent) } : {}}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-400"}`}>Loading…</p>}

      {!loading && chartData.length === 0 && (
        <p className={`text-xs ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
          No games in our benchmark set have published data for both your GPU and this card at {resolution}. Try a
          different resolution — coverage varies game by game.
        </p>
      )}

      {!loading && chartData.length > 0 && (
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: axisColor }} axisLine={{ stroke: gridColor }} tickLine={false} interval={0} />
              <YAxis tick={{ fontSize: 10, fill: axisColor }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}
                formatter={(value, key, { payload }) => {
                  const isOwned = key === "owned";
                  const low1pct = isOwned ? payload.ownedLow1pct : payload.candidateLow1pct;
                  const label = isOwned ? payload.ownedLabel : "This card";
                  const text = low1pct != null ? `${value} FPS (1% low: ${low1pct})` : `${value} FPS`;
                  return [text, label];
                }}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName}
              />
              <Legend
                wrapperStyle={{ fontSize: 11, color: axisColor }}
                formatter={(value) => (value === "owned" ? "Your GPU" : "This card")}
              />
              <Bar dataKey="owned" fill={ownedColor} radius={[3, 3, 0, 0]} />
              <Bar dataKey="candidate" fill={accent} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className={`text-[10px] mt-2 ${dark ? "text-neutral-600" : "text-neutral-400"}`}>
        Sourced from published reviewer benchmarks, not live-tested. Games with no published data for either GPU at
        this resolution are omitted from the chart.
      </p>
    </div>
  );
}

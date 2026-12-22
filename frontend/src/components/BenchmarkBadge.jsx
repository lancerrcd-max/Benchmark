import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus, Gauge } from "lucide-react";
import { api } from "../lib/api";
import { useMyRig } from "../hooks/useMyRig";

/* ---------------------------------------------------------------
   BENCHMARK. — comparison badge.
   The actual delivery of the site's slogan: shows how a product
   compares to what the user has recorded in "My Rig" for that
   category. Renders nothing if the category isn't gpu/cpu, or if
   the user hasn't recorded that category yet.
------------------------------------------------------------------*/
const VERDICT_STYLE = {
  upgrade: { icon: TrendingUp, color: "#00E5A0", label: "Upgrade" },
  downgrade: { icon: TrendingDown, color: "#FF5470", label: "Downgrade" },
  sidegrade: { icon: Minus, color: "#F7B733", label: "Similar" },
};

export default function BenchmarkBadge({ product, dark, compact = false }) {
  const { rig } = useMyRig();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const owned = rig[product.category];

  useEffect(() => {
    if (!owned || (product.category !== "gpu" && product.category !== "cpu")) {
      setResult(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    api
      .compareBenchmark(owned, product.id, product.category)
      .then((data) => {
        if (!cancelled) setResult(data);
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [owned, product.id, product.category]);

  if (!owned || (product.category !== "gpu" && product.category !== "cpu")) return null;
  if (loading) {
    return (
      <div className={`text-[11px] flex items-center gap-1 ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
        <Gauge size={11} className="animate-pulse" /> Benchmarking…
      </div>
    );
  }
  if (!result || !result.available) return null;

  const style = VERDICT_STYLE[result.verdict] || VERDICT_STYLE.sidegrade;
  const Icon = style.icon;
  const pct = Math.abs(result.delta_pct);
  const direction = result.delta_pct >= 0 ? "faster" : "slower";

  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
        style={{ background: `${style.color}22`, color: style.color }}
      >
        <Icon size={10} /> {pct}% {direction}
      </span>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${dark ? "border-neutral-800" : "border-neutral-200"}`}
      style={{ background: `${style.color}12` }}
    >
      <Icon size={14} style={{ color: style.color }} />
      <span className={dark ? "text-neutral-200" : "text-neutral-800"}>
        <strong style={{ color: style.color }}>
          {pct}% {direction}
        </strong>{" "}
        than your {result.owned.matched || result.owned.name}
        {result.verdict === "upgrade" && " — worth upgrading"}
        {result.verdict === "downgrade" && " — not worth it"}
        {result.verdict === "sidegrade" && " — barely a difference"}
      </span>
    </div>
  );
}

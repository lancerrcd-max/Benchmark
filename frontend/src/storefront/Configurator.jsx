import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, ShoppingCart, RotateCcw, Sparkles, Loader2 } from "lucide-react";
import { BUILD_STEPS, catById, fmtPrice } from "../data/catalog";
import { contrastText } from "../lib/style";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import { api } from "../lib/api";

export default function Configurator({ products, dark, accent }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [picks, setPicks] = useState({});
  const { addBuild } = useCart();
  const { toast } = useToast();

  // AI build recommender — describe a use case/budget, get real in-stock
  // products picked for you. Server-side (routes/ai.py) re-verifies every
  // id against the DB, so this can only ever pre-fill picks with products
  // that genuinely exist and are in stock right now.
  const [aiOpen, setAiOpen] = useState(false);
  const [aiUseCase, setAiUseCase] = useState("");
  const [aiBudget, setAiBudget] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReasoning, setAiReasoning] = useState(null);

  const runAiRecommend = async () => {
    if (!aiUseCase.trim()) {
      toast("Tell the AI what you're building for first", "error");
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.recommendBuild(aiUseCase.trim(), aiBudget ? Number(aiBudget) : undefined);
      if (!res.picks?.length) {
        toast("AI couldn't find a fit — try loosening the budget or use case", "error");
        return;
      }
      const newPicks = {};
      for (const p of res.picks) newPicks[p.category] = p.id;
      setPicks(newPicks);
      setAiReasoning(res.reasoning);
      setAiOpen(false);
      goTo(BUILD_STEPS.length); // jump to review
      toast(`AI picked ${res.picks.length} part${res.picks.length > 1 ? "s" : ""} for you`);
    } catch (e) {
      toast(e.message?.includes("configured") ? "AI features aren't set up on this server yet" : "AI recommendation failed — try again", "error");
    } finally {
      setAiLoading(false);
    }
  };

  const isReview = step === BUILD_STEPS.length;
  const catId = BUILD_STEPS[step];
  const cat = catById(catId);
  const StepIcon = cat.icon;
  const options = useMemo(() => products.filter((p) => p.category === catId), [products, catId]);

  const pickedProducts = useMemo(
    () => Object.values(picks).filter(Boolean).map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [picks, products]
  );
  const total = pickedProducts.reduce((sum, p) => sum + p.price, 0);

  // PC Builder compatibility: CPU socket must match motherboard socket,
  // and RAM type must match motherboard RAM type. Only checked when
  // both sides actually have the field set (see models.py Product
  // docstring) — an unset field means "we don't know", not "mismatch".
  const pickedCpu = pickedProducts.find((p) => p.category === "cpu");
  const pickedMobo = pickedProducts.find((p) => p.category === "motherboard");
  const pickedRam = pickedProducts.find((p) => p.category === "ram");

  const socketMismatch = pickedCpu?.socket && pickedMobo?.socket && pickedCpu.socket !== pickedMobo.socket;
  const ramMismatch = pickedRam?.ramType && pickedMobo?.ramType && pickedRam.ramType !== pickedMobo.ramType;
  const hasIncompatibility = Boolean(socketMismatch || ramMismatch);

  // For the option list at each step: is this specific option incompatible
  // with a part already picked earlier in the sequence? (cpu -> motherboard
  // -> ram is the fixed order, so by the time you're picking a motherboard
  // the CPU choice — if any — is already locked in, and same for RAM vs
  // motherboard.)
  const incompatibilityReason = (p) => {
    if (p.category === "motherboard") {
      if (pickedCpu?.socket && p.socket && p.socket !== pickedCpu.socket) {
        return `Different socket than your ${pickedCpu.name} (${pickedCpu.socket})`;
      }
    }
    if (p.category === "ram") {
      if (pickedMobo?.ramType && p.ramType && p.ramType !== pickedMobo.ramType) {
        return `${pickedMobo.name} needs ${pickedMobo.ramType}, this is ${p.ramType}`;
      }
    }
    return null;
  };

  const goTo = (next) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const selectProduct = (p) => {
    setPicks((prev) => ({ ...prev, [catId]: prev[catId] === p.id ? undefined : p.id }));
  };

  const addFullBuild = () => {
    if (pickedProducts.length === 0) {
      toast("Pick at least one part before adding the build", "error");
      return;
    }
    if (hasIncompatibility) {
      toast(
        socketMismatch
          ? "CPU and motherboard sockets don't match — fix that before adding to cart"
          : "RAM type doesn't match your motherboard — fix that before adding to cart",
        "error"
      );
      return;
    }
    addBuild(pickedProducts);
    toast(`Added ${pickedProducts.length} part${pickedProducts.length > 1 ? "s" : ""} to cart`);
  };

  const startOver = () => {
    setPicks({});
    setAiReasoning(null);
    goTo(0);
  };

  const variants = {
    enter: (d) => ({ opacity: 0, x: d > 0 ? 24 : -24 }),
    center: { opacity: 1, x: 0 },
    exit: (d) => ({ opacity: 0, x: d > 0 ? -24 : 24 }),
  };

  return (
    <div className="px-5 md:px-8 py-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <p className="text-[11px] uppercase tracking-[0.25em] font-mono mb-2" style={{ color: accent }}>
          PC Builder · guided sequence
        </p>
        <h1 className={`font-display text-2xl md:text-3xl font-bold ${dark ? "text-white" : "text-neutral-900"}`}>
          Build a rig, one part at a time.
        </h1>
        <p className={`text-sm mt-1 ${dark ? "text-neutral-400" : "text-neutral-600"}`}>
          Pick a part for each category, or skip it. The total updates as you go.
        </p>
      </div>

      {/* AI build recommender */}
      <div className={`rounded-xl border p-3 mb-6 ${dark ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-neutral-50"}`}>
        {!aiOpen ? (
          <button
            onClick={() => setAiOpen(true)}
            className={`text-xs font-medium flex items-center gap-2 ${dark ? "text-neutral-300 hover:text-white" : "text-neutral-700 hover:text-neutral-900"}`}
          >
            <Sparkles size={14} style={{ color: accent }} />
            Not sure where to start? Describe your build and let AI pick parts
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-medium">
              <Sparkles size={14} style={{ color: accent }} />
              <span className={dark ? "text-neutral-200" : "text-neutral-800"}>What are you building for?</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={aiUseCase}
                onChange={(e) => setAiUseCase(e.target.value)}
                placeholder="e.g. 1440p gaming, video editing, streaming setup"
                className={`flex-1 text-xs px-3 py-2 rounded-lg border outline-none focus:ring-2 ${
                  dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-white border-neutral-200"
                }`}
              />
              <input
                value={aiBudget}
                onChange={(e) => setAiBudget(e.target.value)}
                placeholder="Budget (optional)"
                type="number"
                className={`text-xs px-3 py-2 rounded-lg border outline-none focus:ring-2 font-mono sm:w-40 ${
                  dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-white border-neutral-200"
                }`}
              />
              <button
                onClick={runAiRecommend}
                disabled={aiLoading}
                className="text-xs font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-1.5 shrink-0 transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
                style={{ background: accent, color: contrastText(accent) }}
              >
                {aiLoading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                {aiLoading ? "Thinking…" : "Recommend"}
              </button>
            </div>
            <button onClick={() => setAiOpen(false)} className={`text-[11px] self-start ${dark ? "text-neutral-500 hover:text-neutral-300" : "text-neutral-400 hover:text-neutral-600"}`}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Progress rail */}
      <div className="flex items-center gap-1.5 mb-8 overflow-x-auto pb-1">
        {BUILD_STEPS.map((id, i) => {
          const c = catById(id);
          const done = picks[id];
          const isActive = i === step && !isReview;
          return (
            <button key={id} onClick={() => goTo(i)} className="flex items-center gap-1.5 shrink-0" title={c.label}>
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-semibold border transition-all duration-200"
                style={
                  isActive
                    ? { background: accent, color: contrastText(accent), borderColor: accent }
                    : done
                    ? { background: `${c.tag}22`, color: c.tag, borderColor: c.tag }
                    : { color: dark ? "#737373" : "#a3a3a3", borderColor: dark ? "#404040" : "#e5e5e5" }
                }
              >
                {done ? <Check size={13} /> : i + 1}
              </span>
              {i < BUILD_STEPS.length - 1 && <span className={`w-4 h-px ${dark ? "bg-neutral-800" : "bg-neutral-200"}`} />}
            </button>
          );
        })}
        <button
          onClick={() => goTo(BUILD_STEPS.length)}
          className="ml-1 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-semibold border shrink-0 transition-all duration-200"
          style={
            isReview
              ? { background: accent, color: contrastText(accent), borderColor: accent }
              : { color: dark ? "#737373" : "#a3a3a3", borderColor: dark ? "#404040" : "#e5e5e5" }
          }
          title="Review build"
        >
          <Check size={13} />
        </button>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div className="min-h-[360px]">
          <AnimatePresence mode="wait" custom={dir}>
            {!isReview ? (
              <motion.div key={catId} custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25, ease: "easeOut" }}>
                <div className="flex items-center gap-2 mb-4">
                  <StepIcon size={18} style={{ color: cat.tag }} />
                  <h2 className={`font-display text-lg font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>
                    Step {step + 1} · {cat.label}
                  </h2>
                </div>
                {options.length === 0 ? (
                  <p className={`text-sm ${dark ? "text-neutral-500" : "text-neutral-500"}`}>No parts in this category yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {options.map((p) => {
                      const selected = picks[catId] === p.id;
                      const incompatReason = incompatibilityReason(p);
                      const disabled = !p.stock || Boolean(incompatReason);
                      return (
                        <button
                          key={p.id}
                          disabled={disabled}
                          onClick={() => selectProduct(p)}
                          title={incompatReason || undefined}
                          className={`text-left rounded-xl border p-3 flex items-center gap-3 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${
                            dark ? "border-neutral-800 hover:border-neutral-700 bg-neutral-950" : "border-neutral-200 hover:border-neutral-300 bg-white"
                          }`}
                          style={selected ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}` } : {}}
                        >
                          <span
                            className="w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center"
                            style={{ borderColor: selected ? accent : dark ? "#525252" : "#d4d4d4" }}
                          >
                            {selected && <span className="w-2 h-2 rounded-full" style={{ background: accent }} />}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm font-medium truncate ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{p.name}</div>
                            <div className={`text-xs font-mono truncate ${dark ? "text-neutral-500" : "text-neutral-500"}`}>{p.specs}</div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className={`text-sm font-mono font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(p.price)}</div>
                            {!p.stock && <div className="text-[10px] uppercase text-rose-500">Out of stock</div>}
                            {p.stock && incompatReason && <div className="text-[10px] uppercase text-rose-500">Incompatible</div>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div key="review" custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                <h2 className={`font-display text-lg font-semibold mb-4 ${dark ? "text-white" : "text-neutral-900"}`}>Your build</h2>
                {aiReasoning && (
                  <div className={`rounded-xl border p-3 mb-4 text-xs flex gap-2 ${dark ? "border-neutral-800 bg-neutral-950 text-neutral-300" : "border-neutral-200 bg-neutral-50 text-neutral-700"}`}>
                    <Sparkles size={14} style={{ color: accent }} className="shrink-0 mt-0.5" />
                    <p>{aiReasoning}</p>
                  </div>
                )}
                {hasIncompatibility && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 mb-4 text-xs text-rose-500">
                    {socketMismatch && (
                      <p>
                        Socket mismatch: {pickedCpu.name} ({pickedCpu.socket}) won't fit {pickedMobo.name} ({pickedMobo.socket}).
                      </p>
                    )}
                    {ramMismatch && (
                      <p>
                        RAM mismatch: {pickedMobo.name} needs {pickedMobo.ramType}, but {pickedRam.name} is {pickedRam.ramType}.
                      </p>
                    )}
                  </div>
                )}
                {pickedProducts.length === 0 ? (
                  <p className={`text-sm ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
                    Nothing picked yet — step back through the categories to add parts.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {pickedProducts.map((p) => {
                      const c = catById(p.category);
                      return (
                        <div key={p.id} className={`flex items-center gap-3 rounded-xl border p-3 ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
                          <span className="w-1.5 h-8 rounded-full shrink-0" style={{ background: c.tag }} />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs uppercase tracking-wide font-mono" style={{ color: c.tag }}>{c.label}</div>
                            <div className={`text-sm font-medium truncate ${dark ? "text-neutral-100" : "text-neutral-900"}`}>{p.name}</div>
                          </div>
                          <div className={`text-sm font-mono font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(p.price)}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mt-6">
            <button
              onClick={() => goTo(Math.max(0, step - 1))}
              disabled={step === 0}
              className={`text-xs font-medium flex items-center gap-1 px-3 py-2 rounded-lg border transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              <ChevronLeft size={14} /> Back
            </button>
            {!isReview ? (
              <button
                onClick={() => goTo(step + 1)}
                className="text-xs font-semibold flex items-center gap-1 px-4 py-2 rounded-lg transition-transform hover:scale-105 active:scale-95"
                style={{ background: accent, color: contrastText(accent) }}
              >
                {picks[catId] ? "Next" : "Skip"} <ChevronRight size={14} />
              </button>
            ) : (
              <button
                onClick={startOver}
                className={`text-xs font-medium flex items-center gap-1 px-3 py-2 rounded-lg border transition-colors ${
                  dark ? "border-neutral-700 text-neutral-300 hover:bg-neutral-900" : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                <RotateCcw size={13} /> Start over
              </button>
            )}
          </div>
        </div>

        {/* Sticky build summary */}
        <aside className="lg:sticky lg:top-24 h-fit">
          <div className={`rounded-xl border p-4 ${dark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-200"}`}>
            <div className="flex items-baseline justify-between mb-3">
              <h3 className={`text-sm font-semibold ${dark ? "text-neutral-100" : "text-neutral-900"}`}>Build summary</h3>
              <span className={`text-xs font-mono ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
                {pickedProducts.length}/{BUILD_STEPS.length}
              </span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden mb-4 ${dark ? "bg-neutral-900" : "bg-neutral-100"}`}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${(pickedProducts.length / BUILD_STEPS.length) * 100}%`, background: accent }}
              />
            </div>
            <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1 mb-4">
              {BUILD_STEPS.map((id) => {
                const c = catById(id);
                const picked = pickedProducts.find((p) => p.category === id);
                return (
                  <div key={id} className="flex items-center justify-between gap-2 text-xs">
                    <span className={`flex items-center gap-1.5 ${picked ? (dark ? "text-neutral-300" : "text-neutral-700") : dark ? "text-neutral-600" : "text-neutral-400"}`}>
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c.tag }} />
                      {c.label}
                    </span>
                    <span className={`font-mono truncate max-w-[110px] text-right ${picked ? (dark ? "text-neutral-200" : "text-neutral-800") : dark ? "text-neutral-700" : "text-neutral-300"}`}>
                      {picked ? fmtPrice(picked.price) : "—"}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className={`flex items-baseline justify-between pt-3 border-t ${dark ? "border-neutral-800" : "border-neutral-200"}`}>
              <span className={`text-xs uppercase tracking-wide ${dark ? "text-neutral-500" : "text-neutral-500"}`}>Total</span>
              <span className={`text-xl font-bold font-mono ${dark ? "text-white" : "text-neutral-900"}`}>{fmtPrice(total)}</span>
            </div>
            <button
              onClick={addFullBuild}
              disabled={hasIncompatibility}
              className="mt-4 w-full text-sm font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{ background: accent, color: contrastText(accent) }}
            >
              <ShoppingCart size={15} /> Add build to cart
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

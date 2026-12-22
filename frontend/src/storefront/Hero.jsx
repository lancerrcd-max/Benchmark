import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Wrench } from "lucide-react";
import { BRAND_STATS } from "../data/catalog";
import AnimatedNumber from "../components/AnimatedNumber";
import { contrastText } from "../lib/style";
import HeroObject3D from "./HeroObject3D";

export default function Hero({ productCount, dark, accent, onBrowse, onBuild }) {
  const reduce = useReducedMotion();

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.09, delayChildren: reduce ? 0 : 0.05 } },
  };
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <div className={`relative overflow-hidden border-b ${dark ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-neutral-950"}`}>
      {/* Real 3D rotating icosahedron, docked to the right side, behind/beside the copy */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 right-[-40px] -translate-y-1/2 w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] md:w-[460px] md:h-[460px] opacity-70"
      >
        <HeroObject3D accent={accent} reduceMotion={reduce} className="w-full h-full" />
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(to right, rgba(10,10,10,1) 0%, rgba(10,10,10,0.7) 45%, rgba(10,10,10,0.15) 75%, rgba(10,10,10,0) 100%)",
        }}
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative px-5 py-10 md:px-8 md:py-16"
      >
        <motion.p
          variants={item}
          className="inline-block text-[11px] uppercase tracking-[0.25em] font-mono mb-3 px-2.5 py-1 rounded-full bg-black/25 backdrop-blur-sm border border-white/10"
          style={{ color: accent }}
        >
          Live inventory · {productCount} parts tracked
        </motion.p>
        <motion.h1
          variants={item}
          className="font-display text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight max-w-2xl leading-[1.08] text-white drop-shadow-sm"
        >
          Every part, benchmarked against the one you already own.
        </motion.h1>
        <motion.p variants={item} className="mt-4 max-w-xl text-sm md:text-base text-neutral-200/90">
          Stock, pricing, and new arrivals update the moment the shop floor changes them. Plan a whole
          build with a running total, or shop part-by-part — no page refresh required.
        </motion.p>

        <motion.div variants={item} className="mt-7 flex flex-wrap items-center gap-3">
          <button
            onClick={onBrowse}
            className="text-sm font-semibold px-5 py-2.5 rounded-lg transition-transform duration-150 hover:scale-105 active:scale-95 flex items-center gap-2"
            style={{ background: accent, color: contrastText(accent) }}
          >
            Browse catalog <ArrowRight size={15} />
          </button>
          <button
            onClick={onBuild}
            className="text-sm font-semibold px-5 py-2.5 rounded-lg border border-white/25 text-white hover:bg-white/10 transition-all duration-150 hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            <Wrench size={15} /> Build your PC
          </button>
        </motion.div>

        <motion.div variants={item} className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl">
          <div>
            <div className="font-display text-2xl md:text-3xl font-bold font-mono text-white">
              <AnimatedNumber value={productCount} suffix="+" />
            </div>
            <div className="text-[11px] uppercase tracking-wide mt-1 text-neutral-300/80">Parts tracked</div>
          </div>
          {BRAND_STATS.map((s) => (
            <div key={s.label}>
              <div className="font-display text-2xl md:text-3xl font-bold font-mono text-white">
                <AnimatedNumber value={s.value} suffix={s.suffix} decimals={s.decimals} />
              </div>
              <div className="text-[11px] uppercase tracking-wide mt-1 text-neutral-300/80">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}

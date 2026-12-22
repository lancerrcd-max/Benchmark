import { useRef } from "react";
import { ACCENT_PRESETS } from "../data/catalog";

/* Signature element — a case-fan rendered as a working color picker.
   Hovering (or focusing, for keyboard users) spins the blades. */
export default function FanAccentPicker({ accent, setAccent, dark }) {
  const inputRef = useRef(null);
  const blades = 7;
  return (
    <div className="flex items-center gap-3">
      <div className="fan-dial relative w-12 h-12 md:w-14 md:h-14 shrink-0 transition-transform duration-300 hover:scale-105">
        <div
          className="absolute inset-0 rounded-full transition-shadow duration-300"
          style={{
            background: `conic-gradient(from 0deg, ${ACCENT_PRESETS.join(",")}, ${ACCENT_PRESETS[0]})`,
            padding: 3,
            boxShadow: `0 0 0 3px ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"}`,
          }}
        >
          <div
            className="w-full h-full rounded-full flex items-center justify-center relative overflow-hidden backdrop-blur-md"
            style={{ background: dark ? "rgba(10,10,10,0.7)" : "rgba(255,255,255,0.7)" }}
          >
            <div className="fan-blades absolute inset-0 flex items-center justify-center">
              {Array.from({ length: blades }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-5 rounded-full opacity-70"
                  style={{
                    background: accent,
                    transform: `rotate(${(360 / blades) * i}deg) translateY(-9px)`,
                  }}
                />
              ))}
            </div>
            <div
              className="w-4 h-4 rounded-full border-2 z-10 transition-transform duration-300"
              style={{ background: accent, borderColor: dark ? "#0A0A0A" : "#FFFFFF" }}
            />
          </div>
        </div>
        <input
          ref={inputRef}
          type="color"
          value={accent}
          onChange={(e) => setAccent(e.target.value)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          title="Pick a custom accent color"
          aria-label="Pick a custom accent color"
        />
      </div>
      <div className="hidden sm:flex flex-col gap-1">
        <span className={`text-[10px] uppercase tracking-widest ${dark ? "text-neutral-500" : "text-neutral-400"}`}>
          Accent
        </span>
        <div className="flex gap-1">
          {ACCENT_PRESETS.map((c) => (
            <button
              key={c}
              onClick={() => setAccent(c)}
              className="w-4 h-4 rounded-full border transition-transform duration-150 hover:scale-125"
              style={{ background: c, borderColor: c === accent ? (dark ? "#fff" : "#000") : "transparent" }}
              aria-label={`Set accent color ${c}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

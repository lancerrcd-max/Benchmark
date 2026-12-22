/* Glassmorphism helper — used sparingly on floating/overlay surfaces
   (header, login card, stat tiles, forms) so it reads as an
   intentional accent rather than a blanket style. */
export const glass = (dark) =>
  dark
    ? "bg-neutral-950/55 backdrop-blur-xl border border-white/10 shadow-2xl"
    : "bg-white/55 backdrop-blur-xl border border-white/60 shadow-xl";

/* Returns "#000" or "#fff" — whichever reads clearly on top of the given
   hex color. Used anywhere accent is applied as a background, so a dark
   accent (including black, if ever chosen/customized) still shows
   readable button/text labels instead of black-on-black. */
export function contrastText(hex) {
  if (!hex || typeof hex !== "string") return "#000";
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (full.length !== 6) return "#000";
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  // Perceptual luminance — standard relative-luminance approximation.
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "#000" : "#fff";
}

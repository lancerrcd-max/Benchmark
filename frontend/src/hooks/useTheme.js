import { useEffect, useState } from "react";
import { THEME_KEY, storageGet, storageSet } from "../lib/storage";

export function useTheme() {
  const [mode, setMode] = useState("white"); // "white" | "dark"
  const [accent, setAccent] = useState("#00E5A0");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raw = storageGet(THEME_KEY, false);
    if (raw) {
      try {
        const t = JSON.parse(raw);
        if (t.mode) setMode(t.mode);
        if (t.accent) setAccent(t.accent);
      } catch (e) {
        /* ignore malformed data */
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    storageSet(THEME_KEY, JSON.stringify({ mode, accent }), false);
  }, [mode, accent, loaded]);

  return { mode, setMode, accent, setAccent, dark: mode === "dark" };
}

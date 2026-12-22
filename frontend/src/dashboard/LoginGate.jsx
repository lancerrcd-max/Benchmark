import { useState } from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { glass, contrastText } from "../lib/style";
import { api, setToken } from "../lib/api";

export default function LoginGate({ onLogin, dark, accent }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const { token } = await api.login(email.trim().toLowerCase(), pw);
      setToken(token);
      onLogin();
    } catch (e2) {
      setErr(e2.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-center py-24 px-5">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`w-full max-w-sm rounded-xl p-6 ${glass(dark)}`}
      >
        <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 transition-transform duration-300 hover:scale-110" style={{ background: accent }}>
          <Lock size={18} style={{ color: contrastText(accent) }} />
        </div>
        <h2 className={`font-display text-lg font-semibold mb-1 ${dark ? "text-white" : "text-neutral-900"}`}>Owner console</h2>
        <p className={`text-xs mb-4 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
          Sign in with the admin account from your backend's .env
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            autoComplete="username"
            className={`text-sm px-3 py-2 rounded-lg border outline-none transition-colors duration-200 focus:ring-2 ${
              dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-neutral-50/70 border-neutral-200 text-neutral-800"
            }`}
          />
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            className={`text-sm px-3 py-2 rounded-lg border outline-none transition-colors duration-200 focus:ring-2 ${
              dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-neutral-50/70 border-neutral-200 text-neutral-800"
            }`}
          />
          {err && <span className="text-xs text-rose-500">{err}</span>}
          <button
            type="submit"
            disabled={busy}
            className="text-sm font-semibold py-2 rounded-lg transition-transform duration-150 hover:scale-[1.02] active:scale-95 disabled:opacity-60"
            style={{ background: accent, color: contrastText(accent) }}
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Mail, Lock } from "lucide-react";
import { contrastText } from "../lib/style";
import { useCustomer } from "../hooks/useCustomer";

/* ---------------------------------------------------------------
   BENCHMARK. — customer login/signup modal.
   Email + password for now. Google and phone sign-in are planned as
   separate additions, not stubbed here — no fake buttons for methods
   that don't work yet.
------------------------------------------------------------------*/
export default function AccountModal({ open, onClose, dark, accent }) {
  const { login, signup } = useCustomer();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const inputCls = `w-full text-sm pl-9 pr-3 py-2.5 rounded-lg border outline-none transition-colors duration-200 focus:ring-2 ${
    dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-neutral-50/70 border-neutral-200 text-neutral-800"
  }`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      if (mode === "signup") await signup(email.trim().toLowerCase(), password, name.trim());
      else await login(email.trim().toLowerCase(), password);
      onClose();
      setEmail("");
      setPassword("");
      setName("");
    } catch (e2) {
      setErr(e2.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className={`fixed top-1/2 left-4 right-4 -translate-y-1/2 z-[105] max-w-sm mx-auto rounded-xl p-6 ${
              dark ? "bg-neutral-950 border border-neutral-800" : "bg-white border border-neutral-200"
            }`}
          >
            <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg opacity-60 hover:opacity-100" aria-label="Close">
              <X size={18} />
            </button>

            <h2 className={`font-display text-lg font-semibold mb-1 ${dark ? "text-white" : "text-neutral-900"}`}>
              {mode === "signup" ? "Create your account" : "Sign in"}
            </h2>
            <p className={`text-xs mb-5 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
              {mode === "signup" ? "Save your wishlist and track your orders." : "Welcome back."}
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {mode === "signup" && (
                <div className="relative">
                  <User size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${dark ? "text-neutral-500" : "text-neutral-400"}`} />
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)" className={inputCls} />
                </div>
              )}
              <div className="relative">
                <Mail size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${dark ? "text-neutral-500" : "text-neutral-400"}`} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  autoComplete="username"
                  required
                  className={inputCls}
                />
              </div>
              <div className="relative">
                <Lock size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${dark ? "text-neutral-500" : "text-neutral-400"}`} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "Password (min 8 characters)" : "Password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                  className={inputCls}
                />
              </div>

              {err && <span className="text-xs text-rose-500">{err}</span>}

              <button
                type="submit"
                disabled={busy}
                className="text-sm font-semibold py-2.5 rounded-lg transition-transform duration-150 hover:scale-[1.02] active:scale-95 disabled:opacity-60 mt-1"
                style={{ background: accent, color: contrastText(accent) }}
              >
                {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
              </button>
            </form>

            <p className={`text-xs text-center mt-4 ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
              {mode === "signup" ? "Already have an account?" : "New here?"}{" "}
              <button
                onClick={() => {
                  setMode(mode === "signup" ? "login" : "signup");
                  setErr("");
                }}
                className="underline font-medium"
                style={{ color: accent }}
              >
                {mode === "signup" ? "Sign in" : "Create one"}
              </button>
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

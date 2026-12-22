import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { glass, contrastText } from "../lib/style";
import { api } from "../lib/api";

/* ---------------------------------------------------------------
   BENCHMARK. — AI shopping assistant.
   Grounded in the real catalog server-side (routes/ai.py) — it can't
   invent products or prices, only describe what's actually in stock.
   Optionally scoped to a single product when opened from a product
   page/QuickView via the productId prop, otherwise answers from the
   whole catalog. Public endpoint, no login required.
------------------------------------------------------------------*/
export default function ChatWidget({ dark, accent, productId, productName }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // {role, content}
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    try {
      const res = await api.aiChat(text, messages, productId);
      setMessages([...nextMessages, { role: "assistant", content: res.reply }]);
    } catch (e) {
      if (e.message?.includes("configured")) setUnavailable(true);
      setMessages([...nextMessages, { role: "assistant", content: "Sorry — I couldn't get an answer just then. Try again?" }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`fixed bottom-24 right-5 z-40 w-[92vw] max-w-sm rounded-2xl overflow-hidden flex flex-col ${glass(dark)}`}
            style={{ height: "min(70vh, 520px)" }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles size={15} style={{ color: accent }} />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${dark ? "text-neutral-100" : "text-neutral-900"}`}>
                    {productName ? `Ask about ${productName}` : "Ask BENCHMARK"}
                  </p>
                  <p className={`text-[10px] ${dark ? "text-neutral-500" : "text-neutral-500"}`}>Answers grounded in our real catalog</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className={dark ? "text-neutral-500 hover:text-neutral-300" : "text-neutral-400 hover:text-neutral-600"}>
                <X size={16} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2.5">
              {messages.length === 0 && (
                <p className={`text-xs mt-4 text-center ${dark ? "text-neutral-500" : "text-neutral-500"}`}>
                  {unavailable
                    ? "AI features aren't configured on this server yet."
                    : "Ask about specs, compatibility, or what fits your build."}
                </p>
              )}
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`text-xs leading-relaxed px-3 py-2 rounded-xl max-w-[85%] ${
                    m.role === "user"
                      ? "self-end"
                      : `self-start ${dark ? "bg-neutral-800 text-neutral-100" : "bg-neutral-100 text-neutral-900"}`
                  }`}
                  style={m.role === "user" ? { background: accent, color: contrastText(accent) } : {}}
                >
                  {m.content}
                </div>
              ))}
              {sending && (
                <div className={`text-xs px-3 py-2 rounded-xl self-start ${dark ? "bg-neutral-800 text-neutral-500" : "bg-neutral-100 text-neutral-400"}`}>
                  …
                </div>
              )}
            </div>

            <div className="p-3 border-t flex items-center gap-2" style={{ borderColor: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Ask a question…"
                maxLength={800}
                className={`flex-1 text-xs px-3 py-2 rounded-lg border outline-none focus:ring-2 ${
                  dark ? "bg-neutral-900/70 border-neutral-700 text-neutral-100" : "bg-white/80 border-neutral-200"
                }`}
              />
              <button
                onClick={send}
                disabled={sending || !input.trim()}
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 disabled:opacity-40 transition-transform hover:scale-105 active:scale-95"
                style={{ background: accent, color: contrastText(accent) }}
              >
                <Send size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-xl transition-transform hover:scale-105 active:scale-95"
        style={{ background: accent, color: contrastText(accent) }}
        title="Ask BENCHMARK"
      >
        {open ? <X size={18} /> : <MessageCircle size={18} />}
      </button>
    </>
  );
}

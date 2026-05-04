import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes, FaBolt, FaTag, FaFire, FaShoppingBag } from "react-icons/fa";
import { Link } from "react-router-dom";

// Show popup once per session
const STORAGE_KEY = "sale_popup_dismissed";

const SALE_ITEMS = [
  { emoji: "👟", label: "Sneakers", off: "40%" },
  { emoji: "👗", label: "Fashion",  off: "35%" },
  { emoji: "📱", label: "Tech",     off: "50%" },
  { emoji: "🎮", label: "Gaming",   off: "30%" },
];

const SalePopup = () => {
  const [visible, setVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ h: 5, m: 59, s: 59 });

  useEffect(() => {
    // Show after 1.5 s delay only if not already dismissed this session
    const dismissed = sessionStorage.getItem(STORAGE_KEY);
    if (!dismissed) {
      const t = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!visible) return;
    const id = setInterval(() => {
      setTimeLeft(prev => {
        let { h, m, s } = prev;
        if (s > 0) return { h, m, s: s - 1 };
        if (m > 0) return { h, m: m - 1, s: 59 };
        if (h > 0) return { h: h - 1, m: 59, s: 59 };
        clearInterval(id);
        return { h: 0, m: 0, s: 0 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [visible]);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem(STORAGE_KEY, "1");
  };

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
            className="fixed inset-0 z-[10050] bg-black/70 backdrop-blur-sm"
          />

          {/* Card */}
          <motion.div
            key="popup"
            initial={{ opacity: 0, scale: 0.85, y: 60 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            transition={{ type: "spring", damping: 22, stiffness: 280 }}
            className="fixed inset-0 z-[10051] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="relative w-full max-w-md pointer-events-auto rounded-3xl overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.7)]">

              {/* ── Video / animated hero ── */}
              <div className="relative h-52 overflow-hidden"
                   style={{ background: "linear-gradient(135deg,#0d0208 0%,#1a0510 40%,#3d0f1f 100%)" }}>

                {/* Animated background orbs */}
                <div className="absolute -top-8 -left-8 w-48 h-48 rounded-full bg-rose-600/30 blur-3xl animate-pulse" />
                <div className="absolute -bottom-8 -right-8 w-56 h-56 rounded-full bg-orange-500/25 blur-3xl animate-pulse" style={{ animationDelay: "0.6s" }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-yellow-400/15 blur-2xl animate-ping" style={{ animationDuration: "2s" }} />

                {/* LIVE badge */}
                <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping inline-block" />
                  LIVE NOW
                </div>

                {/* Close */}
                <button
                  onClick={dismiss}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center text-white transition-all z-10 backdrop-blur-sm"
                >
                  <FaTimes size={13} />
                </button>

                {/* Hero text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 1.8 }}
                    className="text-5xl font-black text-white tracking-tighter leading-none mb-1"
                    style={{ textShadow: "0 0 40px rgba(251,113,133,0.8), 0 0 80px rgba(251,113,133,0.4)" }}
                  >
                    🔥 SALE
                  </motion.div>
                  <div className="text-white/90 font-black text-2xl tracking-widest uppercase">
                    IS <span className="text-rose-400">LIVE</span>
                  </div>
                  <div className="text-white/60 text-xs mt-1 font-medium tracking-widest uppercase">
                    Limited time · Ends soon
                  </div>
                </div>

                {/* Floating sparkles */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute text-yellow-300 text-lg pointer-events-none select-none"
                    style={{ left: `${15 + i * 14}%`, top: `${20 + (i % 3) * 20}%` }}
                    animate={{ y: [0, -12, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1.5 + i * 0.3, delay: i * 0.2 }}
                  >
                    ✦
                  </motion.div>
                ))}
              </div>

              {/* ── Body ── */}
              <div className="bg-zinc-950 px-6 py-5">

                {/* Countdown */}
                <div className="flex items-center justify-center gap-2 mb-5">
                  <FaBolt className="text-yellow-400" size={12} />
                  <span className="text-white/60 text-xs font-bold uppercase tracking-widest">Ends in</span>
                  {[timeLeft.h, timeLeft.m, timeLeft.s].map((val, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <div className="bg-zinc-800 border border-white/10 rounded-lg px-3 py-1.5 text-white font-black text-lg font-mono tabular-nums min-w-[2.5rem] text-center">
                        {pad(val)}
                      </div>
                      {i < 2 && <span className="text-rose-400 font-black text-lg">:</span>}
                    </div>
                  ))}
                </div>

                {/* Deal chips */}
                <div className="grid grid-cols-4 gap-2 mb-5">
                  {SALE_ITEMS.map(item => (
                    <div key={item.label} className="flex flex-col items-center gap-1 p-2 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-500/40 hover:bg-rose-500/5 transition-all cursor-pointer group">
                      <span className="text-xl group-hover:scale-110 transition-transform">{item.emoji}</span>
                      <span className="text-[8px] font-black text-white/60 uppercase tracking-wider">{item.label}</span>
                      <span className="text-[10px] font-black text-rose-400">-{item.off}</span>
                    </div>
                  ))}
                </div>

                {/* CTAs */}
                <div className="flex gap-3">
                  <Link
                    to="/shop"
                    onClick={dismiss}
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 text-white font-black text-sm flex items-center justify-center gap-2 hover:from-rose-500 hover:to-orange-400 transition-all shadow-xl shadow-rose-500/30 active:scale-95"
                  >
                    <FaShoppingBag size={13} /> Shop the Sale
                  </Link>
                  <button
                    onClick={dismiss}
                    className="px-4 py-3 rounded-2xl bg-white/8 text-white/60 hover:text-white hover:bg-white/15 transition-all text-xs font-bold"
                  >
                    Maybe later
                  </button>
                </div>

                {/* Fine print */}
                <p className="text-center text-white/25 text-[9px] mt-3 tracking-wide">
                  <FaTag className="inline mr-1" size={8} />
                  Offers valid while stocks last. T&Cs apply.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SalePopup;

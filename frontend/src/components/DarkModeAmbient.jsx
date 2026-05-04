import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Detect dark mode by watching the <html> class
const useDarkMode = () => {
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains("dark")
  );
  useEffect(() => {
    const obs = new MutationObserver(() =>
      setDark(document.documentElement.classList.contains("dark"))
    );
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return dark;
};

// Stable random-ish values seeded by index
const ORBS = [
  { x: "8%",  y: "12%", size: 420, color: "rgba(225,29,72,0.10)",   dur: 7,   delay: 0   },
  { x: "75%", y: "5%",  size: 320, color: "rgba(249,115,22,0.10)",  dur: 9,   delay: 1.5 },
  { x: "55%", y: "60%", size: 500, color: "rgba(234,179,8,0.07)",   dur: 11,  delay: 0.5 },
  { x: "88%", y: "72%", size: 360, color: "rgba(168,85,247,0.08)",  dur: 8,   delay: 2   },
  { x: "20%", y: "78%", size: 280, color: "rgba(225,29,72,0.08)",   dur: 10,  delay: 3   },
  { x: "40%", y: "35%", size: 200, color: "rgba(251,113,133,0.06)", dur: 6,   delay: 4   },
];

const SPARKLES = [
  { x: "5%",  y: "20%", dur: 2.2, delay: 0 },
  { x: "18%", y: "55%", dur: 3.1, delay: 0.8 },
  { x: "30%", y: "10%", dur: 1.8, delay: 1.5 },
  { x: "47%", y: "80%", dur: 2.6, delay: 0.3 },
  { x: "62%", y: "25%", dur: 3.4, delay: 2.1 },
  { x: "73%", y: "65%", dur: 2.0, delay: 1.0 },
  { x: "85%", y: "40%", dur: 2.8, delay: 0.6 },
  { x: "92%", y: "15%", dur: 1.9, delay: 1.8 },
  { x: "10%", y: "90%", dur: 3.0, delay: 2.5 },
  { x: "55%", y: "48%", dur: 2.4, delay: 0.4 },
  { x: "38%", y: "68%", dur: 2.9, delay: 1.2 },
  { x: "78%", y: "88%", dur: 2.1, delay: 3.0 },
];

const RINGS = [
  { x: "12%", y: "30%", size: 90,  dur: 4,  delay: 0   },
  { x: "80%", y: "20%", size: 120, dur: 5,  delay: 1.5 },
  { x: "60%", y: "75%", size: 70,  dur: 3.5,delay: 0.8 },
  { x: "35%", y: "60%", size: 100, dur: 6,  delay: 2.2 },
];

const DarkModeAmbient = () => {
  const dark = useDarkMode();

  return (
    <AnimatePresence>
      {dark && (
        <motion.div
          key="dark-ambient"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="fixed inset-0 pointer-events-none overflow-hidden"
          style={{ zIndex: 0 }}
          aria-hidden="true"
        >
          {/* ── Deep gradient base ── */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(225,29,72,0.07) 0%, transparent 70%), " +
                "radial-gradient(ellipse 60% 50% at 90% 90%,  rgba(249,115,22,0.06) 0%, transparent 70%)",
            }}
          />

          {/* ── Glowing orbs ── */}
          {ORBS.map((orb, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                left: orb.x,
                top:  orb.y,
                width:  orb.size,
                height: orb.size,
                background: orb.color,
                filter: "blur(80px)",
                transform: "translate(-50%, -50%)",
              }}
              animate={{
                scale:   [1, 1.15, 0.95, 1],
                opacity: [0.8, 1, 0.6, 0.8],
                x:       [0, 18, -12, 0],
                y:       [0, -15, 10, 0],
              }}
              transition={{
                duration: orb.dur,
                delay:    orb.delay,
                repeat:   Infinity,
                ease:     "easeInOut",
              }}
            />
          ))}

          {/* ── Floating sparkle stars ── */}
          {SPARKLES.map((s, i) => (
            <motion.div
              key={`sp-${i}`}
              className="absolute text-rose-300 select-none font-black"
              style={{ left: s.x, top: s.y, fontSize: 14 + (i % 3) * 6 }}
              animate={{
                y:       [0, -14, 0],
                opacity: [0.2, 0.8, 0.2],
                rotate:  [0, 180, 360],
                scale:   [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: s.dur,
                delay:    s.delay,
                repeat:   Infinity,
                ease:     "easeInOut",
              }}
            >
              {i % 3 === 0 ? "✦" : i % 3 === 1 ? "✧" : "·"}
            </motion.div>
          ))}

          {/* ── Expanding ping rings ── */}
          {RINGS.map((r, i) => (
            <motion.div
              key={`ring-${i}`}
              className="absolute rounded-full border border-rose-500/20"
              style={{
                left:   r.x,
                top:    r.y,
                width:  r.size,
                height: r.size,
                transform: "translate(-50%, -50%)",
              }}
              animate={{
                scale:   [1, 2.2, 1],
                opacity: [0.4, 0, 0.4],
              }}
              transition={{
                duration: r.dur,
                delay:    r.delay,
                repeat:   Infinity,
                ease:     "easeOut",
              }}
            />
          ))}

          {/* ── Subtle scan-line texture ── */}
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 3px)",
              backgroundSize: "100% 3px",
            }}
          />

          {/* ── Bottom edge glow ── */}
          <div
            className="absolute bottom-0 left-0 right-0 h-40"
            style={{
              background:
                "linear-gradient(to top, rgba(225,29,72,0.05) 0%, transparent 100%)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DarkModeAmbient;

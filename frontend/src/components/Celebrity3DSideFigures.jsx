import { motion } from "framer-motion";

/* ──────────────────────────────────────────────────────────
   Celebrity3DSideFigures.jsx
   Two dramatic floating fashion figures on either side of the
   Home page hero. Pure CSS/SVG — no external images needed.
────────────────────────────────────────────────────────── */

// SVG figure: sleek editorial fashion silhouette
const FashionFigure = ({ flipped = false, color = "#ef4444", glow = "#be123c" }) => (
  <svg
    viewBox="0 0 120 320"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ transform: flipped ? "scaleX(-1)" : undefined, width: "100%", height: "100%" }}
  >
    <defs>
      <radialGradient id={`grd${flipped ? "r" : "l"}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={color} stopOpacity="0.9" />
        <stop offset="100%" stopColor={glow} stopOpacity="0.3" />
      </radialGradient>
      <filter id={`shadow${flipped ? "r" : "l"}`}>
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    {/* Head */}
    <ellipse cx="60" cy="32" rx="18" ry="22" fill={`url(#grd${flipped ? "r" : "l"})`} opacity="0.95" />
    
    {/* Hair — editorial bob */}
    <path d="M42 22 Q35 10 50 8 Q60 4 70 8 Q85 10 78 22 Q75 30 70 28 Q60 32 50 28 Z" fill={color} opacity="0.8" />
    
    {/* Neck */}
    <rect x="55" y="52" width="10" height="16" rx="5" fill={`url(#grd${flipped ? "r" : "l"})`} opacity="0.85" />
    
    {/* Torso — high fashion jacket */}
    <path d="M30 68 Q40 62 60 63 Q80 62 90 68 L88 138 Q70 145 60 144 Q50 145 32 138 Z" fill={`url(#grd${flipped ? "r" : "l"})`} opacity="0.9" />
    
    {/* Lapel details */}
    <path d="M60 63 L48 90 L60 100 L72 90 Z" fill={glow} opacity="0.7" />
    
    {/* Belt */}
    <rect x="33" y="135" width="54" height="8" rx="4" fill={color} opacity="0.95" />
    
    {/* Skirt/pants — wide leg */}
    <path d="M33 143 Q42 148 50 148 L44 240 Q42 244 38 244 Q34 244 32 240 Z" fill={`url(#grd${flipped ? "r" : "l"})`} opacity="0.85" />
    <path d="M87 143 Q78 148 70 148 L76 240 Q78 244 82 244 Q86 244 88 240 Z" fill={`url(#grd${flipped ? "r" : "l"})`} opacity="0.85" />
    
    {/* Legs */}
    <rect x="36" y="240" width="14" height="42" rx="7" fill={glow} opacity="0.7" />
    <rect x="70" y="240" width="14" height="42" rx="7" fill={glow} opacity="0.7" />
    
    {/* Heels / shoes */}
    <path d="M36 280 Q30 285 28 290 L50 290 L50 280 Z" fill={color} opacity="0.9" />
    <path d="M84 280 Q90 285 92 290 L70 290 L70 280 Z" fill={color} opacity="0.9" />
    
    {/* Left Arm */}
    <path d="M32 70 Q20 90 18 120 Q16 140 22 150 Q28 160 32 145 Q30 130 35 110 Q40 90 38 72 Z" fill={`url(#grd${flipped ? "r" : "l"})`} opacity="0.82" />
    {/* Left hand */}
    <ellipse cx="22" cy="154" rx="7" ry="9" fill={glow} opacity="0.75" />
    
    {/* Right Arm — raised slightly */}
    <path d="M88 70 Q100 88 102 115 Q104 138 98 148 Q92 158 88 144 Q90 128 85 108 Q80 90 82 72 Z" fill={`url(#grd${flipped ? "r" : "l"})`} opacity="0.82" />
    {/* Right hand */}
    <ellipse cx="98" cy="152" rx="7" ry="9" fill={glow} opacity="0.75" />

    {/* Shine line on torso */}
    <path d="M50 70 Q55 100 52 140" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.2" />
  </svg>
);

// Shadow pool beneath the figure
const ShadowPool = ({ color }) => (
  <div
    className="absolute bottom-0 left-1/2 -translate-x-1/2"
    style={{
      width: "80%",
      height: 28,
      background: `radial-gradient(ellipse at center, ${color}55 0%, transparent 75%)`,
      filter: "blur(6px)",
    }}
  />
);

// Single side figure
const SideFigure = ({ side = "left" }) => {
  const isLeft = side === "left";
  const color  = isLeft ? "#ef4444" : "#f59e0b";
  const glow   = isLeft ? "#be123c" : "#d97706";
  const glowCSS = isLeft ? "rgba(239,68,68,0.35)" : "rgba(245,158,11,0.30)";

  return (
    <motion.div
      initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: isLeft ? 0.2 : 0.4 }}
      className={`absolute top-0 pointer-events-none select-none ${isLeft ? "left-0" : "right-0"}`}
      style={{ width: "clamp(60px, 8vw, 100px)", zIndex: 5 }}
    >
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: isLeft ? 0 : 0.8 }}
        className="relative w-full"
        style={{ height: "clamp(200px, 36vh, 340px)" }}
      >
        {/* 3D depth card */}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: `linear-gradient(160deg, ${glowCSS} 0%, transparent 70%)`,
            boxShadow: `
              0 0 50px 8px ${glowCSS},
              0 30px 60px -15px rgba(0,0,0,0.8),
              inset 0 1px 0 rgba(255,255,255,0.08)
            `,
            border: `1px solid ${color}22`,
            backdropFilter: "blur(2px)",
            transform: isLeft
              ? "perspective(600px) rotateY(8deg)"
              : "perspective(600px) rotateY(-8deg)",
          }}
        />

        {/* Figure SVG */}
        <div className="absolute inset-3 flex items-center justify-center">
          <FashionFigure flipped={!isLeft} color={color} glow={glow} />
        </div>

        {/* Ground shadow */}
        <ShadowPool color={color} />

        {/* Side glow streak */}
        <div
          className="absolute top-1/4 bottom-1/4"
          style={{
            [isLeft ? "right" : "left"]: -2,
            width: 3,
            background: `linear-gradient(to bottom, transparent, ${color}cc, transparent)`,
            borderRadius: 8,
          }}
        />

        {/* Floating badge */}
        <motion.div
          animate={{ opacity: [0.7, 1, 0.7], scale: [0.97, 1.03, 0.97] }}
          transition={{ duration: 3, repeat: Infinity }}
          className={`absolute top-3 ${isLeft ? "right-1" : "left-1"} text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full`}
          style={{
            background: `${color}22`,
            border: `1px solid ${color}55`,
            color: color,
          }}
        >
          {isLeft ? "✦ Style" : "Trend ✦"}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

const Celebrity3DSideFigures = () => (
  <>
    <SideFigure side="left"  />
    <SideFigure side="right" />
  </>
);

export default Celebrity3DSideFigures;

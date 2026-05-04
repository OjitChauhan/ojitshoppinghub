import React, { useEffect, useRef, useState } from "react";
import { Hands } from "@mediapipe/hands";
import { Camera } from "@mediapipe/camera_utils";
import { FaHandPointer, FaTimes } from "react-icons/fa";

// Dwell duration in ms — how long to hover still before clicking
const DWELL_MS = 1500;
// Pixels the cursor must stay within to count as "still"
const STILL_RADIUS = 40;

const HandTrackingCursor = () => {
  const [isActive, setIsActive]     = useState(false);
  const [isReady, setIsReady]       = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [dwellPct, setDwellPct]     = useState(0); // 0–100 for the ring fill

  const videoRef   = useRef(null);
  const cursorRef  = useRef(null);
  const ringRef    = useRef(null);
  const activeRef  = useRef(false);
  const readyRef   = useRef(false);

  // Smoothing
  const targetPos  = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const currentPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  // Scroll state
  const isScrollingRef = useRef(false);

  // Dwell state
  const dwellStart   = useRef(null);  // timestamp when dwell began
  const dwellOrigin  = useRef(null);  // position where dwell started
  const didFire      = useRef(false); // prevent double-fire

  useEffect(() => {
    activeRef.current = isActive;

    if (!isActive) {
      setIsReady(false);
      readyRef.current = false;
      dwellStart.current  = null;
      dwellOrigin.current = null;
      didFire.current     = false;
      setDwellPct(0);
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(t => t.stop());
        videoRef.current.srcObject = null;
      }
      return;
    }

    const hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults((results) => {
      if (!activeRef.current) return;
      if (!readyRef.current) { setIsReady(true); readyRef.current = true; }

      if (!results.multiHandLandmarks?.length) {
        // No hand detected — reset dwell
        dwellStart.current  = null;
        dwellOrigin.current = null;
        didFire.current     = false;
        setDwellPct(0);
        isScrollingRef.current = false;
        setIsScrolling(false);
        return;
      }

      const lm = results.multiHandLandmarks[0];
      const indexTip  = lm[8];
      const middleTip = lm[12];
      const ringTip   = lm[16];
      const pinkyTip  = lm[20];

      // ── Cursor position (index fingertip, mirrored X) ──
      const scale = 1.3;
      const rawX  = 1 - indexTip.x;
      const rawY  = indexTip.y;
      targetPos.current = {
        x: Math.max(0, Math.min(window.innerWidth,  ((rawX - 0.5) * scale + 0.5) * window.innerWidth)),
        y: Math.max(0, Math.min(window.innerHeight, ((rawY - 0.5) * scale + 0.5) * window.innerHeight)),
      };

      // ── Scroll gesture: index + middle up, ring + pinky down ──
      const isIndexUp  = indexTip.y  < lm[6].y  - 0.02;
      const isMiddleUp = middleTip.y < lm[10].y - 0.02;
      const isRingDown = ringTip.y   > lm[14].y - 0.01;
      const isPinkyDown= pinkyTip.y  > lm[18].y - 0.01;

      if (isIndexUp && isMiddleUp && isRingDown && isPinkyDown) {
        isScrollingRef.current = true;
        setIsScrolling(true);
        // reset dwell while scrolling
        dwellStart.current  = null;
        dwellOrigin.current = null;
        didFire.current     = false;
        setDwellPct(0);
      } else {
        isScrollingRef.current = false;
        setIsScrolling(false);
      }
    });

    let camera = null;
    if (videoRef.current) {
      camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (activeRef.current && videoRef.current)
            await hands.send({ image: videoRef.current });
        },
        width: 640,
        height: 480,
      });
      camera.start();
    }

    // ── Main animation + dwell loop ──
    let animFrame;
    const loop = (ts) => {
      // Lerp cursor
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.18;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.18;

      if (cursorRef.current) {
        cursorRef.current.style.transform =
          `translate(${currentPos.current.x}px, ${currentPos.current.y}px)`;
      }

      // ── Edge scrolling ──
      if (isScrollingRef.current) {
        const y = currentPos.current.y;
        const h = window.innerHeight;
        if (y < h * 0.3) {
          window.scrollBy({ top: -22 * (1 - y / (h * 0.3)), behavior: "instant" });
        } else if (y > h * 0.7) {
          window.scrollBy({ top: 22 * ((y - h * 0.7) / (h * 0.3)), behavior: "instant" });
        }
        animFrame = requestAnimationFrame(loop);
        return;
      }

      // ── Dwell click ──
      const cx = currentPos.current.x;
      const cy = currentPos.current.y;

      if (!dwellOrigin.current) {
        // Start a new dwell session
        dwellStart.current  = ts;
        dwellOrigin.current = { x: cx, y: cy };
        didFire.current     = false;
        setDwellPct(0);
      } else {
        // Check if cursor has moved out of the still zone
        const dx = cx - dwellOrigin.current.x;
        const dy = cy - dwellOrigin.current.y;
        if (Math.sqrt(dx * dx + dy * dy) > STILL_RADIUS) {
          // Moved — reset
          dwellStart.current  = ts;
          dwellOrigin.current = { x: cx, y: cy };
          didFire.current     = false;
          setDwellPct(0);
        } else if (!didFire.current) {
          const elapsed = ts - dwellStart.current;
          const pct = Math.min(100, (elapsed / DWELL_MS) * 100);
          setDwellPct(pct);

          if (elapsed >= DWELL_MS) {
            didFire.current = true;
            setDwellPct(0);

            // Fire click
            let el = document.elementFromPoint(cx, cy);
            if (el) {
              // Ripple effect
              const ripple = document.createElement("div");
              ripple.style.cssText = `
                position:fixed;
                left:${cx - 30}px;
                top:${cy - 30}px;
                width:60px;height:60px;
                border-radius:50%;
                background:rgba(212,175,55,0.5);
                pointer-events:none;
                z-index:99999;
                animation:ping 0.8s ease-out forwards;
              `;
              document.body.appendChild(ripple);
              setTimeout(() => ripple.remove(), 900);

              // Find closest interactive parent
              const interactive = el.closest('button,a,input,select,textarea,[role="button"],[tabindex]');
              if (interactive) el = interactive;

              // Fire full event suite
              const cfg = { view: window, bubbles: true, cancelable: true, clientX: cx, clientY: cy };
              el.dispatchEvent(new PointerEvent("pointerdown", cfg));
              el.dispatchEvent(new MouseEvent("mousedown",    cfg));
              el.dispatchEvent(new PointerEvent("pointerup",  cfg));
              el.dispatchEvent(new MouseEvent("mouseup",      cfg));
              el.dispatchEvent(new MouseEvent("click",        cfg));
            }

            // Brief pause before next dwell can fire
            setTimeout(() => {
              didFire.current     = false;
              dwellStart.current  = null;
              dwellOrigin.current = null;
            }, 800);
          }
        }
      }

      animFrame = requestAnimationFrame(loop);
    };
    animFrame = requestAnimationFrame(loop);

    return () => {
      activeRef.current = false;
      camera?.stop();
      cancelAnimationFrame(animFrame);
    };
  }, [isActive]);

  // SVG ring geometry
  const R   = 22; // radius
  const C   = 2 * Math.PI * R;
  const dashOffset = C - (dwellPct / 100) * C;

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setIsActive(!isActive)}
        className={`fixed top-1/2 -translate-y-1/2 z-[9999] px-4 py-6 rounded-l-3xl shadow-2xl transition-all duration-300 flex flex-col items-center gap-2 border-y border-l border-white/20 backdrop-blur-xl group
          ${isActive ? "right-0 bg-red-500/80 text-white" : "-right-6 hover:right-0 bg-black/50 dark:bg-white/10 text-white hover:bg-secondary/80"}`}
        title={isActive ? "Turn Off AR Hand Cursor" : "Turn On AR Hand Cursor"}
      >
        {isActive ? (
          <>
            <FaTimes size={20} className="group-hover:scale-110 transition-transform" />
            <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  className="text-[8px] font-black uppercase tracking-widest">Stop AR</span>
          </>
        ) : (
          <>
            <FaHandPointer size={20} className="group-hover:scale-110 transition-transform" />
            <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  className="text-[8px] font-black uppercase tracking-widest">AR Ctrl</span>
          </>
        )}
      </button>

      {/* Camera preview */}
      <div className={`fixed bottom-5 left-5 z-[9998] rounded-2xl overflow-hidden border-2 shadow-2xl transition-all duration-500
        ${isActive ? "opacity-100 translate-y-0 border-secondary" : "opacity-0 translate-y-full pointer-events-none"}`}>
        {!isReady && isActive && (
          <div className="absolute inset-0 bg-black/80 z-10 flex flex-col items-center justify-center text-white backdrop-blur-md p-4 text-center">
            <span className="w-6 h-6 border-2 border-secondary border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-xs font-black uppercase tracking-widest">Warming up…</p>
          </div>
        )}
        <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-widest px-2 py-1.5 rounded-lg text-center z-10">
          {isScrolling
            ? <span className="text-blue-400">↕ Scrolling</span>
            : <span>Hover to Click • ✌️ Scroll</span>}
        </div>
        <video ref={videoRef} className="w-48 h-36 object-cover bg-black" style={{ transform: "scaleX(-1)" }} />
      </div>

      {/* Virtual cursor with dwell ring */}
      {isActive && (
        <div
          ref={cursorRef}
          className="fixed top-0 left-0 pointer-events-none z-[10000] -ml-6 -mt-6 flex items-center justify-center"
          style={{ width: 48, height: 48 }}
        >
          {/* Dwell progress ring */}
          <svg
            width="48" height="48"
            style={{ position: "absolute", top: 0, left: 0, transform: "rotate(-90deg)" }}
          >
            {/* Background track */}
            <circle
              cx="24" cy="24" r={R}
              fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3"
            />
            {/* Foreground progress */}
            <circle
              cx="24" cy="24" r={R}
              fill="none"
              stroke={isScrolling ? "#60a5fa" : "#d4af37"}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 0.08s linear" }}
            />
          </svg>

          {/* Core dot */}
          <div className={`relative w-8 h-8 rounded-full border-2 backdrop-blur-sm flex items-center justify-center transition-all duration-150
            ${dwellPct > 0
              ? "bg-secondary/60 border-secondary scale-90 shadow-[0_0_20px_rgba(212,175,55,0.7)]"
              : isScrolling
                ? "bg-blue-500/40 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                : "bg-white/20 border-secondary shadow-[0_0_12px_rgba(212,175,55,0.4)]"
            }`}>
            <FaHandPointer className={`text-white text-[10px] ${dwellPct > 0 ? "opacity-100" : "opacity-60"}`} />
          </div>
        </div>
      )}

      {/* Ping keyframe needed for ripple */}
      <style>{`
        @keyframes ping {
          0%   { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>
    </>
  );
};

export default HandTrackingCursor;

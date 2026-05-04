import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes, FaUpload, FaMagic, FaDownload, FaSpinner } from "react-icons/fa";
import { toast } from "react-toastify";

/* ────────────────────────────────────────────────────
   Ghibli Canvas Filter
   Applies a warm, soft, painterly effect on the image
──────────────────────────────────────────────────── */
function applyGhibliFilter(canvas, image) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // 1. Draw original
  ctx.drawImage(image, 0, 0, W, H);

  // 2. Get pixel data
  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];

    // Warm tone shift: boost red/green slightly, reduce blue
    r = Math.min(255, r * 1.08 + 15);
    g = Math.min(255, g * 1.04 + 8);
    b = Math.min(255, b * 0.88);

    // Soft contrast (S-curve approximation)
    r = 255 / (1 + Math.exp(-0.015 * (r - 128)));
    g = 255 / (1 + Math.exp(-0.015 * (g - 128)));
    b = 255 / (1 + Math.exp(-0.015 * (b - 128)));

    // Pastel blend (mix toward a cream highlight)
    r = r * 0.85 + 255 * 0.15;
    g = g * 0.85 + 245 * 0.15;
    b = b * 0.85 + 220 * 0.15;

    d[i]     = Math.min(255, Math.round(r));
    d[i + 1] = Math.min(255, Math.round(g));
    d[i + 2] = Math.min(255, Math.round(b));
  }
  ctx.putImageData(imgData, 0, 0);

  // 3. Soft painterly overlay (light vignette + glow)
  // Glow (soft white centre)
  const glow = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, W * 0.7);
  glow.addColorStop(0, "rgba(255,250,230,0.18)");
  glow.addColorStop(1, "rgba(255,250,230,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Vignette (darken edges)
  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.85);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(20,15,10,0.35)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 4. Watercolour texture overlay (thin horizontal lines)
  ctx.globalAlpha = 0.04;
  for (let y = 0; y < H; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "rgba(255,240,200,1)" : "rgba(100,80,50,1)";
    ctx.fillRect(0, y, W, 1);
  }
  ctx.globalAlpha = 1;

  // 5. Studio Ghibli-style warm border
  ctx.strokeStyle = "rgba(210,170,100,0.5)";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);
}

/* ───────────────────────────────────── */
const GhibliProfilePic = ({ userEmail, onSave, onClose }) => {
  const fileRef    = useRef(null);
  const canvasRef  = useRef(null);
  const [original, setOriginal] = useState(null); // data-URL of uploaded image
  const [result,   setResult]   = useState(null); // data-URL of ghibli image
  const [loading,  setLoading]  = useState(false);
  const [step,     setStep]     = useState("upload"); // upload | preview | done

  // Load saved ghibli avatar on mount
  useEffect(() => {
    if (userEmail) {
      const saved = localStorage.getItem(`ghibli_avatar_${userEmail}`);
      if (saved) { setResult(saved); setStep("done"); }
    }
  }, [userEmail]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file."); return; }
    const reader = new FileReader();
    reader.onload = (ev) => { setOriginal(ev.target.result); setStep("preview"); setResult(null); };
    reader.readAsDataURL(file);
  };

  const generate = () => {
    if (!original) return;
    setLoading(true);
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      canvas.width  = img.naturalWidth  || 512;
      canvas.height = img.naturalHeight || 512;
      applyGhibliFilter(canvas, img);
      const dataUrl = canvas.toDataURL("image/png");
      setResult(dataUrl);
      // Save to localStorage keyed by email
      if (userEmail) localStorage.setItem(`ghibli_avatar_${userEmail}`, dataUrl);
      setStep("done");
      setLoading(false);
      toast.success("✨ Ghibli Avatar saved!");
      if (onSave) onSave(dataUrl);
    };
    img.src = original;
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result;
    a.download = "ghibli-avatar.png";
    a.click();
  };

  const reset = () => { setOriginal(null); setResult(null); setStep("upload"); };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 20 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
      style={{ backdropFilter: "blur(16px)", background: "rgba(0,0,0,0.7)" }}
    >
      <div className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-amber-500/30"
           style={{ background: "linear-gradient(145deg,#1a120b 0%,#2d1f0e 50%,#1a120b 100%)" }}>

        {/* ── Header ── */}
        <div className="relative px-8 pt-8 pb-4 text-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.15),transparent_70%)] pointer-events-none" />
          <button onClick={onClose} className="absolute top-4 right-4 text-amber-300/60 hover:text-white transition-colors">
            <FaTimes size={18} />
          </button>
          <div className="text-4xl mb-2">🎨</div>
          <h2 className="text-2xl font-black text-amber-200 tracking-tight">Ghibli Avatar Studio</h2>
          <p className="text-amber-400/70 text-xs mt-1 tracking-wide">Transform your photo into Studio Ghibli art</p>
          {userEmail && (
            <p className="text-amber-300/50 text-[10px] mt-1 font-mono">Saving for: {userEmail}</p>
          )}
        </div>

        {/* ── Content ── */}
        <div className="px-8 pb-8 pt-2">

          {/* Upload step */}
          <AnimatePresence mode="wait">
            {step === "upload" && (
              <motion.div key="upload"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-amber-500/40 rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer hover:border-amber-400/70 hover:bg-amber-500/5 transition-all group"
                >
                  <FaUpload size={28} className="text-amber-400/60 group-hover:text-amber-300 transition-colors" />
                  <p className="text-amber-200/80 font-bold text-sm">Click to upload your photo</p>
                  <p className="text-amber-400/40 text-xs">JPG, PNG, WEBP supported</p>
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              </motion.div>
            )}

            {step === "preview" && (
              <motion.div key="preview"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="space-y-4">
                <div className="rounded-2xl overflow-hidden border border-amber-500/20">
                  <img src={original} alt="Original" className="w-full object-cover max-h-64" />
                </div>
                <div className="flex gap-3">
                  <button onClick={generate} disabled={loading}
                    className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/25 disabled:opacity-50">
                    {loading ? <><FaSpinner className="animate-spin" /> Painting…</> : <><FaMagic /> Apply Ghibli Magic</>}
                  </button>
                  <button onClick={reset} className="px-4 py-3 rounded-2xl bg-white/10 text-amber-200 hover:bg-white/20 transition-all font-bold text-sm">
                    Reset
                  </button>
                </div>
              </motion.div>
            )}

            {step === "done" && result && (
              <motion.div key="done"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden border-2 border-amber-500/40 shadow-2xl shadow-amber-500/10">
                  <img src={result} alt="Ghibli Avatar" className="w-full object-cover" />
                  <div className="absolute top-2 right-2 bg-amber-500 text-black text-[10px] font-black px-2 py-1 rounded-full">
                    ✦ Ghibli Style
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={download}
                    className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/25">
                    <FaDownload /> Download
                  </button>
                  <button onClick={reset}
                    className="flex-1 py-3 rounded-2xl bg-white/10 text-amber-200 hover:bg-white/20 transition-all font-bold text-sm">
                    Try Another
                  </button>
                </div>
                <p className="text-center text-amber-400/50 text-[10px]">✓ Saved to your profile</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Hidden canvas for processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </motion.div>
  );
};

export default GhibliProfilePic;

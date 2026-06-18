"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Camera, Grid3X3, Sparkles, ArrowRight, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STYLE_PREFS = [
  "Casual", "Streetwear", "Formal", "Athleisure",
  "Minimalist", "Bohemian", "Vintage", "Luxury",
];
const BODY_TYPES = ["Slim", "Regular", "Athletic", "Curvy", "Plus"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const LAUNCH_TILES = [
  {
    icon: Camera,
    title: "Try something on",
    desc: "Upload a photo and see any outfit on yourself",
    href: "/try-on",
    accent: "#7C3AED",
  },
  {
    icon: Grid3X3,
    title: "Build your wardrobe",
    desc: "Add your clothes and organise your style",
    href: "/wardrobe",
    accent: "#C9A96E",
  },
  {
    icon: Sparkles,
    title: "Explore AI Picks",
    desc: "Discover looks matched to your taste",
    href: "/recommendations",
    accent: "#34D399",
  },
];

const slide = {
  enter: { opacity: 0, x: 28 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -28 },
};

export function OnboardingModal() {
  const router = useRouter();
  const supabase = createClient();

  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0); // 0=welcome, 1=style, 2=launch
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [bodyType, setBodyType] = useState("Regular");
  const [size, setSize] = useState("M");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);
      const { data } = await supabase
        .from("profiles")
        .select("onboarded, name, style_preferences, body_type, size")
        .eq("id", user.id)
        .single();
      const p = data as {
        onboarded: boolean; name: string | null;
        style_preferences: string[]; body_type: string; size: string;
      } | null;
      if (p && !p.onboarded) {
        setUserName(p.name ?? user.email?.split("@")[0] ?? "there");
        if (p.style_preferences?.length) setSelectedStyles(p.style_preferences);
        if (p.body_type) setBodyType(p.body_type);
        if (p.size) setSize(p.size);
        setVisible(true);
      }
    });
  }, []);

  const toggleStyle = (s: string) =>
    setSelectedStyles(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );

  const saveAndNext = async () => {
    setIsSaving(true);
    await supabase.from("profiles").update({
      style_preferences: selectedStyles,
      body_type: bodyType,
      size,
      height_cm: heightCm ? parseInt(heightCm) : null,
      weight_kg: weightKg ? parseFloat(weightKg) : null,
    } as never).eq("id", userId);
    setIsSaving(false);
    setStep(2);
  };

  const finish = async (href?: string) => {
    await supabase.from("profiles").update({ onboarded: true } as never).eq("id", userId);
    setVisible(false);
    if (href) router.push(href);
  };

  if (!visible) return null;

  const firstName = userName.split(" ")[0];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0"
          style={{ background: "rgba(4,3,12,0.88)", backdropFilter: "blur(12px)" }}
          onClick={() => finish()}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 24 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="relative z-10 w-full max-w-md rounded-3xl overflow-hidden"
          style={{
            background: "#0F0D1F",
            border: "1px solid rgba(139,92,246,0.16)",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          {/* Dismiss */}
          <button
            onClick={() => finish()}
            className="absolute top-4 right-4 z-10 w-7 h-7 rounded-full bg-white/[0.06] flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X size={13} className="text-white/50" />
          </button>

          {/* Progress bar */}
          <div className="flex gap-1.5 px-7 pt-6">
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="h-1 flex-1 rounded-full"
                animate={{ background: i <= step ? "#7C3AED" : "rgba(255,255,255,0.08)" }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </div>

          <div className="p-7">
            <AnimatePresence mode="wait">

              {/* ── Step 0: Welcome ── */}
              {step === 0 && (
                <motion.div key="welcome"
                  variants={slide} initial="enter" animate="center" exit="exit"
                  transition={{ duration: 0.26, ease: [0.4, 0, 0.2, 1] }}
                  className="text-center"
                >
                  {/* Logo / Icon */}
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="w-20 h-20 rounded-3xl flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.3) 0%, rgba(168,85,247,0.15) 100%)", border: "1px solid rgba(139,92,246,0.25)" }}>
                      <img src="/logo.png" alt="FitFusion" className="w-12 h-12 object-contain"
                        onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                    </div>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                      className="absolute -inset-2 rounded-full"
                      style={{ border: "1px dashed rgba(139,92,246,0.2)" }}
                    />
                  </div>

                  <h2 className="text-3xl font-medium text-white mb-2"
                    style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                    Welcome, {firstName}.
                  </h2>
                  <p className="text-sm text-white/45 mb-8 leading-relaxed max-w-xs mx-auto">
                    FitFusion is your personal AI stylist. Let's take 30 seconds to set up your style so your picks are actually yours.
                  </p>

                  <div className="grid grid-cols-3 gap-2 mb-8">
                    {[
                      { emoji: "👗", label: "Virtual Try-On" },
                      { emoji: "✨", label: "AI Picks" },
                      { emoji: "👕", label: "Smart Wardrobe" },
                    ].map(({ emoji, label }) => (
                      <div key={label} className="py-3 px-2 rounded-2xl border border-white/[0.06] text-center"
                        style={{ background: "rgba(255,255,255,0.02)" }}>
                        <div className="text-2xl mb-1.5">{emoji}</div>
                        <p className="text-[10px] text-white/35 font-medium">{label}</p>
                      </div>
                    ))}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => setStep(1)}
                    className="w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
                    style={{ background: "#7C3AED", color: "#fff" }}
                  >
                    Set up my style <ArrowRight size={15} />
                  </motion.button>
                  <button onClick={() => finish()}
                    className="mt-3 text-xs text-white/25 hover:text-white/45 transition-colors w-full">
                    Skip for now
                  </button>
                </motion.div>
              )}

              {/* ── Step 1: Style Setup ── */}
              {step === 1 && (
                <motion.div key="style"
                  variants={slide} initial="enter" animate="center" exit="exit"
                  transition={{ duration: 0.26, ease: [0.4, 0, 0.2, 1] }}
                >
                  <h2 className="text-2xl font-medium text-white mb-1"
                    style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                    Your style, your rules.
                  </h2>
                  <p className="text-sm text-white/40 mb-5">Pick at least one vibe — shapes your AI picks.</p>

                  {/* Style vibes */}
                  <div className="mb-5">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-2.5">Style Vibes</p>
                    <div className="flex flex-wrap gap-2">
                      {STYLE_PREFS.map(s => (
                        <motion.button key={s} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                          onClick={() => toggleStyle(s)}
                          className={cn(
                            "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all",
                            selectedStyles.includes(s)
                              ? "bg-[#7C3AED]/20 border-[#7C3AED]/50 text-[#C084FC]"
                              : "border-white/10 text-white/40 hover:border-white/20 hover:text-white/60"
                          )}>
                          {s}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Body type */}
                  <div className="mb-5">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-2.5">Body Type</p>
                    <div className="flex flex-wrap gap-2">
                      {BODY_TYPES.map(bt => (
                        <button key={bt} onClick={() => setBodyType(bt)}
                          className={cn(
                            "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all",
                            bodyType === bt
                              ? "bg-[#C9A96E]/15 border-[#C9A96E]/40 text-[#C9A96E]"
                              : "border-white/10 text-white/40 hover:border-white/20 hover:text-white/60"
                          )}>
                          {bt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size */}
                  <div className="mb-5">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-2.5">Default Size</p>
                    <div className="flex gap-2">
                      {SIZES.map(sz => (
                        <button key={sz} onClick={() => setSize(sz)}
                          className={cn(
                            "flex-1 py-2 rounded-xl text-sm font-semibold border transition-all",
                            size === sz
                              ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-[#C084FC]"
                              : "border-white/10 text-white/35 hover:border-white/20 hover:text-white/60"
                          )}>
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Height & Weight */}
                  <div className="mb-6">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-2.5">Measurements <span className="normal-case text-white/20">(optional)</span></p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-white/35 mb-1.5 block">Height</label>
                        <div className="relative">
                          <input
                            type="number" min="100" max="250"
                            value={heightCm} onChange={e => setHeightCm(e.target.value)}
                            placeholder="170"
                            className="w-full px-3 py-2.5 pr-10 rounded-xl text-sm text-white bg-white/[0.05] border border-white/10 placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/30">cm</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-white/35 mb-1.5 block">Weight</label>
                        <div className="relative">
                          <input
                            type="number" min="30" max="300" step="0.1"
                            value={weightKg} onChange={e => setWeightKg(e.target.value)}
                            placeholder="65"
                            className="w-full px-3 py-2.5 pr-10 rounded-xl text-sm text-white bg-white/[0.05] border border-white/10 placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/30">kg</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => setStep(0)}
                      className="px-5 py-3 rounded-2xl border border-white/10 text-sm text-white/40 hover:text-white/70 hover:border-white/20 transition-all">
                      Back
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={selectedStyles.length > 0 ? saveAndNext : undefined}
                      disabled={selectedStyles.length === 0 || isSaving}
                      className={cn(
                        "flex-1 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all",
                        selectedStyles.length > 0
                          ? "text-white"
                          : "opacity-40 cursor-not-allowed text-white/50"
                      )}
                      style={{ background: selectedStyles.length > 0 ? "#7C3AED" : "rgba(124,58,237,0.2)" }}
                    >
                      {isSaving
                        ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : <><Check size={14} /> Save my style</>
                      }
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* ── Step 2: Launch ── */}
              {step === 2 && (
                <motion.div key="launch"
                  variants={slide} initial="enter" animate="center" exit="exit"
                  transition={{ duration: 0.26, ease: [0.4, 0, 0.2, 1] }}
                  className="text-center"
                >
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                    style={{ background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.25)" }}
                  >
                    <Check size={28} className="text-emerald-400" />
                  </motion.div>

                  <h2 className="text-2xl font-medium text-white mb-1"
                    style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                    You're all set!
                  </h2>
                  <p className="text-sm text-white/40 mb-6">Where do you want to start?</p>

                  <div className="space-y-2.5 mb-6 text-left">
                    {LAUNCH_TILES.map(({ icon: Icon, title, desc, href, accent }) => (
                      <motion.button
                        key={href}
                        whileHover={{ scale: 1.02, x: 3 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => finish(href)}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl border border-white/[0.07] hover:border-white/15 transition-all"
                        style={{ background: "rgba(255,255,255,0.02)" }}
                      >
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: `${accent}18`, border: `1px solid ${accent}30` }}>
                          <Icon size={18} style={{ color: accent }} />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <p className="text-sm font-semibold text-white/80">{title}</p>
                          <p className="text-xs text-white/35 mt-0.5">{desc}</p>
                        </div>
                        <ArrowRight size={13} className="text-white/20 flex-shrink-0" />
                      </motion.button>
                    ))}
                  </div>

                  <button onClick={() => finish()}
                    className="text-xs text-white/25 hover:text-white/45 transition-colors">
                    Explore on my own
                  </button>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

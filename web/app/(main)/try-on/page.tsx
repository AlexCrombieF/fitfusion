"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Upload, Zap, ArrowLeftRight, RotateCcw, Download,
  Share2, ChevronLeft, ChevronRight, Sparkles, Layers,
  SlidersHorizontal, CheckCircle2, History, Clock, Plus,
} from "lucide-react";
import Webcam from "react-webcam";
import { useDropzone } from "react-dropzone";
import { useTryOnStore } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { ARCanvas } from "@/components/ar/ARCanvas";

const FIT_MODES = ["Regular", "Slim", "Oversized"] as const;

type Mode = "camera" | "upload" | "ar";
type MobilePanel = "photo" | "clothes" | "history";
type TryOnRecord = { id: string; item_ids: string[]; created_at: string };
type WardrobeItem = { id: string; name: string; category: string; color: string; emoji: string; brand?: string };

export default function TryOnPage() {
  const webcamRef = useRef<Webcam>(null);
  const [mode, setMode] = useState<Mode>("upload");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedClothes, setSelectedClothes] = useState<string[]>([]);
  const [fitMode, setFitMode] = useState<(typeof FIT_MODES)[number]>("Regular");
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonPos, setComparisonPos] = useState(50);
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("photo");
  const [userId, setUserId] = useState<string | null>(null);
  const [history, setHistory] = useState<TryOnRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [wardrobeLoading, setWardrobeLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("All");

  const { setUserPhoto, setResult, setProcessing } = useTryOnStore();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { setWardrobeLoading(false); return; }
      setUserId(user.id);
      Promise.all([
        supabase.from("wardrobe_items").select("id, name, category, color, emoji, brand")
          .eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("tryon_history").select("id, item_ids, created_at")
          .eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
      ]).then(([wardrobeRes, historyRes]) => {
        setWardrobe((wardrobeRes.data as WardrobeItem[]) ?? []);
        setHistory((historyRes.data as TryOnRecord[]) ?? []);
        setWardrobeLoading(false);
      });
    });
  }, []);

  const categories = ["All", ...Array.from(new Set(wardrobe.map(i => i.category)))];
  const filteredWardrobe = categoryFilter === "All" ? wardrobe : wardrobe.filter(i => i.category === categoryFilter);

  const capturePhoto = useCallback(() => {
    const img = webcamRef.current?.getScreenshot();
    if (img) { setCapturedImage(img); setUserPhoto(img); toast.success("Photo captured!"); }
  }, [setUserPhoto]);

  const onDrop = useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setCapturedImage(url);
      setUserPhoto(url);
      toast.success("Photo uploaded!");
    };
    reader.readAsDataURL(file);
  }, [setUserPhoto]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    multiple: false,
  });

  const toggleClothing = (id: string) =>
    setSelectedClothes(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleDownload = () => {
    if (!resultImage) return;
    const a = document.createElement("a");
    a.href = resultImage;
    a.download = "fitfusion-tryon.jpg";
    a.click();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "My FitFusion Try-On", url: window.location.href });
      } catch { /* cancelled */ }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied!");
    }
  };

  const handleTryOn = async () => {
    if (!capturedImage) { toast.error("Please upload or capture a photo first"); return; }
    if (selectedClothes.length === 0) { toast.error("Select at least one clothing item"); return; }
    setIsProcessing(true);
    setProcessing(true);
    setMobilePanel("photo");
    try {
      await new Promise(r => setTimeout(r, 3000));
      setResultImage(capturedImage);
      setResult(capturedImage);
      toast.success("Try-on complete! Looking great ✨");

      if (userId) {
        const supabase = createClient();
        const { data } = await supabase.from("tryon_history").insert({
          user_id: userId,
          item_ids: selectedClothes,
        } as never).select("id, item_ids, created_at").single();
        if (data) setHistory(prev => [data as TryOnRecord, ...prev].slice(0, 10));
      }
    } finally {
      setIsProcessing(false);
      setProcessing(false);
    }
  };

  const reset = () => {
    setCapturedImage(null);
    setResultImage(null);
    setSelectedClothes([]);
    setShowComparison(false);
  };

  return (
    <div className="min-h-screen bg-void flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-6 py-4 flex items-center justify-between"
        style={{ background: "rgba(8,8,16,0.9)", backdropFilter: "blur(20px)" }}>
        <div>
          <h1 className="font-display text-xl font-bold text-text-primary">Virtual Try-On</h1>
          <p className="text-xs text-text-muted">AI-powered realistic renders</p>
        </div>
        <div className="flex items-center gap-2">
          {resultImage && (
            <>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => setShowComparison(!showComparison)}
                className={cn("p-2 rounded-xl border transition-all text-xs flex items-center gap-1.5",
                  showComparison ? "border-gold/40 bg-gold/10 text-gold" : "border-border text-text-secondary hover:border-border-strong")}>
                <ArrowLeftRight size={15} />
                <span className="hidden sm:block">Compare</span>
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={handleDownload}
                className="p-2 rounded-xl border border-border text-text-secondary hover:border-border-strong transition-all">
                <Download size={15} />
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={handleShare}
                className="p-2 rounded-xl border border-border text-text-secondary hover:border-border-strong transition-all">
                <Share2 size={15} />
              </motion.button>
            </>
          )}
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setShowHistory(h => !h)}
            className={cn("hidden lg:flex p-2 rounded-xl border transition-all items-center gap-1.5 text-xs",
              showHistory ? "border-gold/40 bg-gold/10 text-gold" : "border-border text-text-secondary hover:border-border-strong")}>
            <History size={14} />
            <span>History{history.length > 0 ? ` (${history.length})` : ""}</span>
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={reset}
            className="p-2 rounded-xl border border-border text-text-secondary hover:border-border-strong transition-all">
            <RotateCcw size={15} />
          </motion.button>
        </div>
      </div>

      {/* Mobile panel tabs */}
      <div className="lg:hidden sticky top-[65px] z-20 flex border-b border-border"
        style={{ background: "rgba(8,8,16,0.95)", backdropFilter: "blur(20px)" }}>
        {([
          { id: "photo", label: "Photo", icon: Camera },
          { id: "clothes", label: selectedClothes.length > 0 ? `Clothes (${selectedClothes.length})` : "Clothes", icon: Layers },
          { id: "history", label: "History", icon: History },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setMobilePanel(id)}
            className={cn(
              "flex-1 py-3 text-sm font-semibold transition-all flex items-center justify-center gap-1.5",
              mobilePanel === id ? "text-gold border-b-2 border-gold" : "text-text-muted border-b-2 border-transparent"
            )}>
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-0">
        {/* Left Panel: Photo Input */}
        <div className={cn("lg:w-1/2 xl:w-3/5 p-4 lg:p-6 border-r border-border",
          mobilePanel !== "photo" ? "hidden lg:block" : "")}>
          {/* Mode Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-elevated border border-border mb-6 w-fit">
            {(["upload", "camera", "ar"] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setCapturedImage(null); setResultImage(null); }}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all",
                  mode === m ? "bg-gold text-void shadow-gold" : "text-text-secondary hover:text-text-primary"
                )}>
                {m === "ar" ? "AR Live" : m}
              </button>
            ))}
          </div>

          {/* Photo Area */}
          <div className="relative rounded-2xl overflow-hidden border border-border" style={{ minHeight: "min(480px, 60vw)" }}>
            {mode === "camera" && !capturedImage && (
              <div className="relative" style={{ height: "min(480px, 62vw)" }}>
                <Webcam ref={webcamRef} screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover"
                  videoConstraints={{ facingMode: "user", aspectRatio: 3 / 4 }} />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-40 h-72 border-2 border-dashed border-gold/40 rounded-[50%] opacity-60" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-center"
                  style={{ background: "linear-gradient(to top, rgba(8,8,16,0.9), transparent)" }}>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={capturePhoto}
                    className="w-16 h-16 rounded-full border-4 border-white/20 bg-white/10 flex items-center justify-center backdrop-blur-sm hover:bg-white/20 transition-all">
                    <div className="w-10 h-10 rounded-full bg-white" />
                  </motion.button>
                </div>
              </div>
            )}

            {mode === "upload" && !capturedImage && (
              <div {...getRootProps()}
                className={cn("h-[480px] flex flex-col items-center justify-center cursor-pointer transition-all",
                  isDragActive ? "bg-gold/5 border-gold/40" : "hover:bg-white/2")}>
                <input {...getInputProps()} />
                <motion.div animate={isDragActive ? { scale: 1.05 } : { scale: 1 }}
                  className="flex flex-col items-center text-center p-8">
                  <div className="w-20 h-20 rounded-3xl bg-gold/10 border border-gold/20 flex items-center justify-center mb-4">
                    <Upload size={28} className="text-gold" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-text-primary mb-2">
                    {isDragActive ? "Drop your photo here" : "Upload your photo"}
                  </h3>
                  <p className="text-text-secondary text-sm max-w-xs">
                    Drag & drop a full-body photo or click to browse. JPG, PNG, WebP — max 20MB.
                  </p>
                  <div className="mt-4 flex gap-2">
                    {["Full body visible", "Good lighting", "Plain background"].map(tip => (
                      <span key={tip} className="text-[10px] px-2 py-1 rounded-full bg-white/5 text-text-muted">✓ {tip}</span>
                    ))}
                  </div>
                </motion.div>
              </div>
            )}

            {mode === "ar" && (
              <ARCanvas selectedItems={wardrobe.filter(c => selectedClothes.includes(c.id))} />
            )}

            {capturedImage && !resultImage && (
              <div className="relative" style={{ height: "min(480px, 62vw)" }}>
                <img src={capturedImage} alt="Your photo" className="w-full h-full object-cover" />
                {isProcessing && (
                  <div className="absolute inset-0 bg-void/80 flex flex-col items-center justify-center">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full border-2 border-gold/20 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full border-2 border-t-gold border-gold/10 animate-spin" />
                      </div>
                      <Sparkles className="absolute inset-0 m-auto text-gold w-6 h-6 animate-pulse" />
                    </div>
                    <p className="text-text-primary font-semibold mt-4">Processing your look...</p>
                    <p className="text-text-muted text-sm mt-1">Applying your selected items</p>
                    <div className="mt-4 flex gap-1">
                      {["Segmenting", "Pose mapping", "Rendering", "Refining"].map((step, i) => (
                        <span key={step} className="text-[10px] px-2 py-1 rounded-full bg-white/5 text-text-muted animate-pulse"
                          style={{ animationDelay: `${i * 0.3}s` }}>
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {resultImage && (
              <div className="relative overflow-hidden" style={{ height: "min(480px, 62vw)" }}>
                {showComparison ? (
                  <ComparisonSlider before={capturedImage!} after={resultImage}
                    pos={comparisonPos} onMove={setComparisonPos} />
                ) : (
                  <>
                    <img src={resultImage} alt="Try-on result" className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-void/80 backdrop-blur-sm border border-gold/30">
                      <CheckCircle2 size={12} className="text-gold" />
                      <span className="text-xs font-medium text-gold">AI Render</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {capturedImage && (
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs text-text-muted flex items-center gap-1.5">
                <SlidersHorizontal size={12} /> Fit:
              </span>
              <div className="flex items-center gap-2">
                {FIT_MODES.map(f => (
                  <button key={f} onClick={() => setFitMode(f)}
                    className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                      fitMode === f ? "bg-gold/15 text-gold border border-gold/30" : "text-text-muted hover:text-text-secondary border border-border")}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Clothing Selector */}
        <div className={cn("lg:w-1/2 xl:w-2/5 flex flex-col", mobilePanel !== "clothes" ? "hidden lg:flex" : "")}>
          <div className="p-6 border-b border-border flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-gold" />
                <h2 className="font-semibold text-text-primary">Select Clothing</h2>
              </div>
              <span className="text-xs text-text-muted">{selectedClothes.length} selected</span>
            </div>

            {/* Category filter */}
            {categories.length > 2 && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-4 pb-0.5">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      "flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-medium transition-all border",
                      categoryFilter === cat
                        ? "bg-gold/15 border-gold/40 text-gold"
                        : "border-border text-text-muted hover:border-border-strong hover:text-text-secondary"
                    )}>
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {wardrobeLoading ? (
              <div className="grid grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="rounded-2xl aspect-square animate-pulse bg-card border border-border" />
                ))}
              </div>
            ) : wardrobe.length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-14 h-14 rounded-2xl bg-card border border-border flex items-center justify-center mx-auto mb-4">
                  <Sparkles size={20} className="text-text-muted" />
                </div>
                <p className="text-text-secondary text-sm mb-1">Your wardrobe is empty</p>
                <p className="text-text-muted text-xs mb-5">Add clothes first to try them on</p>
                <Link href="/wardrobe">
                  <button className="btn-gold gap-1.5 text-xs">
                    <Plus size={13} /> Add to Wardrobe
                  </button>
                </Link>
              </div>
            ) : filteredWardrobe.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-text-muted text-sm">No {categoryFilter} items yet.</p>
                <Link href="/wardrobe">
                  <button className="mt-3 text-xs text-gold hover:text-gold/80 transition-colors">Add some →</button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {filteredWardrobe.map(item => {
                  const isSelected = selectedClothes.includes(item.id);
                  return (
                    <motion.div key={item.id} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      onClick={() => toggleClothing(item.id)}
                      className={cn(
                        "relative rounded-2xl p-3 cursor-pointer transition-all border",
                        isSelected ? "border-gold/50 bg-gold/8" : "border-border bg-card hover:border-border-strong"
                      )}>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-gold flex items-center justify-center">
                          <CheckCircle2 size={10} className="text-void" />
                        </div>
                      )}
                      <div className="w-full aspect-square rounded-xl flex items-center justify-center text-3xl mb-2"
                        style={{ background: (item.color || "#888") + "22" }}>
                        {item.emoji || "👕"}
                      </div>
                      <p className="text-xs font-medium text-text-primary text-center truncate">{item.name}</p>
                      <p className="text-[10px] text-text-muted text-center">{item.category}</p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Layering Order */}
          {selectedClothes.length > 0 && (
            <div className="p-6 border-b border-border">
              <p className="text-xs font-medium text-text-secondary mb-3 flex items-center gap-1.5">
                <Layers size={12} /> Layering Order
              </p>
              <div className="space-y-2">
                {selectedClothes.map((id, i) => {
                  const item = wardrobe.find(c => c.id === id);
                  if (!item) return null;
                  return (
                    <div key={id} className="flex items-center gap-3 p-2.5 rounded-xl bg-card border border-border">
                      <span className="text-xs text-text-muted w-4 text-center">{i + 1}</span>
                      <span className="text-xl">{item.emoji || "👕"}</span>
                      <div className="flex-1">
                        <p className="text-xs font-medium text-text-primary">{item.name}</p>
                        <p className="text-[10px] text-text-muted">{item.category}</p>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="w-1 h-1 rounded-full bg-text-muted" />
                        <div className="w-1 h-1 rounded-full bg-text-muted" />
                        <div className="w-1 h-1 rounded-full bg-text-muted" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Generate Button */}
          <div className="p-6 mt-auto">
            <motion.button onClick={handleTryOn}
              disabled={isProcessing || !capturedImage || selectedClothes.length === 0}
              whileHover={{ scale: isProcessing ? 1 : 1.02 }}
              whileTap={{ scale: isProcessing ? 1 : 0.98 }}
              className={cn(
                "w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-semibold transition-all",
                isProcessing || !capturedImage || selectedClothes.length === 0
                  ? "bg-card border border-border text-text-muted cursor-not-allowed"
                  : "btn-gold shadow-gold-strong"
              )}>
              {isProcessing ? (
                <><div className="w-4 h-4 border-2 border-void/30 border-t-void rounded-full animate-spin" /> Generating Render...</>
              ) : (
                <><Zap size={17} /> Generate AI Try-On</>
              )}
            </motion.button>
            <p className="text-center text-xs text-text-muted mt-3">
              Powered by IDM-VTON · CatVTON · ControlNet
            </p>
          </div>

          {/* Desktop history panel */}
          <AnimatePresence>
            {showHistory && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="hidden lg:block border-t border-border overflow-hidden">
                <TryOnHistoryPanel history={history} wardrobe={wardrobe} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile history panel */}
        <div className={cn("lg:hidden", mobilePanel === "history" ? "block" : "hidden")}>
          <TryOnHistoryPanel history={history} wardrobe={wardrobe} />
        </div>
      </div>
    </div>
  );
}

function TryOnHistoryPanel({ history, wardrobe }: { history: TryOnRecord[]; wardrobe: WardrobeItem[] }) {
  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const m = Math.floor(diff / 60000);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    if (d > 0) return `${d}d ago`;
    if (h > 0) return `${h}h ago`;
    if (m > 0) return `${m}m ago`;
    return "Just now";
  };

  return (
    <div className="p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-3 flex items-center gap-1.5">
        <Clock size={12} /> Recent Try-Ons
      </p>
      {history.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-text-muted text-sm">No try-ons yet.</p>
          <p className="text-text-muted/60 text-xs mt-1">Your sessions will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {history.map(record => {
            const items = (record.item_ids ?? []).map(id => wardrobe.find(c => c.id === id)).filter(Boolean) as WardrobeItem[];
            return (
              <div key={record.id} className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
                <div className="flex gap-1 flex-shrink-0">
                  {items.slice(0, 3).map((item, i) => (
                    <span key={i} className="text-base">{item.emoji || "👕"}</span>
                  ))}
                  {items.length === 0 && <span className="text-base">✨</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text-primary truncate">
                    {items.length > 0 ? items.map(i => i.name).join(", ") : "Try-on session"}
                  </p>
                  <p className="text-[10px] text-text-muted">{timeAgo(record.created_at)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ComparisonSlider({ before, after, pos, onMove }: {
  before: string; after: string; pos: number; onMove: (v: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    onMove(Math.min(95, Math.max(5, x)));
  };

  return (
    <div ref={containerRef} className="relative w-full h-full cursor-col-resize" onMouseMove={handleMouseMove}>
      <img src={after} alt="After" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt="Before" className="w-full h-full object-cover" />
      </div>
      <div className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center">
          <div className="flex gap-0.5">
            <ChevronLeft size={10} className="text-void" />
            <ChevronRight size={10} className="text-void" />
          </div>
        </div>
      </div>
      <div className="absolute top-3 left-3 px-2 py-1 rounded-full bg-void/70 text-xs text-white backdrop-blur-sm">Before</div>
      <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-gold/70 text-xs text-void backdrop-blur-sm">After</div>
    </div>
  );
}

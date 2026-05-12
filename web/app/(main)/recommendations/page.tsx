"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RefreshCw, TrendingUp, Star, ChevronRight, Heart, Layers, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const STYLE_FILTERS = ["All", "Casual", "Formal", "Street", "Luxury", "Vintage", "Minimal"];
const SEASON_FILTERS = ["All Year", "Spring", "Summer", "Fall", "Winter"];

const RECOMMENDATIONS = [
  {
    id: "r1", title: "Coastal Linen Sunday", match: 98, style: "Casual",
    season: "Summer", reason: "Based on your love of minimalist pieces and warm tones",
    pieces: ["Linen Shirt", "Wide Chinos", "Woven Loafers", "Straw Hat"],
    emojis: ["👔", "👖", "👟", "🎩"], colors: ["#F5E6D3", "#D9C5A7", "#C4A882", "#8B7355"],
    tags: ["Breathable", "Holiday", "Effortless"],
  },
  {
    id: "r2", title: "Urban Night Edit", match: 94, style: "Street",
    season: "All Year", reason: "Your most-worn items suggest you gravitate toward dark monochrome",
    pieces: ["Black Hoodie", "Dark Cargo Pants", "Chunky Boots", "Silver Chain"],
    emojis: ["🧥", "👖", "🥾", "📿"], colors: ["#1A1A1A", "#2D2D2D", "#3D3D3D", "#C0C0C0"],
    tags: ["After Dark", "Bold", "Layered"],
  },
  {
    id: "r3", title: "Tokyo Street Minimal", match: 91, style: "Minimal",
    season: "Spring", reason: "Inspired by your bookmarked editorial looks",
    pieces: ["White Tee", "Balloon Pants", "Platform Sneakers", "Bucket Hat"],
    emojis: ["👕", "👖", "👟", "🪣"], colors: ["#F5F5F0", "#E8E8E0", "#D4D4CC", "#B8B8B0"],
    tags: ["Clean", "Architectural", "Futuristic"],
  },
  {
    id: "r4", title: "Smart Casual Friday", match: 89, style: "Formal",
    season: "All Year", reason: "Perfect middle ground for your office wardrobe",
    pieces: ["Oxford Shirt", "Tailored Chinos", "Derby Shoes", "Minimal Watch"],
    emojis: ["👔", "👖", "👞", "⌚"], colors: ["#E8E4DC", "#8B7355", "#4A3728", "#1C1C1C"],
    tags: ["Versatile", "Professional", "Polished"],
  },
  {
    id: "r5", title: "Vintage Americana", match: 86, style: "Vintage",
    season: "Fall", reason: "Trending combination matching your retro pieces",
    pieces: ["Flannel Shirt", "Straight Jeans", "Work Boots", "Baseball Cap"],
    emojis: ["🧣", "👖", "🥾", "🧢"], colors: ["#8B3A3A", "#4A6FA5", "#5C4033", "#2C2C2C"],
    tags: ["Nostalgic", "Rugged", "American"],
  },
  {
    id: "r6", title: "Parisian Luxe", match: 83, style: "Luxury",
    season: "Winter", reason: "Elevated basics inspired by your recent saves",
    pieces: ["Camel Coat", "Cashmere Roll-neck", "Slim Trousers", "Leather Gloves"],
    emojis: ["🧥", "👔", "👖", "🧤"], colors: ["#C19A6B", "#F5F0E8", "#2C2C2C", "#3D1A0A"],
    tags: ["Timeless", "Sophisticated", "Investment"],
  },
];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function RecommendationsPage() {
  const [styleFilter, setStyleFilter] = useState("All");
  const [seasonFilter, setSeasonFilter] = useState("All Year");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const filtered = RECOMMENDATIONS.filter((r) => {
    const matchStyle = styleFilter === "All" || r.style === styleFilter;
    const matchSeason = seasonFilter === "All Year" || r.season === seasonFilter || r.season === "All Year";
    return matchStyle && matchSeason;
  });

  const refresh = async () => {
    setIsRefreshing(true);
    await new Promise((r) => setTimeout(r, 2000));
    setIsRefreshing(false);
    toast.success("Fresh AI recommendations generated!");
  };

  const toggleLike = (id: string) =>
    setLikedIds((p) => p.includes(id) ? p.filter((i) => i !== id) : [...p, id]);

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-6 py-4"
        style={{ background: "rgba(8,8,16,0.9)", backdropFilter: "blur(20px)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text-primary">AI Picks</h1>
            <p className="text-xs text-text-muted">Personalised for your style DNA</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={refresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-text-secondary text-sm hover:border-border-strong hover:text-text-primary transition-all"
          >
            <RefreshCw size={14} className={cn(isRefreshing && "animate-spin")} />
            {isRefreshing ? "Generating..." : "Refresh"}
          </motion.button>
        </div>

        {/* Style Filter */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-2">
          {STYLE_FILTERS.map((f) => (
            <button key={f} onClick={() => setStyleFilter(f)}
              className={cn("flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                styleFilter === f ? "bg-gold text-void" : "border border-border text-text-muted hover:text-text-secondary")}>
              {f}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {SEASON_FILTERS.map((f) => (
            <button key={f} onClick={() => setSeasonFilter(f)}
              className={cn("flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                seasonFilter === f ? "bg-violet/80 text-white" : "border border-border text-text-muted hover:text-text-secondary")}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* AI Processing Banner */}
      {isRefreshing && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
          className="mx-6 mt-4 rounded-2xl border border-violet/20 bg-violet/5 p-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-t-violet border-violet/20 animate-spin flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-violet-light">Generating personalized recommendations</p>
            <p className="text-xs text-text-muted">Analysing your wardrobe, style history & trending combinations…</p>
          </div>
        </motion.div>
      )}

      {/* Cards */}
      <div className="p-6">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((rec) => (
              <motion.div key={rec.id} variants={fadeUp} layout whileHover={{ y: -5 }}
                className="group card-hover rounded-3xl overflow-hidden cursor-pointer">
                {/* Color Palette Preview */}
                <div className="relative h-48 flex items-center justify-center overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${rec.colors[0]}33 0%, ${rec.colors[1]}22 50%, ${rec.colors[2]}11 100%)` }}>
                  <div className="flex gap-3">
                    {rec.emojis.map((emoji, i) => (
                      <motion.div key={i}
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
                        className="w-14 h-14 rounded-2xl border border-border flex items-center justify-center text-3xl"
                        style={{ background: rec.colors[i] + "33" }}>
                        {emoji}
                      </motion.div>
                    ))}
                  </div>

                  {/* Match Score */}
                  <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-void/70 backdrop-blur-sm border border-border-strong">
                    <Star size={11} className="text-gold fill-gold" />
                    <span className="text-xs font-bold text-gold">{rec.match}%</span>
                  </div>

                  {/* Like */}
                  <motion.button
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => { e.stopPropagation(); toggleLike(rec.id); }}
                    className="absolute top-4 left-4 w-8 h-8 rounded-full bg-void/70 backdrop-blur-sm border border-border-strong flex items-center justify-center"
                  >
                    <Heart size={13} className={cn(likedIds.includes(rec.id) ? "text-red-400 fill-red-400" : "text-text-muted")} />
                  </motion.button>
                </div>

                {/* Info */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-display text-lg font-bold text-text-primary">{rec.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/10 text-gold font-medium">{rec.style}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-text-muted">{rec.season}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-text-muted mb-3 leading-relaxed">{rec.reason}</p>

                  {/* Pieces */}
                  <div className="space-y-1.5 mb-4">
                    {rec.pieces.map((piece, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: rec.colors[i] || rec.colors[0] }} />
                        <span className="text-xs text-text-secondary">{piece}</span>
                      </div>
                    ))}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {rec.tags.map((tag) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-border text-text-muted">{tag}</span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className="flex-1 py-2.5 rounded-xl border border-border text-xs font-medium text-text-secondary hover:border-border-strong hover:text-text-primary transition-all flex items-center justify-center gap-1.5">
                      <Layers size={12} /> Build Outfit
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className="flex-1 btn-gold py-2.5 text-xs flex items-center justify-center gap-1.5">
                      <Sparkles size={12} /> Try On
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

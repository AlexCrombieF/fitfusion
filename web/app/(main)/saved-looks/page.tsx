"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Download, Share2, Trash2, Grid2X2, LayoutList, Filter, Sparkles } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const SAVED_LOOKS = [
  { id: "1", title: "Summer Linen Set", date: "2026-05-10", likes: 142, items: ["White Shirt", "Beige Chinos", "Air Force 1"], tags: ["Casual", "Summer"], image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80" },
  { id: "2", title: "Night Out Noir", date: "2026-05-08", likes: 89, items: ["Black Turtleneck", "Dark Jeans", "Chelsea Boots"], tags: ["Evening", "Minimal"], image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=80" },
  { id: "3", title: "Editorial Grey", date: "2026-05-05", likes: 203, items: ["Grey Hoodie", "Wide Trousers", "Sneakers"], tags: ["Street", "Editorial"], image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80" },
  { id: "4", title: "Coastal Escape", date: "2026-05-03", likes: 67, items: ["Linen Shirt", "Shorts", "Sandals"], tags: ["Vacation", "Relaxed"], image: "https://images.unsplash.com/photo-1550614000-4895a10e1bfd?w=600&q=80" },
  { id: "5", title: "Business Forward", date: "2026-04-28", likes: 178, items: ["Blazer", "Oxford Shirt", "Trousers"], tags: ["Formal", "Work"], image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80" },
  { id: "6", title: "Weekend Layers", date: "2026-04-25", likes: 95, items: ["Denim Jacket", "Crewneck", "Joggers"], tags: ["Casual", "Layering"], image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80" },
];

export default function SavedLooksPage() {
  const [looks, setLooks] = useState(SAVED_LOOKS);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeFilter, setActiveFilter] = useState("All");

  const tags = ["All", ...Array.from(new Set(looks.flatMap((l) => l.tags)))];

  const filtered = activeFilter === "All" ? looks : looks.filter((l) => l.tags.includes(activeFilter));

  const deleteLook = (id: string) => {
    setLooks((p) => p.filter((l) => l.id !== id));
    toast.success("Look removed");
  };

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-6 py-4"
        style={{ background: "rgba(8,8,16,0.9)", backdropFilter: "blur(20px)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text-primary">Saved Looks</h1>
            <p className="text-xs text-text-muted">{filtered.length} outfits saved</p>
          </div>
          <button
            onClick={() => setViewMode(v => v === "grid" ? "list" : "grid")}
            className="p-2 rounded-xl border border-border text-text-muted hover:text-text-secondary transition-all"
          >
            {viewMode === "grid" ? <LayoutList size={16} /> : <Grid2X2 size={16} />}
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveFilter(tag)}
              className={cn(
                "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                activeFilter === tag
                  ? "bg-gold text-void"
                  : "border border-border text-text-muted hover:border-border-strong hover:text-text-secondary"
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        <motion.div
          layout
          className={cn(
            viewMode === "grid"
              ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5"
              : "space-y-4"
          )}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((look) =>
              viewMode === "grid" ? (
                <motion.div
                  key={look.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ y: -5 }}
                  className="group relative rounded-2xl overflow-hidden border border-border hover:border-border-strong transition-all cursor-pointer"
                >
                  <div className="relative aspect-[3/4] bg-card">
                    <Image src={look.image} alt={look.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 768px) 50vw, 25vw" />
                    <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/20 to-transparent" />

                    {/* Hover Actions */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {[{ icon: Download, action: () => toast.success("Downloading...") },
                        { icon: Share2, action: () => toast.success("Share link copied!") },
                        { icon: Trash2, action: () => deleteLook(look.id) }].map(({ icon: Icon, action }, i) => (
                        <motion.button key={i} whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }} onClick={action}
                          className="w-8 h-8 rounded-full bg-void/70 backdrop-blur-sm flex items-center justify-center border border-border-strong hover:border-gold/30 transition-all">
                          <Icon size={12} className="text-text-secondary" />
                        </motion.button>
                      ))}
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="font-semibold text-text-primary text-sm">{look.title}</p>
                      <div className="flex items-center justify-between mt-1">
                        <div className="flex gap-1">
                          {look.tags.map((tag) => (
                            <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-text-secondary">{tag}</span>
                          ))}
                        </div>
                        <div className="flex items-center gap-1 text-text-muted">
                          <Heart size={10} className="fill-red-400 text-red-400" />
                          <span className="text-[10px]">{look.likes}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={look.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center gap-4 p-4 card-hover rounded-2xl"
                >
                  <div className="relative w-20 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <Image src={look.image} alt={look.title} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary">{look.title}</p>
                    <p className="text-xs text-text-muted mb-2">{look.date}</p>
                    <p className="text-xs text-text-secondary truncate">{look.items.join(" · ")}</p>
                    <div className="flex gap-1 mt-2">
                      {look.tags.map((tag) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-text-muted">{tag}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => toast.success("Downloading...")} className="p-2 rounded-xl border border-border text-text-muted hover:border-border-strong transition-all">
                      <Download size={13} />
                    </button>
                    <button onClick={() => toast.success("Share link copied!")} className="p-2 rounded-xl border border-border text-text-muted hover:border-border-strong transition-all">
                      <Share2 size={13} />
                    </button>
                    <button onClick={() => deleteLook(look.id)} className="p-2 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

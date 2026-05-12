"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Sparkles, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ClothingItem } from "@/lib/api";

interface ClothingCardProps {
  item: ClothingItem;
  isSelected?: boolean;
  onSelect?: () => void;
  onFavorite?: () => void;
  onDelete?: () => void;
  onTryOn?: () => void;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "w-28",
  md: "w-40",
  lg: "w-52",
};

export function ClothingCard({
  item,
  isSelected = false,
  onSelect,
  onFavorite,
  onDelete,
  onTryOn,
  size = "md",
}: ClothingCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.div
      layout
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      onClick={onSelect}
      className={cn(
        "group relative rounded-2xl overflow-hidden border cursor-pointer transition-all duration-200",
        isSelected
          ? "border-gold/60 ring-2 ring-gold/20 shadow-gold"
          : "border-border hover:border-border-strong",
        sizeMap[size]
      )}
    >
      {/* Image / Preview */}
      <div className="relative aspect-square bg-card">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-5xl"
            style={{ background: item.colors[0] ? `${item.colors[0]}22` : "rgba(255,255,255,0.03)" }}
          >
            {categoryEmoji(item.category)}
          </div>
        )}

        {/* Selection indicator */}
        {isSelected && (
          <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-gold flex items-center justify-center shadow-gold">
            <div className="w-2 h-2 rounded-full bg-void" />
          </div>
        )}

        {/* Hover actions */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.stopPropagation(); onFavorite?.(); }}
            className="w-7 h-7 rounded-full bg-void/70 backdrop-blur-sm border border-border-strong flex items-center justify-center"
          >
            <Heart
              size={12}
              className={cn(item.isFavorite ? "text-red-400 fill-red-400" : "text-text-muted")}
            />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.stopPropagation(); onTryOn?.(); }}
            className="w-7 h-7 rounded-full bg-gold/80 backdrop-blur-sm flex items-center justify-center"
          >
            <Sparkles size={11} className="text-void" />
          </motion.button>
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); setMenuOpen((p) => !p); }}
              className="w-7 h-7 rounded-full bg-void/70 backdrop-blur-sm border border-border-strong flex items-center justify-center"
            >
              <MoreVertical size={11} className="text-text-muted" />
            </motion.button>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute right-0 top-8 w-32 glass-strong rounded-xl overflow-hidden z-20 shadow-card"
                onClick={(e) => e.stopPropagation()}
              >
                <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-text-secondary hover:bg-white/5 transition-colors">
                  <Pencil size={11} /> Edit
                </button>
                <button
                  onClick={() => { onDelete?.(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 size={11} /> Delete
                </button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Color swatches */}
        {item.colors.length > 0 && (
          <div className="absolute bottom-2 left-2 flex gap-1">
            {item.colors.slice(0, 4).map((c) => (
              <div
                key={c}
                className="w-3 h-3 rounded-full border border-black/20 shadow-sm"
                style={{ background: c }}
                title={c}
              />
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-xs font-semibold text-text-primary truncate">{item.name}</p>
        <div className="flex items-center justify-between mt-0.5">
          <p className="text-[10px] text-text-muted">{item.brand || item.category}</p>
          {item.style && (
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/5 text-text-muted">{item.style}</span>
          )}
        </div>
        {item.tags.length > 0 && (
          <div className="flex gap-1 mt-1.5 flex-wrap">
            {item.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full border border-border text-text-muted">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function categoryEmoji(category: string): string {
  const map: Record<string, string> = {
    Tops: "👕", Bottoms: "👖", Outerwear: "🧥", Footwear: "👟",
    Accessories: "💍", Dresses: "👗", Activewear: "🏃", Swimwear: "🩱",
  };
  return map[category] ?? "👔";
}

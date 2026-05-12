"use client";

import { useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ClothingItem } from "@/lib/api";

interface TryOnCanvasProps {
  personImageUrl: string | null;
  resultImageUrl: string | null;
  selectedItems: ClothingItem[];
  isProcessing: boolean;
  processingStage?: string;
  className?: string;
}

const STAGES = ["Segmenting body", "Mapping pose", "Warping clothing", "Diffusion rendering", "Upscaling"];

export function TryOnCanvas({
  personImageUrl,
  resultImageUrl,
  selectedItems,
  isProcessing,
  processingStage,
  className,
}: TryOnCanvasProps) {
  const stageIndex = STAGES.indexOf(processingStage ?? "");

  if (!personImageUrl && !resultImageUrl) {
    return (
      <div className={cn(
        "flex flex-col items-center justify-center h-full min-h-[400px] text-center bg-card rounded-2xl border border-border",
        className
      )}>
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="w-20 h-20 rounded-3xl bg-gold/10 border border-gold/20 flex items-center justify-center mb-5"
        >
          <Sparkles size={28} className="text-gold" />
        </motion.div>
        <h3 className="font-display text-2xl font-bold text-text-primary mb-2">Start Your Try-On</h3>
        <p className="text-text-secondary text-sm max-w-xs leading-relaxed">
          Upload a full-body photo or use your camera to begin. Then select clothing items to try on.
        </p>
        <div className="flex flex-wrap gap-2 justify-center mt-5">
          {["Full body visible", "Good lighting", "Plain background preferred"].map((t) => (
            <span key={t} className="text-[10px] px-2.5 py-1 rounded-full bg-white/5 text-text-muted border border-border">
              ✓ {t}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative rounded-2xl overflow-hidden border border-border bg-card", className)}>
      {/* Person image */}
      {personImageUrl && !resultImageUrl && (
        <img
          src={personImageUrl}
          alt="Your photo"
          className="w-full h-full object-cover"
          style={{ minHeight: 400 }}
        />
      )}

      {/* Result image */}
      {resultImageUrl && (
        <>
          <img
            src={resultImageUrl}
            alt="Try-on result"
            className="w-full h-full object-cover"
            style={{ minHeight: 400 }}
          />
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-void/80 backdrop-blur-md border border-gold/30">
            <CheckCircle2 size={12} className="text-gold" />
            <span className="text-xs font-semibold text-gold">AI Render</span>
          </div>

          {/* Selected clothing overlay badges */}
          <div className="absolute bottom-3 left-3 flex gap-1.5">
            {selectedItems.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="w-8 h-8 rounded-xl bg-void/70 backdrop-blur-sm border border-border-strong flex items-center justify-center text-base"
                title={item.name}
              >
                {categoryEmoji(item.category)}
              </div>
            ))}
            {selectedItems.length > 4 && (
              <div className="w-8 h-8 rounded-xl bg-void/70 backdrop-blur-sm border border-border-strong flex items-center justify-center text-xs text-text-muted">
                +{selectedItems.length - 4}
              </div>
            )}
          </div>
        </>
      )}

      {/* Processing overlay */}
      {isProcessing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-void/85 backdrop-blur-sm flex flex-col items-center justify-center p-6"
        >
          <div className="relative mb-5">
            <div className="w-20 h-20 rounded-full border-2 border-gold/10 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-transparent border-t-gold"
              />
            </div>
            <Sparkles className="absolute inset-0 m-auto text-gold w-7 h-7 animate-pulse" />
          </div>

          <p className="font-display text-xl font-bold text-text-primary mb-1">AI Rendering…</p>
          <p className="text-text-secondary text-sm mb-6 text-center max-w-xs">
            {processingStage ?? "Applying clothes and refining with diffusion AI"}
          </p>

          {/* Stage progress */}
          <div className="w-full max-w-xs space-y-2">
            {STAGES.map((stage, i) => {
              const done = i < stageIndex;
              const active = i === stageIndex;
              return (
                <div key={stage} className="flex items-center gap-2.5">
                  <div className={cn(
                    "w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-all",
                    done ? "bg-gold" : active ? "bg-gold/30 ring-2 ring-gold/40" : "bg-white/5"
                  )}>
                    {done && <div className="w-1.5 h-1.5 rounded-full bg-void" />}
                    {active && (
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="w-1.5 h-1.5 rounded-full bg-gold"
                      />
                    )}
                  </div>
                  <span className={cn(
                    "text-xs transition-colors",
                    done ? "text-gold" : active ? "text-text-primary" : "text-text-muted"
                  )}>
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function categoryEmoji(cat: string) {
  const m: Record<string, string> = {
    Tops: "👕", Bottoms: "👖", Outerwear: "🧥", Footwear: "👟",
    Accessories: "💍", Dresses: "👗",
  };
  return m[cat] ?? "👔";
}

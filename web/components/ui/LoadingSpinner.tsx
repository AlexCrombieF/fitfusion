"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

const sizeMap = { sm: "w-6 h-6", md: "w-12 h-12", lg: "w-20 h-20" };

export function LoadingSpinner({ size = "md", label, className }: LoadingSpinnerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className={cn("relative", sizeMap[size])}>
        <div className="absolute inset-0 rounded-full border-2 border-gold/10" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className={cn("absolute inset-0 rounded-full border-2 border-transparent border-t-gold", sizeMap[size])}
        />
        {size === "lg" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-gold animate-pulse" />
          </div>
        )}
      </div>
      {label && <p className="text-sm text-text-secondary">{label}</p>}
    </div>
  );
}

export function PageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <LoadingSpinner size="lg" label={label} />
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("relative rounded-2xl bg-card border border-border overflow-hidden", className)}>
      <div className="absolute inset-0">
        <motion.div
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/5 to-transparent"
        />
      </div>
    </div>
  );
}

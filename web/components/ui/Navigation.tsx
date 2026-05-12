"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Camera, Grid3X3, Layers, Heart, Lightbulb,
  Settings, LogOut, ChevronRight, Zap, User,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", icon: Sparkles, label: "Home Feed" },
  { href: "/try-on", icon: Camera, label: "Try On" },
  { href: "/wardrobe", icon: Grid3X3, label: "Wardrobe" },
  { href: "/outfit-builder", icon: Layers, label: "Outfit Builder" },
  { href: "/saved-looks", icon: Heart, label: "Saved Looks" },
  { href: "/recommendations", icon: Lightbulb, label: "AI Picks" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 bg-surface border-r border-border z-40">
        {/* Logo */}
        <div className="px-6 py-7 border-b border-border">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-gold flex items-center justify-center shadow-gold">
              <Zap size={16} className="text-void" />
            </div>
            <span className="font-display text-xl font-bold text-text-primary tracking-tight">
              FitFusion
            </span>
          </Link>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href;
            return (
              <Link key={href} href={href}>
                <motion.div
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                    isActive
                      ? "bg-gold/10 text-gold"
                      : "text-text-secondary hover:text-text-primary hover:bg-white/5"
                  )}
                >
                  <Icon size={18} className={isActive ? "text-gold" : ""} />
                  <span className="text-sm font-medium">{label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-gold"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Try On CTA */}
        <div className="px-3 py-2">
          <Link href="/try-on">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full btn-gold text-sm flex items-center justify-center gap-2"
            >
              <Camera size={15} />
              Start Try-On
            </motion.button>
          </Link>
        </div>

        {/* User */}
        <div className="px-3 py-4 border-t border-border space-y-1">
          <Link href="/settings">
            <div className={cn("nav-link text-sm", pathname === "/settings" && "nav-link-active")}>
              <Settings size={16} />
              Settings
            </div>
          </Link>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-gold flex items-center justify-center">
              <User size={14} className="text-void" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-text-primary truncate">Alex Rivera</p>
              <p className="text-xs text-text-muted truncate">Premium</p>
            </div>
            <ChevronRight size={14} className="text-text-muted" />
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border"
        style={{ background: "rgba(15,15,26,0.92)", backdropFilter: "blur(20px)" }}>
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.slice(0, 5).map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href;
            return (
              <Link key={href} href={href} className="flex flex-col items-center gap-1 px-3 py-1">
                <div className={cn(
                  "p-2 rounded-xl transition-all duration-200",
                  isActive ? "bg-gold/15" : "hover:bg-white/5"
                )}>
                  <Icon size={20} className={isActive ? "text-gold" : "text-text-secondary"} />
                </div>
                <span className={cn("text-[10px] font-medium", isActive ? "text-gold" : "text-text-muted")}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

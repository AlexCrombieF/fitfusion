"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles, Camera, Grid3X3, Layers, Heart, Lightbulb,
  Settings, User, ShieldCheck, LogOut, Search, MoreHorizontal, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const NAV_ITEMS = [
  { href: "/", icon: Sparkles, label: "Home" },
  { href: "/try-on", icon: Camera, label: "Try On" },
  { href: "/wardrobe", icon: Grid3X3, label: "Wardrobe" },
  { href: "/outfit-builder", icon: Layers, label: "Outfit Builder" },
  { href: "/saved-looks", icon: Heart, label: "Saved Looks" },
  { href: "/recommendations", icon: Lightbulb, label: "AI Picks" },
  { href: "/search", icon: Search, label: "Search" },
];

const MOBILE_NAV = [
  { href: "/", icon: Sparkles, label: "Home" },
  { href: "/wardrobe", icon: Grid3X3, label: "Wardrobe" },
  { href: "/try-on", icon: Camera, label: "Try On" },
  { href: "/settings", icon: Settings, label: "Me" },
];

const MORE_ITEMS = [
  { href: "/outfit-builder", icon: Layers, label: "Outfit Builder" },
  { href: "/saved-looks", icon: Heart, label: "Saved Looks" },
  { href: "/recommendations", icon: Lightbulb, label: "AI Picks" },
  { href: "/search", icon: Search, label: "Search" },
];

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        supabase
          .from("profiles")
          .select("is_admin")
          .eq("id", user.id)
          .single()
          .then(({ data }) => setIsAdmin((data as { is_admin: boolean } | null)?.is_admin ?? false));
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const displayName = user?.user_metadata?.full_name
    ?? user?.user_metadata?.name
    ?? user?.email?.split("@")[0]
    ?? "Guest";

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-60 border-r border-border z-40"
        style={{ background: "var(--bg-nav)" }}>

        {/* Logo */}
        <div className="px-5 py-4 border-b border-border">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center"
              style={{ background: "#0A0818" }}>
              <img src="/logo.png" alt="FitFusion" className="w-full h-full object-contain"
                onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
            </div>
            <span className="text-base font-semibold text-text-primary tracking-tight">FitFusion</span>
          </Link>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link key={href} href={href}>
                <div className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-100",
                  isActive
                    ? "bg-[#A855F7]/12 text-[#C084FC]"
                    : "text-text-secondary hover:text-text-primary hover:bg-white/[0.04]"
                )}>
                  <Icon size={16} />
                  <span>{label}</span>
                  {isActive && (
                    <div className="ml-auto w-1 h-4 rounded-full bg-[#A855F7]" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Try On CTA */}
        <div className="px-2 pb-2">
          <Link href="/try-on" className="btn-gold w-full gap-2">
            <Camera size={14} />
            Start Try-On
          </Link>
        </div>

        {/* User section */}
        <div className="px-2 py-3 border-t border-border space-y-0.5">
          {isAdmin && (
            <Link href="/admin">
              <div className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                pathname === "/admin"
                  ? "bg-amber-400/10 text-amber-400"
                  : "text-amber-400/70 hover:bg-amber-400/8 hover:text-amber-400"
              )}>
                <ShieldCheck size={16} />
                <span>Admin</span>
              </div>
            </Link>
          )}
          <Link href="/settings">
            <div className={cn(
              "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              pathname === "/settings"
                ? "bg-[#A855F7]/12 text-[#C084FC]"
                : "text-text-secondary hover:text-text-primary hover:bg-white/[0.04]"
            )}>
              <Settings size={16} />
              Settings
            </div>
          </Link>

          {/* User row + sign out */}
          <div className="flex items-center gap-2 px-3 py-2 mt-1">
            <div className="w-7 h-7 rounded-md bg-[#A855F7]/20 border border-[#A855F7]/20 flex items-center justify-center flex-shrink-0">
              <User size={13} className="text-[#C084FC]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-text-primary truncate leading-tight">{displayName}</p>
              <p className="text-[10px] text-text-muted truncate">{user?.email ?? ""}</p>
            </div>
            <button onClick={signOut} className="p-1 rounded hover:bg-white/[0.06] text-text-muted hover:text-text-secondary transition-colors flex-shrink-0" title="Sign out">
              <LogOut size={13} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile Bottom Nav ── */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border"
        style={{
          background: "rgba(9,9,20,0.97)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="flex items-stretch justify-around px-1 landscape-compact">
          {MOBILE_NAV.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2 min-h-[52px] landscape-compact"
              >
                <div className={cn(
                  "w-10 h-7 flex items-center justify-center rounded-md transition-colors duration-100",
                  isActive ? "bg-[#A855F7]/15" : ""
                )}>
                  <Icon
                    size={20}
                    className={isActive ? "text-[#A855F7]" : "text-text-secondary"}
                    strokeWidth={isActive ? 2 : 1.75}
                  />
                </div>
                <span className={cn(
                  "text-[10px] font-medium tracking-tight landscape-hide",
                  isActive ? "text-[#A855F7]" : "text-text-muted"
                )}>
                  {label}
                </span>
              </Link>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setShowMore(true)}
            className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2 min-h-[52px] landscape-compact"
          >
            <div className={cn(
              "w-10 h-7 flex items-center justify-center rounded-md transition-colors duration-100",
              showMore ? "bg-[#A855F7]/15" : ""
            )}>
              <MoreHorizontal
                size={20}
                className={showMore ? "text-[#A855F7]" : "text-text-secondary"}
                strokeWidth={showMore ? 2 : 1.75}
              />
            </div>
            <span className={cn(
              "text-[10px] font-medium tracking-tight landscape-hide",
              showMore ? "text-[#A855F7]" : "text-text-muted"
            )}>
              More
            </span>
          </button>
        </div>
      </nav>

      {/* ── More Bottom Sheet ── */}
      <AnimatePresence>
        {showMore && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowMore(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl border-t border-white/[0.08] p-5 pb-10"
              style={{ background: "var(--bg-nav)" }}
            >
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm font-semibold text-text-primary">More</p>
                <button onClick={() => setShowMore(false)} className="p-1.5 rounded-full hover:bg-white/5 text-text-muted transition-colors">
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {MORE_ITEMS.map(({ href, icon: Icon, label }) => {
                  const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
                  return (
                    <Link key={href} href={href} onClick={() => setShowMore(false)}>
                      <div className={cn(
                        "flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-all",
                        isActive
                          ? "bg-[#A855F7]/12 border-[#A855F7]/25 text-[#C084FC]"
                          : "border-white/[0.06] text-text-secondary hover:border-[rgba(139,92,246,0.2)] hover:text-text-primary"
                      )} style={{ background: isActive ? undefined : "rgba(255,255,255,0.025)" }}>
                        <Icon size={18} strokeWidth={1.75} />
                        <span className="text-sm font-medium">{label}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {isAdmin && (
                <Link href="/admin" onClick={() => setShowMore(false)}>
                  <div className={cn(
                    "flex items-center gap-3 px-4 py-3.5 rounded-2xl border mt-3 transition-all",
                    pathname === "/admin"
                      ? "bg-amber-400/10 border-amber-400/25 text-amber-400"
                      : "border-white/[0.06] text-amber-400/70 hover:bg-amber-400/8"
                  )} style={{ background: pathname === "/admin" ? undefined : "rgba(255,255,255,0.025)" }}>
                    <ShieldCheck size={18} strokeWidth={1.75} />
                    <span className="text-sm font-medium">Admin</span>
                  </div>
                </Link>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

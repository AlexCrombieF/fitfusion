"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RefreshCw, Heart, User, Copy, TrendingUp, Zap, ArrowRight, Wand2, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

const GAP_SUGGESTIONS: Record<string, { emoji: string; label: string; styles: string[] }> = {
  Tops:        { emoji: "👕", label: "Add a versatile top",       styles: ["Minimalist white tee", "Classic Oxford shirt", "Knit crewneck"] },
  Bottoms:     { emoji: "👖", label: "Round out your bottoms",    styles: ["Slim chinos", "Straight-leg jeans", "Tailored trousers"] },
  Footwear:    { emoji: "👟", label: "Complete with footwear",    styles: ["Clean white sneakers", "Leather loafers", "Chelsea boots"] },
  Outerwear:   { emoji: "🧥", label: "Layer up",                  styles: ["Trench coat", "Denim jacket", "Wool overcoat"] },
  Accessories: { emoji: "⌚", label: "Elevate with accessories",  styles: ["Minimalist watch", "Leather belt", "Canvas tote"] },
  Dresses:     { emoji: "👗", label: "Add a dress",               styles: ["Midi slip dress", "Wrap dress", "Shirt dress"] },
};

type Look = {
  id: string;
  title: string;
  image_url: string | null;
  tags: string[];
  likes: number;
  user_name: string | null;
  user_avatar: string | null;
};

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  color: string;
  brand?: string;
};

type OutfitPick = {
  title: string;
  occasion: string;
  vibe: string;
  tip: string;
  items: WardrobeItem[];
  missingCategories: string[];
};

type Section = "trending" | "foryou" | "gaps" | "aipicks";

const STYLE_FILTERS = ["All", "Casual", "Streetwear", "Formal", "Athleisure", "Minimalist", "Bohemian", "Vintage", "Luxury"];
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.38 } } };

function buildOutfits(items: WardrobeItem[], offset = 0): OutfitPick[] {
  if (items.length === 0) return [];

  const byCategory: Record<string, WardrobeItem[]> = {};
  items.forEach(item => {
    if (!byCategory[item.category]) byCategory[item.category] = [];
    byCategory[item.category].push(item);
  });

  const get = (cat: string, idx: number): WardrobeItem | null => {
    const arr = byCategory[cat];
    if (!arr || arr.length === 0) return null;
    return arr[(idx + offset) % arr.length];
  };

  const dress = get("Dresses", 0);

  const templates = [
    {
      title: "Everyday Essential",
      occasion: "Coffee runs, casual hangouts, quick errands",
      vibe: "Relaxed",
      tip: "Tuck in the front of your top to add shape without trying too hard.",
      picks: [get("Tops", 0), get("Bottoms", 0), get("Footwear", 0), get("Accessories", 0)],
      needs: ["Tops", "Bottoms", "Footwear"],
    },
    {
      title: "Smart Weekend",
      occasion: "Brunch, gallery visits, casual meetings",
      vibe: "Sharp",
      tip: "Roll your sleeves to the elbow — it reads smart-casual instantly.",
      picks: [get("Tops", 1) ?? get("Tops", 0), get("Bottoms", 1) ?? get("Bottoms", 0), get("Footwear", 0), get("Outerwear", 0)],
      needs: ["Tops", "Bottoms"],
    },
    {
      title: "Evening Ready",
      occasion: "Dinner out, drinks, date night",
      vibe: "Bold",
      tip: "One statement piece — a belt, earrings, or watch — elevates everything.",
      picks: [
        dress ?? get("Tops", 2) ?? get("Tops", 0),
        dress ? null : (get("Bottoms", 2) ?? get("Bottoms", 0)),
        get("Footwear", 1) ?? get("Footwear", 0),
        get("Accessories", 0),
      ],
      needs: ["Footwear"],
    },
    {
      title: "Layered Up",
      occasion: "Cooler days, commuting, outdoor events",
      vibe: "Cosy",
      tip: "Leave the outer layer open — letting it drape adds effortless texture.",
      picks: [get("Outerwear", 0), get("Tops", 0), get("Bottoms", 0), get("Footwear", 0)],
      needs: ["Outerwear", "Tops", "Bottoms"],
    },
  ];

  return templates.map(t => {
    const pickedItems = t.picks.filter(Boolean) as WardrobeItem[];
    const pickedCats = new Set(pickedItems.map(i => i.category));
    return {
      title: t.title,
      occasion: t.occasion,
      vibe: t.vibe,
      tip: t.tip,
      items: pickedItems,
      missingCategories: t.needs.filter(c => !pickedCats.has(c)),
    };
  });
}

export default function RecommendationsPage() {
  const supabase = createClient();

  const [trending, setTrending] = useState<Look[]>([]);
  const [forYou, setForYou] = useState<Look[]>([]);
  const [missingCategories, setMissingCategories] = useState<string[]>([]);
  const [stylePrefs, setStylePrefs] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [styleFilter, setStyleFilter] = useState("All");
  const [activeSection, setActiveSection] = useState<Section>("trending");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [outfitPicks, setOutfitPicks] = useState<OutfitPick[]>([]);
  const [shuffleOffset, setShuffleOffset] = useState(0);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    const uid = user?.id ?? null;
    setUserId(uid);

    const [trendingRes, profileRes, wardrobeRes, likedRes] = await Promise.all([
      supabase.from("saved_looks")
        .select("id, title, image_url, tags, likes, user_name, user_avatar")
        .eq("is_public", true)
        .order("likes", { ascending: false })
        .limit(20),
      uid
        ? supabase.from("profiles").select("style_preferences, body_type, size").eq("id", uid).single()
        : Promise.resolve({ data: null }),
      uid
        ? supabase.from("wardrobe_items").select("id, name, category, emoji, color, brand").eq("user_id", uid)
        : Promise.resolve({ data: [] }),
      uid
        ? supabase.from("look_likes").select("look_id").eq("user_id", uid)
        : Promise.resolve({ data: [] }),
    ]);

    const allLooks = (trendingRes.data as Look[]) ?? [];
    const profileData = profileRes.data as any;
    const prefs: string[] = profileData?.style_preferences ?? [];
    const wardrobeData = (wardrobeRes.data ?? []) as WardrobeItem[];
    const ownedCategories = new Set(wardrobeData.map(i => i.category));

    setStylePrefs(prefs);
    setWardrobeItems(wardrobeData);
    setOutfitPicks(buildOutfits(wardrobeData, 0));
    setTrending(allLooks);
    setLikedIds(new Set(((likedRes.data ?? []) as { look_id: string }[]).map(l => l.look_id)));

    if (prefs.length > 0) {
      const prefsLower = prefs.map(p => p.toLowerCase());
      const matched = allLooks.filter(l => l.tags.some(t => prefsLower.includes(t.toLowerCase())));
      setForYou(matched.length > 0 ? matched : allLooks.slice(0, 6));
    } else {
      setForYou(allLooks.slice(0, 6));
    }

    const allCategories = Object.keys(GAP_SUGGESTIONS);
    setMissingCategories(allCategories.filter(c => !ownedCategories.has(c)));

    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const refresh = async () => {
    setIsRefreshing(true);
    await load(true);
    setIsRefreshing(false);
    toast.success("Recommendations refreshed!");
  };

  const shuffle = () => {
    const next = shuffleOffset + 1;
    setShuffleOffset(next);
    setOutfitPicks(buildOutfits(wardrobeItems, next));
    toast.success("New combinations!");
  };

  const handleLike = async (lookId: string) => {
    if (!userId) { toast("Sign in to like looks", { icon: "✦" }); return; }
    const liked = likedIds.has(lookId);
    setLikedIds(prev => {
      const next = new Set(prev);
      liked ? next.delete(lookId) : next.add(lookId);
      return next;
    });
    setTrending(prev => prev.map(l => l.id === lookId ? { ...l, likes: l.likes + (liked ? -1 : 1) } : l));
    setForYou(prev => prev.map(l => l.id === lookId ? { ...l, likes: l.likes + (liked ? -1 : 1) } : l));
    try {
      await (supabase.rpc as any)("toggle_look_like", { p_look_id: lookId });
    } catch {
      setLikedIds(prev => { const next = new Set(prev); liked ? next.add(lookId) : next.delete(lookId); return next; });
    }
  };

  const filteredTrending = styleFilter === "All" ? trending
    : trending.filter(l => l.tags.some(t => t.toLowerCase() === styleFilter.toLowerCase()));
  const filteredForYou = styleFilter === "All" ? forYou
    : forYou.filter(l => l.tags.some(t => t.toLowerCase() === styleFilter.toLowerCase()));

  const activeLooks = activeSection === "trending" ? filteredTrending
    : activeSection === "foryou" ? filteredForYou
    : [];

  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] px-5 py-4"
        style={{ background: "var(--bg-header)", backdropFilter: "blur(20px)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-0.5">Discover</p>
            <h1 className="text-xl font-bold text-white tracking-tight">AI Picks</h1>
          </div>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={refresh} disabled={isRefreshing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 text-white/50 text-xs hover:border-white/20 hover:text-white/70 transition-all">
            <RefreshCw size={13} className={cn(isRefreshing && "animate-spin")} />
            {isRefreshing ? "Loading…" : "Refresh"}
          </motion.button>
        </div>

        {/* Section tabs */}
        <div className="flex gap-1 mb-3 overflow-x-auto no-scrollbar">
          {[
            { id: "trending" as Section, label: "Trending", icon: TrendingUp },
            { id: "foryou" as Section, label: stylePrefs.length ? "For You" : "Explore", icon: Sparkles },
            { id: "aipicks" as Section, label: "Smart Picks", icon: Wand2 },
            { id: "gaps" as Section, label: "Your Gaps", icon: Zap },
          ].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveSection(id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                activeSection === id
                  ? "bg-[#7C3AED]/15 text-[#C084FC] border border-[#7C3AED]/30"
                  : "text-white/40 hover:text-white/60 border border-transparent"
              )}>
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>

        {/* Style filter pills — only for community tabs */}
        {(activeSection === "trending" || activeSection === "foryou") && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {STYLE_FILTERS.map(f => (
              <button key={f} onClick={() => setStyleFilter(f)}
                className={cn(
                  "flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-medium transition-all border",
                  styleFilter === f
                    ? "bg-[#7C3AED] border-[#7C3AED] text-white"
                    : "border-white/10 text-white/40 hover:text-white/60 hover:border-white/20"
                )}>
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* For You banner */}
      {activeSection === "foryou" && stylePrefs.length > 0 && (
        <div className="mx-5 mt-4 rounded-2xl border border-[#7C3AED]/15 px-4 py-3 flex items-center gap-3"
          style={{ background: "rgba(124,58,237,0.07)" }}>
          <Sparkles size={14} className="text-[#A78BFA] flex-shrink-0" />
          <p className="text-xs text-white/50">
            Matched to your style:{" "}
            <span className="text-[#C084FC] font-medium">{stylePrefs.slice(0, 3).join(", ")}</span>
          </p>
          <Link href="/settings" className="ml-auto text-[10px] text-white/25 hover:text-white/50 transition-colors flex-shrink-0">
            Edit →
          </Link>
        </div>
      )}

      {/* Wardrobe Gaps section */}
      {activeSection === "gaps" && (
        <div className="p-5 space-y-3">
          {missingCategories.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 rounded-2xl border border-white/[0.06] flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(139,92,246,0.06)" }}>
                <Sparkles size={20} className="text-[#8B5CF6]/50" />
              </div>
              <p className="text-white/40 text-sm mb-2">Your wardrobe is well-rounded!</p>
              <p className="text-white/25 text-xs">All major categories are covered.</p>
            </div>
          ) : (
            <>
              <p className="text-xs text-white/30 mb-4">
                Categories missing from your wardrobe — add these to unlock more complete outfits.
              </p>
              <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
                {missingCategories.map(cat => {
                  const gap = GAP_SUGGESTIONS[cat];
                  if (!gap) return null;
                  return (
                    <motion.div key={cat} variants={fadeUp}
                      className="rounded-2xl border border-white/[0.07] p-5 flex items-start gap-4"
                      style={{ background: "var(--bg-card)" }}>
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ background: "rgba(139,92,246,0.1)" }}>
                        {gap.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold text-white">{gap.label}</p>
                          <span className="text-[10px] text-white/25 font-medium uppercase tracking-wide">{cat}</span>
                        </div>
                        <div className="space-y-1">
                          {gap.styles.map(s => (
                            <div key={s} className="flex items-center gap-2">
                              <div className="w-1 h-1 rounded-full bg-[#7C3AED]/50 flex-shrink-0" />
                              <span className="text-xs text-white/40">{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <Link href="/wardrobe" className="flex-shrink-0">
                        <button className="flex items-center gap-1 text-xs font-semibold text-[#C9A96E] hover:text-[#E2C99E] transition-colors mt-0.5">
                          Add <ArrowRight size={11} />
                        </button>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </>
          )}
        </div>
      )}

      {/* Smart Picks section */}
      {activeSection === "aipicks" && (
        <div className="p-5">
          {!userId ? (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-5"
                style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(201,169,110,0.1) 100%)", border: "1px solid rgba(139,92,246,0.2)" }}>
                <Wand2 size={26} className="text-[#A78BFA]" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2" style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                Your personal stylist
              </h3>
              <p className="text-sm text-white/40 max-w-xs leading-relaxed mb-6">
                Sign in to see outfit combinations built from your own wardrobe.
              </p>
              <Link href="/login">
                <button className="btn-gold gap-2"><Wand2 size={14} /> Sign in to get picks</button>
              </Link>
            </div>
          ) : loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="rounded-2xl h-40 animate-pulse" style={{ background: "var(--bg-card)" }} />
              ))}
            </div>
          ) : wardrobeItems.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-5"
                style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(201,169,110,0.1) 100%)", border: "1px solid rgba(139,92,246,0.2)" }}>
                <Sparkles size={26} className="text-[#A78BFA]" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2" style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                Add clothes first
              </h3>
              <p className="text-sm text-white/40 max-w-xs leading-relaxed mb-6">
                Once you&apos;ve added items to your wardrobe, we&apos;ll build outfit combinations you can wear right now.
              </p>
              <Link href="/wardrobe">
                <button className="btn-gold gap-2"><ArrowRight size={14} /> Go to Wardrobe</button>
              </Link>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-white/30 uppercase tracking-widest font-semibold">Outfits from your wardrobe</p>
                <button onClick={shuffle}
                  className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors">
                  <RefreshCw size={11} />
                  Shuffle
                </button>
              </div>
              <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4">
                {outfitPicks.map((pick, i) => (
                  <OutfitPickCard key={i} pick={pick} />
                ))}
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* Community looks grid */}
      {(activeSection === "trending" || activeSection === "foryou") && (
        <div className="p-5 pt-4">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl animate-pulse" style={{ background: "var(--bg-card)" }} />
              ))}
            </div>
          ) : activeLooks.length === 0 ? (
            <EmptyLooks filter={styleFilter} section={activeSection} />
          ) : (
            <motion.div variants={stagger} initial="hidden" animate="show"
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              <AnimatePresence mode="popLayout">
                {activeLooks.map(look => (
                  <motion.div key={look.id} variants={fadeUp} layout>
                    <LookCard look={look} isLiked={likedIds.has(look.id)} onLike={() => handleLike(look.id)} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

function OutfitPickCard({ pick }: { pick: OutfitPick }) {
  return (
    <motion.div variants={fadeUp}
      className="rounded-2xl border border-white/[0.07] overflow-hidden"
      style={{ background: "var(--bg-card)" }}>
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
            style={{ background: "rgba(139,92,246,0.1)", color: "#A78BFA", border: "1px solid rgba(139,92,246,0.15)" }}>
            {pick.vibe}
          </span>
        </div>
        <h3 className="font-medium text-white text-base leading-tight" style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
          {pick.title}
        </h3>
        <p className="text-xs text-white/35 mt-0.5">{pick.occasion}</p>
      </div>

      {pick.items.length > 0 && (
        <div className="px-5 pb-3">
          <p className="text-[10px] font-semibold text-emerald-400/70 uppercase tracking-wider mb-2">From your wardrobe</p>
          <div className="space-y-1.5">
            {pick.items.map((item, j) => (
              <div key={j} className="flex items-center gap-2">
                <span className="text-sm flex-shrink-0">{item.emoji || "👕"}</span>
                <span className="text-xs text-white/60 flex-1">{item.name}</span>
                {item.color && (
                  <div className="w-3 h-3 rounded-full border border-white/10 flex-shrink-0"
                    style={{ background: item.color }} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {pick.missingCategories.length > 0 && (
        <div className="px-5 pb-3">
          <p className="text-[10px] font-semibold text-[#C9A96E]/70 uppercase tracking-wider mb-2">Complete the look</p>
          <div className="space-y-1">
            {pick.missingCategories.map((cat, j) => {
              const gap = GAP_SUGGESTIONS[cat];
              return (
                <div key={j} className="flex items-center gap-2">
                  <ShoppingBag size={10} className="text-[#C9A96E] flex-shrink-0" />
                  <span className="text-xs text-white/50">{gap?.styles[0] ?? cat}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mx-5 mb-4 px-4 py-3 rounded-xl"
        style={{ background: "rgba(139,92,246,0.05)", border: "1px solid rgba(139,92,246,0.08)" }}>
        <p className="text-[11px] text-white/45 leading-relaxed">
          <span className="text-[#A78BFA] font-semibold">Tip: </span>{pick.tip}
        </p>
      </div>
    </motion.div>
  );
}

function LookCard({ look, isLiked, onLike }: { look: Look; isLiked: boolean; onLike: () => void }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
      className="group relative rounded-xl overflow-hidden border border-white/[0.06] hover:border-[rgba(139,92,246,0.25)] transition-all cursor-pointer">
      <div className="on-photo relative aspect-[3/4]" style={{ background: "var(--bg-card)" }}>
        {look.image_url ? (
          <Image src={look.image_url} alt={look.title} fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 50vw, 25vw" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(201,169,110,0.04) 100%)" }}>
            <Sparkles size={24} className="text-[#8B5CF6]/30" />
          </div>
        )}

        <div className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(7,6,15,0.92) 0%, rgba(7,6,15,0.35) 50%, transparent 100%)" }} />

        <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.button whileTap={{ scale: 0.85 }}
            onClick={e => { e.stopPropagation(); onLike(); }}
            className="w-7 h-7 rounded-full backdrop-blur-sm border border-white/10 bg-black/50 flex items-center justify-center">
            <Heart size={11} className={cn(isLiked ? "fill-red-400 text-red-400" : "text-white/50")} />
          </motion.button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <div className="w-4 h-4 rounded-full border border-white/10 bg-[#8B5CF6]/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {look.user_avatar
                ? <Image src={look.user_avatar} alt="" width={16} height={16} className="object-cover" unoptimized />
                : <User size={8} className="text-[#A78BFA]" />
              }
            </div>
            <span className="text-[10px] text-white/40 truncate">{look.user_name ?? "FitFusion User"}</span>
          </div>
          <p className="text-white font-semibold text-xs leading-tight truncate">{look.title}</p>
          {look.tags.length > 0 && (
            <div className="flex gap-1 mt-1.5 flex-wrap">
              {look.tags.slice(0, 2).map(tag => (
                <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/8 text-white/40">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-2.5 flex items-center justify-between border-t border-white/[0.05]">
        <button onClick={onLike} className="flex items-center gap-1 text-[10px] transition-colors">
          <Heart size={10} className={cn(isLiked ? "fill-red-400 text-red-400" : "text-white/30")} />
          <span className={cn(isLiked ? "text-red-400" : "text-white/30")}>{(look.likes ?? 0).toLocaleString()}</span>
        </button>
        <Link href={`/try-on?look=${look.id}`} onClick={e => e.stopPropagation()}>
          <button className="flex items-center gap-1 text-[10px] font-semibold text-[#C9A96E] hover:text-[#E2C99E] transition-colors">
            <Copy size={9} /> Copy Look
          </button>
        </Link>
      </div>
    </motion.div>
  );
}

function EmptyLooks({ filter, section }: { filter: string; section: Section }) {
  return (
    <div className="py-16 text-center">
      <div className="w-14 h-14 rounded-2xl border border-white/[0.06] flex items-center justify-center mx-auto mb-4"
        style={{ background: "rgba(139,92,246,0.06)" }}>
        <Sparkles size={20} className="text-[#8B5CF6]/50" />
      </div>
      <p className="text-white/40 text-sm mb-1">
        {filter !== "All" ? `No ${filter} looks yet.` : section === "foryou" ? "No community looks yet." : "Nothing trending yet."}
      </p>
      <p className="text-white/25 text-xs mb-5">Be the first to share a look.</p>
      <Link href="/saved-looks">
        <button className="text-xs font-semibold text-[#C084FC] hover:text-white transition-colors">
          Share a Look →
        </button>
      </Link>
    </div>
  );
}

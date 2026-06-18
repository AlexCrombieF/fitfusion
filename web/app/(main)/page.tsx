"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Camera, ArrowRight, Heart, Copy, Sparkles, User } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

type Look = {
  id: string;
  title: string;
  image_url: string | null;
  tags: string[];
  likes: number;
  user_name: string | null;
  user_avatar: string | null;
  created_at: string;
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};

export default function HomePage() {
  const [looks, setLooks] = useState<Look[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const supabase = createClient();
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const uid = user?.id ?? null;
      setUserId(uid);

      const looksPromise = supabase
        .from("saved_looks")
        .select("id, title, image_url, tags, likes, user_name, user_avatar, created_at")
        .eq("is_public", true)
        .order("created_at", { ascending: false })
        .limit(12);

      const likesPromise = uid
        ? supabase.from("look_likes").select("look_id").eq("user_id", uid)
        : Promise.resolve({ data: [] });

      const [looksRes, likesRes] = await Promise.all([looksPromise, likesPromise]);
      setLooks((looksRes.data as Look[]) ?? []);
      setLikedIds(new Set(((likesRes.data ?? []) as { look_id: string }[]).map(l => l.look_id)));
      setLoading(false);
    };
    init();
  }, []);

  const handleLikeToggle = async (lookId: string, currentlyLiked: boolean) => {
    if (!userId) {
      toast("Sign in to like looks", { icon: "✦" });
      return;
    }
    // Optimistic update
    setLikedIds(prev => {
      const next = new Set(prev);
      currentlyLiked ? next.delete(lookId) : next.add(lookId);
      return next;
    });
    setLooks(prev => prev.map(l =>
      l.id === lookId ? { ...l, likes: l.likes + (currentlyLiked ? -1 : 1) } : l
    ));
    const supabase = createClient();
    try {
      await (supabase.rpc as any)("toggle_look_like", { p_look_id: lookId });
    } catch {
      // Revert on error
      setLikedIds(prev => {
        const next = new Set(prev);
        currentlyLiked ? next.add(lookId) : next.delete(lookId);
        return next;
      });
      setLooks(prev => prev.map(l =>
        l.id === lookId ? { ...l, likes: l.likes + (currentlyLiked ? 1 : -1) } : l
      ));
    }
  };

  return (
    <div className="min-h-screen bg-void">

      {/* ── Hero ─────────────────────────────────── */}
      <section className="relative px-6 pt-14 pb-10 overflow-hidden landscape-hero">
        <div className="absolute -top-20 right-0 w-96 h-96 rounded-full blur-[120px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)" }} />

        <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-xl">
          <motion.div variants={fadeUp} className="mb-5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#8B5CF6]/20 bg-[#8B5CF6]/8 text-[11px] font-medium text-[#A78BFA] tracking-widest uppercase">
              <Sparkles size={9} />
              AI Try-On
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-editorial text-[2.8rem] sm:text-6xl md:text-7xl font-medium text-text-primary leading-[1.04] mb-5"
            style={{ fontFamily: "Cormorant Garamond, Georgia, serif", letterSpacing: "-0.02em" }}
          >
            Your wardrobe,{" "}
            <em className="not-italic" style={{ color: "#A78BFA" }}>elevated.</em>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-text-secondary text-[15px] max-w-sm mb-8 leading-relaxed">
            Virtually try on any outfit. Build your digital wardrobe.
            See yourself in any look — before you buy or wear it.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
            <Link href="/try-on">
              <button className="btn-gold gap-2">
                <Camera size={14} />
                Start Try-On
              </button>
            </Link>
            <Link href="/saved-looks">
              <button className="btn-ghost gap-2">
                Explore Looks
                <ArrowRight size={13} />
              </button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Community Feed ───────────────────────── */}
      <section className="px-5 pt-2 pb-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-[10px] font-medium text-text-muted uppercase tracking-widest mb-1">Community</p>
            <h2 className="font-display text-xl font-bold text-text-primary tracking-tight">Latest Looks</h2>
          </div>
          <Link href="/saved-looks" className="text-xs text-text-muted hover:text-[#A78BFA] transition-colors flex items-center gap-1">
            See all <ArrowRight size={11} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-card animate-pulse" />
            ))}
          </div>
        ) : looks.length === 0 ? (
          <EmptyFeed />
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {looks.map((look) => (
              <motion.div key={look.id} variants={fadeUp}>
                <CommunityCard
                  look={look}
                  isLiked={likedIds.has(look.id)}
                  onLike={() => handleLikeToggle(look.id, likedIds.has(look.id))}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* ── AR Banner ───────────────────────────── */}
      <section className="px-5 pb-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-2xl overflow-hidden p-8 md:p-10"
          style={{
            background: "linear-gradient(135deg, rgba(139,92,246,0.10) 0%, rgba(201,169,110,0.06) 100%)",
            border: "1px solid rgba(139,92,246,0.14)",
          }}
        >
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at top right, rgba(201,169,110,0.07) 0%, transparent 60%)" }} />

          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400">Live on iOS & Android</span>
              </div>
              <h3 className="font-editorial text-3xl md:text-4xl font-medium text-text-primary mb-3"
                style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                Real-time AR Try-On
              </h3>
              <p className="text-text-secondary text-sm max-w-sm leading-relaxed">
                See any outfit on your body through your camera, live.
                No filter. No guessing. Just you and the look.
              </p>
            </div>
            <Link href="/try-on?mode=ar" className="flex-shrink-0">
              <button className="btn-champagne gap-2.5 px-6 py-3">
                <Camera size={15} />
                Open Camera
              </button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

function EmptyFeed() {
  return (
    <div className="py-20 text-center">
      <div className="w-16 h-16 rounded-2xl border border-border flex items-center justify-center mx-auto mb-5"
        style={{ background: "rgba(139,92,246,0.06)" }}>
        <Sparkles size={20} className="text-[#8B5CF6]" />
      </div>
      <p className="font-editorial text-2xl font-medium text-text-primary mb-2"
        style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
        No looks shared yet.
      </p>
      <p className="text-text-secondary text-sm mb-7 max-w-xs mx-auto">
        Be the first in the community to share your style.
      </p>
      <Link href="/saved-looks">
        <button className="btn-gold gap-2">
          Share Your First Look
          <ArrowRight size={13} />
        </button>
      </Link>
    </div>
  );
}

function CommunityCard({ look, isLiked, onLike }: {
  look: Look;
  isLiked: boolean;
  onLike: () => void;
}) {
  return (
    <Link href={`/looks/${look.id}`}>
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group relative rounded-xl overflow-hidden border border-border hover:border-[rgba(139,92,246,0.25)] transition-all cursor-pointer"
    >
      <div className="relative aspect-[3/4] bg-card">
        {look.image_url ? (
          <Image
            src={look.image_url}
            alt={look.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(201,169,110,0.04) 100%)" }}>
            <Sparkles size={28} className="text-[#8B5CF6]/30" />
          </div>
        )}

        <div className="absolute inset-0 look-gradient" />

        {/* Like button */}
        <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={(e) => { e.stopPropagation(); onLike(); }}
            className="w-8 h-8 rounded-full backdrop-blur-sm border border-white/10 bg-void/60 flex items-center justify-center"
          >
            <Heart size={12} className={cn(isLiked ? "fill-red-400 text-red-400" : "text-text-secondary")} />
          </motion.button>
        </div>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-3.5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 rounded-full border border-white/10 bg-[#8B5CF6]/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {look.user_avatar ? (
                <Image src={look.user_avatar} alt="" width={20} height={20} className="object-cover" />
              ) : (
                <User size={10} className="text-[#A78BFA]" />
              )}
            </div>
            <span className="text-[10px] text-text-secondary truncate">{look.user_name ?? "FitFusion User"}</span>
          </div>

          <p className="text-text-primary font-semibold text-[13px] leading-tight mb-2">{look.title}</p>

          {look.tags.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {look.tags.slice(0, 2).map((tag) => (
                <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-white/8 text-text-secondary">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="p-3 flex items-center justify-between border-t border-border">
        <button
          onClick={onLike}
          className="flex items-center gap-1.5 text-[11px] transition-colors"
        >
          <Heart size={11} className={cn(isLiked ? "fill-red-400 text-red-400" : "text-text-muted")} />
          <span className={cn(isLiked ? "text-red-400" : "text-text-muted")}>
            {(look.likes ?? 0).toLocaleString()}
          </span>
        </button>
        <Link href={`/try-on?look=${look.id}`} onClick={(e) => e.stopPropagation()}>
          <button className="flex items-center gap-1 text-[11px] font-semibold text-[#C9A96E] hover:text-[#E2C99E] transition-colors">
            <Copy size={10} />
            Copy Look
          </button>
        </Link>
      </div>
    </motion.div>
    </Link>
  );
}

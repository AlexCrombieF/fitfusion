"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Copy, User, ArrowLeft, Sparkles, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

type Look = {
  id: string;
  title: string;
  image_url: string | null;
  tags: string[];
  likes: number;
  is_public: boolean;
  user_id: string;
  user_name: string | null;
  user_avatar: string | null;
  created_at: string;
};

export default function LookDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const supabase = createClient();

  const [look, setLook] = useState<Look | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const [{ data: { user } }, lookRes] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("saved_looks")
          .select("id, title, image_url, tags, likes, is_public, user_id, user_name, user_avatar, created_at")
          .eq("id", params.id)
          .single() as unknown as Promise<{ data: Look | null }>,
      ]);

      const uid = user?.id ?? null;
      setUserId(uid);

      if (!lookRes.data) { setNotFound(true); setLoading(false); return; }
      const l = lookRes.data;
      if (!l.is_public && l.user_id !== uid) { setNotFound(true); setLoading(false); return; }
      setLook(l);

      if (uid) {
        const { data: likeData } = await supabase.from("look_likes")
          .select("look_id").eq("look_id", params.id).eq("user_id", uid).single();
        setIsLiked(!!likeData);
      }

      setLoading(false);
    };
    load();
  }, [params.id]);

  const handleLike = async () => {
    if (!userId) { toast("Sign in to like looks", { icon: "✦" }); return; }
    const prev = isLiked;
    setIsLiked(!prev);
    setLook(l => l ? { ...l, likes: l.likes + (prev ? -1 : 1) } : l);
    try {
      await (supabase.rpc as any)("toggle_look_like", { p_look_id: params.id });
    } catch {
      setIsLiked(prev);
      setLook(l => l ? { ...l, likes: l.likes + (prev ? 1 : -1) } : l);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-void)" }}>
        <div className="w-6 h-6 border-2 border-white/10 border-t-[#A78BFA] rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound || !look) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--bg-void)" }}>
        <p className="text-white/40 text-sm">Look not found.</p>
        <button onClick={() => router.back()} className="text-xs text-[#C084FC]">← Go back</button>
      </div>
    );
  }

  const timeAgo = (() => {
    const diff = Date.now() - new Date(look.created_at).getTime();
    const d = Math.floor(diff / 86400000);
    if (d === 0) return "Today";
    if (d === 1) return "Yesterday";
    if (d < 7) return `${d} days ago`;
    if (d < 30) return `${Math.floor(d / 7)}w ago`;
    return `${Math.floor(d / 30)}mo ago`;
  })();

  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <div className="px-5 pt-5 mb-4">
          <button onClick={() => router.back()}
            className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors">
            <ArrowLeft size={13} /> Back
          </button>
        </div>

        {/* Image */}
        <div className="relative mx-4 rounded-3xl overflow-hidden border border-white/[0.07]"
          style={{ background: "var(--bg-card)" }}>
          {look.image_url ? (
            <div className="relative aspect-[4/5]">
              <Image src={look.image_url} alt={look.title} fill
                className="object-cover" sizes="(max-width: 768px) 100vw, 672px" />
            </div>
          ) : (
            <div className="aspect-[4/5] flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(201,169,110,0.05) 100%)" }}>
              <Sparkles size={48} className="text-[#8B5CF6]/25" />
            </div>
          )}

          {/* Floating like button */}
          <motion.button
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.85 }}
            onClick={handleLike}
            className="absolute top-4 right-4 w-10 h-10 rounded-full backdrop-blur-sm border border-white/10 bg-black/50 flex items-center justify-center"
          >
            <Heart size={16} className={cn(isLiked ? "fill-red-400 text-red-400" : "text-white/60")} />
          </motion.button>
        </div>

        {/* Info */}
        <div className="px-5 pt-5 space-y-5">
          {/* Title + likes */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-medium text-white"
                style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                {look.title}
              </h1>
              <p className="text-xs text-white/30 mt-1">{timeAgo}</p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0 pt-1">
              <Heart size={14} className={cn(isLiked ? "fill-red-400 text-red-400" : "text-white/30")} />
              <span className="text-sm font-semibold text-white/50">{(look.likes ?? 0).toLocaleString()}</span>
            </div>
          </div>

          {/* Creator */}
          <Link href={`/profile/${look.user_id}`}
            className="flex items-center gap-3 p-3.5 rounded-2xl border border-white/[0.06] hover:border-white/10 transition-colors"
            style={{ background: "var(--bg-card)" }}>
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/10 flex-shrink-0"
              style={{ background: "rgba(139,92,246,0.15)" }}>
              {look.user_avatar ? (
                <Image src={look.user_avatar} alt="" width={36} height={36} className="object-cover" unoptimized />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User size={16} className="text-[#A78BFA]" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white/80 truncate">{look.user_name ?? "FitFusion User"}</p>
              <p className="text-xs text-white/30">View profile →</p>
            </div>
          </Link>

          {/* Tags */}
          {look.tags.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Tag size={12} className="text-white/30" />
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">Tags</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {look.tags.map(tag => (
                  <span key={tag} className="text-xs px-3 py-1.5 rounded-full border border-white/[0.08] text-white/45"
                    style={{ background: "rgba(255,255,255,0.03)" }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="flex gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handleLike}
              className={cn(
                "flex-1 py-3.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 border transition-all",
                isLiked
                  ? "bg-red-500/10 border-red-500/25 text-red-400"
                  : "border-white/[0.08] text-white/50 hover:border-white/15 hover:text-white/70"
              )}
            >
              <Heart size={14} className={cn(isLiked && "fill-red-400")} />
              {isLiked ? "Liked" : "Like"}
            </motion.button>

            <Link href={`/try-on?look=${look.id}`} className="flex-1">
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
                style={{ background: "#7C3AED", color: "#fff" }}
              >
                <Copy size={14} /> Copy This Look
              </motion.button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Grid3X3, Heart, Sparkles, Settings, Camera, Copy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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
  created_at: string;
};

type ProfileData = {
  name: string | null;
  avatar_url: string | null;
  style_preferences: string[];
  is_premium: boolean;
  is_admin: boolean;
  created_at: string;
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function ProfilePage() {
  const supabase = createClient();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [email, setEmail] = useState("");
  const [looks, setLooks] = useState<Look[]>([]);
  const [stats, setStats] = useState({ wardrobe: 0, looks: 0, likes: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"looks" | "liked">("looks");
  const [likedLooks, setLikedLooks] = useState<Look[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email ?? "");

      const [profileRes, looksRes, wardrobeRes, likesRes] = await Promise.all([
        supabase.from("profiles")
          .select("name, avatar_url, style_preferences, is_premium, is_admin, created_at")
          .eq("id", user.id).single(),
        supabase.from("saved_looks")
          .select("id, title, image_url, tags, likes, is_public, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase.from("wardrobe_items")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase.from("look_likes")
          .select("look_id, saved_looks(id, title, image_url, tags, likes, is_public, created_at)")
          .eq("user_id", user.id),
      ]);

      const p = profileRes.data as ProfileData | null;
      setProfile(p);

      const userLooks = (looksRes.data as Look[]) ?? [];
      setLooks(userLooks);

      const totalLikes = userLooks.reduce((sum, l) => sum + (l.likes ?? 0), 0);
      setStats({
        wardrobe: wardrobeRes.count ?? 0,
        looks: userLooks.length,
        likes: totalLikes,
      });

      // Extract liked looks
      const liked = ((likesRes.data ?? []) as any[])
        .map(row => row.saved_looks)
        .filter(Boolean) as Look[];
      setLikedLooks(liked);

      setLoading(false);
    };
    load();
  }, []);

  const displayName = profile?.name || email.split("@")[0] || "You";
  const joinYear = profile?.created_at
    ? new Date(profile.created_at).getFullYear()
    : new Date().getFullYear();

  const activeLooks = activeTab === "looks" ? looks : likedLooks;

  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      {/* Profile Hero */}
      <div className="relative px-6 pt-10 pb-6 border-b border-white/[0.06]">
        {/* Subtle glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(139,92,246,0.07) 0%, transparent 70%)" }} />

        <div className="relative flex items-start gap-5">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border border-white/10"
              style={{ background: "rgba(139,92,246,0.15)" }}>
              {profile?.avatar_url ? (
                <Image src={profile.avatar_url} alt="Avatar" width={80} height={80}
                  className="object-cover w-full h-full" unoptimized />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User size={28} className="text-[#A78BFA]" />
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight truncate">{displayName}</h1>
                <p className="text-sm text-white/35 truncate">{email}</p>
              </div>
              <Link href="/settings">
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-white/50 hover:text-white/80 hover:border-white/20 transition-all flex-shrink-0">
                  <Settings size={11} />
                  Edit
                </button>
              </Link>
            </div>

            {/* Plan + join year */}
            <div className="flex items-center gap-2 mt-2">
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border",
                profile?.is_admin ? "bg-amber-400/10 border-amber-400/20 text-amber-400"
                  : profile?.is_premium ? "bg-[#A855F7]/10 border-[#A855F7]/20 text-[#C084FC]"
                  : "bg-white/5 border-white/10 text-white/40"
              )}>
                {profile?.is_admin ? "⚡ Admin" : profile?.is_premium ? "✦ Pro" : "◦ Free"}
              </span>
              <span className="text-[10px] text-white/25">Member since {joinYear}</span>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[
            { label: "Wardrobe", value: stats.wardrobe, icon: Grid3X3 },
            { label: "Looks", value: stats.looks, icon: Sparkles },
            { label: "Likes", value: stats.likes, icon: Heart },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl border border-white/[0.06] p-4 text-center"
              style={{ background: "var(--bg-card)" }}>
              <Icon size={14} className="text-white/30 mx-auto mb-1.5" />
              <p className="text-xl font-bold text-white">{value}</p>
              <p className="text-[10px] text-white/35 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Style tags */}
        {(profile?.style_preferences?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {profile!.style_preferences.map(s => (
              <span key={s} className="text-[11px] px-2.5 py-1 rounded-full border border-[#7C3AED]/25 bg-[#7C3AED]/[0.07] text-[#C084FC]">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/[0.06]">
        {(["looks", "liked"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-3.5 text-xs font-semibold uppercase tracking-widest transition-colors",
              activeTab === tab ? "text-[#C084FC] border-b-2 border-[#7C3AED]" : "text-white/30 hover:text-white/50"
            )}>
            {tab === "looks" ? `My Looks (${looks.length})` : `Liked (${likedLooks.length})`}
          </button>
        ))}
      </div>

      {/* Looks grid */}
      <div className="p-4">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl animate-pulse" style={{ background: "var(--bg-card)" }} />
            ))}
          </div>
        ) : activeLooks.length === 0 ? (
          <EmptyState tab={activeTab} />
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show"
            className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {activeLooks.map(look => (
              <motion.div key={look.id} variants={fadeUp}>
                <LookCard look={look} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function LookCard({ look }: { look: Look }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
      className="group relative rounded-xl overflow-hidden border border-white/[0.06] hover:border-[rgba(139,92,246,0.25)] transition-all">
      <div className="relative aspect-[3/4]" style={{ background: "var(--bg-card)" }}>
        {look.image_url ? (
          <Image src={look.image_url} alt={look.title} fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 50vw, 33vw" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(201,169,110,0.04) 100%)" }}>
            <Sparkles size={24} className="text-[#8B5CF6]/30" />
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(7,6,15,0.9) 0%, rgba(7,6,15,0.3) 50%, transparent 100%)" }} />

        {/* Private badge */}
        {!look.is_public && (
          <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/60 text-[9px] text-white/50 font-medium uppercase tracking-wide">
            Private
          </div>
        )}

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <p className="text-white font-semibold text-xs leading-tight truncate">{look.title}</p>
          <div className="flex items-center gap-2 mt-1">
            <Heart size={9} className="text-red-400" />
            <span className="text-[10px] text-white/40">{look.likes ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Copy look */}
      <div className="p-2.5 flex items-center justify-between border-t border-white/[0.05]">
        <div className="flex gap-1 flex-wrap">
          {look.tags.slice(0, 1).map(tag => (
            <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/5 text-white/30">{tag}</span>
          ))}
        </div>
        <Link href={`/try-on?look=${look.id}`}>
          <button className="flex items-center gap-1 text-[10px] font-semibold text-[#C9A96E] hover:text-[#E2C99E] transition-colors">
            <Copy size={9} /> Try
          </button>
        </Link>
      </div>
    </motion.div>
  );
}

function EmptyState({ tab }: { tab: "looks" | "liked" }) {
  return (
    <div className="py-16 text-center">
      <div className="w-14 h-14 rounded-2xl border border-white/[0.06] flex items-center justify-center mx-auto mb-4"
        style={{ background: "rgba(139,92,246,0.06)" }}>
        {tab === "looks" ? <Sparkles size={20} className="text-[#8B5CF6]/50" /> : <Heart size={20} className="text-[#8B5CF6]/50" />}
      </div>
      <p className="text-white/40 text-sm mb-4">
        {tab === "looks" ? "No looks saved yet." : "No liked looks yet."}
      </p>
      <Link href={tab === "looks" ? "/saved-looks" : "/"}>
        <button className="text-xs font-semibold text-[#C084FC] hover:text-white transition-colors">
          {tab === "looks" ? "Create your first look →" : "Explore community →"}
        </button>
      </Link>
    </div>
  );
}

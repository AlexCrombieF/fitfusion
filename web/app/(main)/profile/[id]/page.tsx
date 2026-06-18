"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Grid3X3, Heart, Sparkles, Copy, ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type Look = {
  id: string;
  title: string;
  image_url: string | null;
  tags: string[];
  likes: number;
  created_at: string;
};

type ProfileData = {
  id: string;
  name: string | null;
  avatar_url: string | null;
  style_preferences: string[];
  is_premium: boolean;
  created_at: string;
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function PublicProfilePage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const supabase = createClient();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [looks, setLooks] = useState<Look[]>([]);
  const [totalLikes, setTotalLikes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [profileRes, looksRes] = await Promise.all([
        supabase.from("profiles")
          .select("id, name, avatar_url, style_preferences, is_premium, created_at")
          .eq("id", params.id)
          .single() as unknown as Promise<{ data: ProfileData | null }>,
        supabase.from("saved_looks")
          .select("id, title, image_url, tags, likes, created_at")
          .eq("user_id", params.id)
          .eq("is_public", true)
          .order("created_at", { ascending: false }),
      ]);

      if (!profileRes.data) { setNotFound(true); setLoading(false); return; }

      setProfile(profileRes.data);
      const userLooks = (looksRes.data as Look[]) ?? [];
      setLooks(userLooks);
      setTotalLikes(userLooks.reduce((sum, l) => sum + (l.likes ?? 0), 0));
      setLoading(false);
    };
    load();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-void)" }}>
        <div className="w-6 h-6 border-2 border-white/10 border-t-[#A78BFA] rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--bg-void)" }}>
        <p className="text-white/40 text-sm">Profile not found.</p>
        <button onClick={() => router.back()} className="text-xs text-[#C084FC] hover:text-white transition-colors">
          ← Go back
        </button>
      </div>
    );
  }

  const displayName = profile?.name || "FitFusion User";
  const joinYear = profile?.created_at ? new Date(profile.created_at).getFullYear() : new Date().getFullYear();

  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      {/* Back */}
      <div className="px-5 pt-5">
        <button onClick={() => router.back()}
          className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors mb-6">
          <ArrowLeft size={13} /> Back
        </button>
      </div>

      {/* Hero */}
      <div className="relative px-6 pb-6 border-b border-white/[0.06]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(139,92,246,0.06) 0%, transparent 70%)" }} />

        <div className="relative flex items-start gap-5">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border border-white/10 flex-shrink-0"
            style={{ background: "rgba(139,92,246,0.15)" }}>
            {profile?.avatar_url ? (
              <Image src={profile.avatar_url} alt={displayName} width={80} height={80}
                className="object-cover w-full h-full" unoptimized />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User size={28} className="text-[#A78BFA]" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 pt-1">
            <h1 className="text-xl font-bold text-white truncate">{displayName}</h1>
            <div className="flex items-center gap-2 mt-1.5">
              {profile?.is_premium && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#A855F7]/10 border border-[#A855F7]/20 text-[#C084FC]">
                  ✦ Pro
                </span>
              )}
              <span className="text-[10px] text-white/25">Since {joinYear}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          {[
            { label: "Public Looks", value: looks.length, icon: Sparkles },
            { label: "Total Likes", value: totalLikes, icon: Heart },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl border border-white/[0.06] p-4 text-center"
              style={{ background: "var(--bg-card)" }}>
              <Icon size={13} className="text-white/30 mx-auto mb-1.5" />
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

      {/* Looks grid */}
      <div className="p-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-4 px-1">
          Public Looks ({looks.length})
        </p>
        {looks.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-white/30 text-sm">No public looks yet.</p>
          </div>
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show"
            className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {looks.map(look => (
              <motion.div key={look.id} variants={fadeUp}>
                <Link href={`/looks/${look.id}`}>
                  <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
                    className="group relative rounded-xl overflow-hidden border border-white/[0.06] hover:border-[rgba(139,92,246,0.25)] transition-all cursor-pointer">
                    <div className="relative aspect-[3/4]" style={{ background: "var(--bg-card)" }}>
                      {look.image_url ? (
                        <Image src={look.image_url} alt={look.title} fill
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 768px) 50vw, 33vw" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"
                          style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(201,169,110,0.04) 100%)" }}>
                          <Sparkles size={22} className="text-[#8B5CF6]/30" />
                        </div>
                      )}
                      <div className="absolute inset-0"
                        style={{ background: "linear-gradient(to top, rgba(7,6,15,0.9) 0%, transparent 60%)" }} />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="text-white font-semibold text-xs truncate">{look.title}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Heart size={9} className="text-red-400" />
                          <span className="text-[10px] text-white/40">{look.likes ?? 0}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-2.5 flex items-center justify-end border-t border-white/[0.05]">
                      <Link href={`/try-on?look=${look.id}`} onClick={e => e.stopPropagation()}>
                        <button className="flex items-center gap-1 text-[10px] font-semibold text-[#C9A96E] hover:text-[#E2C99E] transition-colors">
                          <Copy size={9} /> Try
                        </button>
                      </Link>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Download, Share2, Trash2, Grid2X2, LayoutList, Plus, Sparkles, Copy, Lock, Globe } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { CreateLookModal } from "@/components/looks/CreateLookModal";
import toast from "react-hot-toast";

type Look = {
  id: string;
  title: string;
  image_url: string | null;
  tags: string[];
  item_ids: string[];
  is_public: boolean;
  likes: number;
  created_at: string;
};

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  color: string;
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = {
  hidden: { opacity: 0, scale: 0.96, y: 10 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
};

export default function SavedLooksPage() {
  const [looks, setLooks] = useState<Look[]>([]);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeFilter, setActiveFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);

  const loadData = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const [looksRes, wardrobeRes] = await Promise.all([
      supabase.from("saved_looks").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("wardrobe_items").select("id, name, category, emoji, color").eq("user_id", user.id),
    ]);

    setLooks((looksRes.data as Look[]) ?? []);
    setWardrobeItems((wardrobeRes.data as WardrobeItem[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const allTags = ["All", ...Array.from(new Set(looks.flatMap(l => l.tags)))];
  const filtered = activeFilter === "All" ? looks : looks.filter(l => l.tags.includes(activeFilter));

  const deleteLook = async (id: string) => {
    const supabase = createClient();
    await supabase.from("saved_looks").delete().eq("id", id);
    setLooks(p => p.filter(l => l.id !== id));
    toast.success("Look removed");
  };

  const togglePublic = async (look: Look) => {
    const supabase = createClient();
    await supabase.from("saved_looks").update({ is_public: !look.is_public } as never).eq("id", look.id);
    setLooks(p => p.map(l => l.id === look.id ? { ...l, is_public: !l.is_public } : l));
    toast.success(look.is_public ? "Set to private" : "Now public");
  };

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-5 py-4"
        style={{ background: "var(--bg-header)", backdropFilter: "blur(24px)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display text-xl font-bold text-text-primary tracking-tight">My Looks</h1>
            <p className="text-[11px] text-text-muted">{filtered.length} outfit{filtered.length !== 1 ? "s" : ""} saved</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode(v => v === "grid" ? "list" : "grid")}
              className="p-2 rounded-lg border border-border text-text-muted hover:text-text-secondary transition-all"
            >
              {viewMode === "grid" ? <LayoutList size={14} /> : <Grid2X2 size={14} />}
            </button>
            <button onClick={() => setShowCreate(true)} className="btn-gold gap-1.5 text-xs px-3 py-2">
              <Plus size={13} /> Create Look
            </button>
          </div>
        </div>

        {allTags.length > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {allTags.map(tag => (
              <button key={tag} onClick={() => setActiveFilter(tag)}
                className={cn(
                  "flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-medium transition-all",
                  activeFilter === tag
                    ? "bg-[#8B5CF6] text-white"
                    : "border border-border text-text-muted hover:border-[rgba(139,92,246,0.3)] hover:text-text-secondary"
                )}>
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-5">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-card animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState onCreate={() => setShowCreate(true)} />
        ) : viewMode === "grid" ? (
          <motion.div variants={stagger} initial="hidden" animate="show"
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map(look => (
                <motion.div key={look.id} variants={fadeUp} layout
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group relative rounded-xl overflow-hidden border border-border hover:border-[rgba(139,92,246,0.25)] transition-all cursor-pointer"
                >
                  <div className="on-photo relative aspect-[3/4] bg-card">
                    {look.image_url ? (
                      <Image src={look.image_url} alt={look.title} fill
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        sizes="(max-width: 768px) 50vw, 25vw" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"
                        style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(201,169,110,0.04) 100%)" }}>
                        <Sparkles size={28} className="text-[#8B5CF6]/30" />
                      </div>
                    )}
                    <div className="absolute inset-0 look-gradient" />

                    {/* Actions */}
                    <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      {[
                        { icon: Download, action: () => toast.success("Saving...") },
                        { icon: Share2, action: () => { navigator.clipboard.writeText(window.location.origin + `/looks/${look.id}`); toast.success("Link copied!"); } },
                        { icon: Trash2, action: () => deleteLook(look.id) },
                      ].map(({ icon: Icon, action }, i) => (
                        <button key={i} onClick={action}
                          className="w-7 h-7 rounded-full bg-void/70 backdrop-blur-sm border border-white/10 flex items-center justify-center hover:border-white/20 transition-all">
                          <Icon size={11} className="text-text-secondary" />
                        </button>
                      ))}
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-3.5">
                      <p className="font-semibold text-text-primary text-[13px] mb-1.5">{look.title}</p>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => togglePublic(look)}
                          className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full bg-void/60 border border-white/10">
                          {look.is_public
                            ? <><Globe size={8} className="text-emerald-400" /><span className="text-emerald-400">Public</span></>
                            : <><Lock size={8} className="text-text-muted" /><span className="text-text-muted">Private</span></>
                          }
                        </button>
                        {look.tags.slice(0, 1).map(t => (
                          <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/8 text-text-secondary">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 flex items-center justify-between border-t border-border">
                    <div className="flex items-center gap-1 text-text-muted text-[11px]">
                      <Heart size={10} /> {(look.likes ?? 0).toLocaleString()}
                    </div>
                    <Link href={`/try-on?look=${look.id}`}>
                      <button className="flex items-center gap-1 text-[11px] font-semibold text-[#C9A96E] hover:text-[#E2C99E] transition-colors">
                        <Copy size={10} /> Try On
                      </button>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
            {filtered.map(look => (
              <motion.div key={look.id} variants={fadeUp}
                className="flex items-center gap-4 p-4 card-hover rounded-xl">
                <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-card">
                  {look.image_url
                    ? <Image src={look.image_url} alt={look.title} fill className="object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><Sparkles size={16} className="text-[#8B5CF6]/30" /></div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text-primary text-sm">{look.title}</p>
                  <p className="text-[10px] text-text-muted mb-1.5">{new Date(look.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                  <div className="flex gap-1">
                    {look.tags.slice(0, 3).map(t => (
                      <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/5 text-text-muted">{t}</span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <button onClick={() => togglePublic(look)} className="p-1.5 rounded-lg border border-border text-text-muted hover:border-[rgba(139,92,246,0.3)] transition-all">
                    {look.is_public ? <Globe size={12} className="text-emerald-400" /> : <Lock size={12} />}
                  </button>
                  <button onClick={() => deleteLook(look.id)} className="p-1.5 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 size={12} />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <CreateLookModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        wardrobeItems={wardrobeItems}
        userId={userId}
        onCreated={loadData}
      />
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="py-24 text-center">
      <div className="w-16 h-16 rounded-2xl border border-border flex items-center justify-center mx-auto mb-5"
        style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(201,169,110,0.04) 100%)" }}>
        <Sparkles size={20} className="text-[#8B5CF6]" />
      </div>
      <p className="font-editorial text-2xl font-medium text-text-primary mb-2"
        style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
        No looks yet.
      </p>
      <p className="text-text-secondary text-sm mb-7 max-w-xs mx-auto leading-relaxed">
        Capture your style. Tag your wardrobe items and share with the community.
      </p>
      <button onClick={onCreate} className="btn-gold gap-2">
        <Plus size={14} /> Create Your First Look
      </button>
    </div>
  );
}

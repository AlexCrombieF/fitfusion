"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sparkles, User, Heart, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type LookResult = {
  id: string;
  title: string;
  image_url: string | null;
  tags: string[];
  likes: number;
  user_name: string | null;
  user_avatar: string | null;
  user_id: string;
};

type UserResult = {
  id: string;
  name: string | null;
  avatar_url: string | null;
  style_preferences: string[];
  is_premium: boolean;
};

const fadeUp = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

export default function SearchPage() {
  const supabase = createClient();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"looks" | "people">("looks");
  const [looks, setLooks] = useState<LookResult[]>([]);
  const [users, setUsers] = useState<UserResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!query.trim()) { setLooks([]); setUsers([]); setSearched(false); return; }
    const timer = setTimeout(() => doSearch(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const doSearch = async (q: string) => {
    setLoading(true);
    const term = `%${q}%`;

    const [looksRes, usersRes] = await Promise.all([
      supabase.from("saved_looks")
        .select("id, title, image_url, tags, likes, user_name, user_avatar, user_id")
        .eq("is_public", true)
        .or(`title.ilike.${term}`)
        .order("likes", { ascending: false })
        .limit(20),
      supabase.from("profiles")
        .select("id, name, avatar_url, style_preferences, is_premium")
        .ilike("name", term)
        .limit(10),
    ]);

    // Also filter looks whose tags match
    const tagMatched = (looksRes.data as LookResult[] ?? []).filter(l =>
      l.title.toLowerCase().includes(q.toLowerCase()) ||
      l.tags.some(t => t.toLowerCase().includes(q.toLowerCase()))
    );

    setLooks(tagMatched);
    setUsers((usersRes.data as UserResult[]) ?? []);
    setSearched(true);
    setLoading(false);
  };

  const totalResults = looks.length + users.length;

  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      {/* Search header */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] px-5 py-4"
        style={{ background: "var(--bg-header)", backdropFilter: "blur(20px)" }}>
        <div className="relative flex items-center gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search looks, styles, people…"
              className="w-full pl-10 pr-10 py-3 rounded-2xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/40 transition-colors"
            />
            {query && (
              <button onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Tabs — only show after search */}
        {searched && (
          <div className="flex gap-1 mt-3">
            {(["looks", "people"] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize",
                  tab === t
                    ? "bg-[#7C3AED]/15 text-[#C084FC] border border-[#7C3AED]/30"
                    : "text-white/40 hover:text-white/60 border border-transparent"
                )}>
                {t === "looks" ? <Sparkles size={11} /> : <User size={11} />}
                {t} {t === "looks" ? `(${looks.length})` : `(${users.length})`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Empty / idle state */}
        {!query && (
          <div className="pt-16 text-center">
            <div className="w-14 h-14 rounded-2xl border border-white/[0.06] flex items-center justify-center mx-auto mb-4"
              style={{ background: "rgba(139,92,246,0.06)" }}>
              <Search size={20} className="text-white/20" />
            </div>
            <p className="text-white/30 text-sm">Search for looks, tags, or people</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center pt-16">
            <div className="w-5 h-5 border-2 border-white/10 border-t-[#A78BFA] rounded-full animate-spin" />
          </div>
        )}

        {/* No results */}
        {searched && !loading && totalResults === 0 && (
          <div className="pt-16 text-center">
            <p className="text-white/30 text-sm mb-1">No results for "{query}"</p>
            <p className="text-white/20 text-xs">Try a different search term</p>
          </div>
        )}

        {/* Looks results */}
        {searched && !loading && tab === "looks" && looks.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key="looks"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="grid grid-cols-2 md:grid-cols-3 gap-3"
            >
              {looks.map((look, i) => (
                <motion.div key={look.id} variants={fadeUp}
                  initial="hidden" animate="show"
                  transition={{ delay: i * 0.04 }}>
                  <Link href={`/looks/${look.id}`}>
                    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
                      className="group relative rounded-xl overflow-hidden border border-white/[0.06] hover:border-[rgba(139,92,246,0.25)] transition-all cursor-pointer">
                      <div className="on-photo relative aspect-[3/4]" style={{ background: "var(--bg-card)" }}>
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
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex items-center gap-1">
                              <Heart size={9} className="text-red-400" />
                              <span className="text-[10px] text-white/40">{look.likes ?? 0}</span>
                            </div>
                            {look.tags.slice(0, 1).map(t => (
                              <span key={t} className="text-[9px] text-white/30">{t}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="p-2.5 flex items-center gap-2 border-t border-white/[0.05]">
                        <div className="w-4 h-4 rounded-full border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0"
                          style={{ background: "rgba(139,92,246,0.15)" }}>
                          {look.user_avatar
                            ? <Image src={look.user_avatar} alt="" width={16} height={16} className="object-cover" unoptimized />
                            : <User size={8} className="text-[#A78BFA]" />
                          }
                        </div>
                        <span className="text-[10px] text-white/30 truncate flex-1">{look.user_name ?? "FitFusion User"}</span>
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        {/* People results */}
        {searched && !loading && tab === "people" && users.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div key="people" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="space-y-2">
              {users.map((u, i) => (
                <motion.div key={u.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}>
                  <Link href={`/profile/${u.id}`}>
                    <div className="flex items-center gap-4 p-4 rounded-2xl border border-white/[0.06] hover:border-white/10 transition-all cursor-pointer"
                      style={{ background: "var(--bg-card)" }}>
                      <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/10 flex-shrink-0"
                        style={{ background: "rgba(139,92,246,0.15)" }}>
                        {u.avatar_url ? (
                          <Image src={u.avatar_url} alt={u.name ?? ""} width={44} height={44}
                            className="object-cover" unoptimized />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User size={18} className="text-[#A78BFA]" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-white/80 truncate">{u.name ?? "FitFusion User"}</p>
                          {u.is_premium && (
                            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#A855F7]/10 border border-[#A855F7]/20 text-[#C084FC]">
                              Pro
                            </span>
                          )}
                        </div>
                        {u.style_preferences?.length > 0 && (
                          <p className="text-xs text-white/30 truncate mt-0.5">
                            {u.style_preferences.slice(0, 3).join(" · ")}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-white/20 flex-shrink-0">View →</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck, Users, Camera, Layers, TrendingUp,
  Activity, CheckCircle2, AlertCircle, Clock,
  Crown, User, MoreHorizontal, Search,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

type Profile = {
  id: string;
  name: string | null;
  avatar_url: string | null;
  is_admin: boolean;
  is_premium: boolean;
  onboarded: boolean;
  created_at: string;
};

type Stats = {
  total_users: number;
  total_pro: number;
  total_wardrobe_items: number;
  total_tryons: number;
  total_looks: number;
  new_this_week: number;
};

function RoleBadge({ isAdmin, isPremium }: { isAdmin: boolean; isPremium: boolean }) {
  if (isAdmin) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/20 text-[10px] font-semibold text-amber-400 uppercase tracking-wide">
      <ShieldCheck size={9} /> Admin
    </span>
  );
  if (isPremium) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#A855F7]/10 border border-[#A855F7]/20 text-[10px] font-semibold text-[#C084FC] uppercase tracking-wide">
      <Crown size={9} /> Pro
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 border border-border text-[10px] font-medium text-text-muted uppercase tracking-wide">
      <User size={9} /> User
    </span>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClient();
  const [adminName, setAdminName] = useState("");
  const [users, setUsers] = useState<Profile[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }

      const { data: profile } = await supabase
        .from("profiles").select("*").eq("id", user.id).single();
      const p = profile as Profile | null;
      if (!p?.is_admin) { router.push("/"); return; }
      setAdminName(p.name ?? "Admin");

      // Load all users
      const { data: allUsers } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      setUsers((allUsers as Profile[]) ?? []);

      // Load stats via direct counts
      const [usersCount, proCount, wardrobeCount, looksCount, tryonsCount, weekCount] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_premium", true),
        supabase.from("wardrobe_items").select("id", { count: "exact", head: true }),
        supabase.from("saved_looks").select("id", { count: "exact", head: true }),
        supabase.from("tryon_history").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true })
          .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString()),
      ]);
      setStats({
        total_users: usersCount.count ?? 0,
        total_pro: proCount.count ?? 0,
        total_wardrobe_items: wardrobeCount.count ?? 0,
        total_tryons: tryonsCount.count ?? 0,
        total_looks: looksCount.count ?? 0,
        new_this_week: weekCount.count ?? 0,
      });
      setLoading(false);
    };
    init();
  }, []);

  const togglePremium = async (userId: string, currentValue: boolean) => {
    setUpdatingId(userId);
    const { error } = await supabase
      .from("profiles")
      .update({ is_premium: !currentValue } as never)
      .eq("id", userId);
    if (error) {
      toast.error("Failed to update");
    } else {
      setUsers((prev) => prev.map((u) =>
        u.id === userId ? { ...u, is_premium: !currentValue } : u
      ));
      toast.success(!currentValue ? "User upgraded to Pro" : "Pro removed");
    }
    setUpdatingId(null);
  };

  const filtered = users.filter((u) =>
    (u.name ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const STAT_CARDS = stats ? [
    { label: "Total Users",    value: stats.total_users,          icon: Users,    color: "text-[#A855F7]",  bg: "bg-[#A855F7]/10 border-[#A855F7]/20" },
    { label: "Pro Users",      value: stats.total_pro,            icon: Crown,    color: "text-amber-400",  bg: "bg-amber-400/10 border-amber-400/20"  },
    { label: "Try-Ons",        value: stats.total_tryons,         icon: Camera,   color: "text-blue-400",   bg: "bg-blue-400/10 border-blue-400/20"    },
    { label: "New This Week",  value: stats.new_this_week,        icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20" },
  ] : [];

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-5 py-4"
        style={{ background: "rgba(9,9,20,0.95)", backdropFilter: "blur(20px)" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
            <ShieldCheck size={15} className="text-amber-400" />
          </div>
          <div>
            <h1 className="text-base font-bold text-text-primary tracking-tight">Admin Panel</h1>
            <p className="text-xs text-text-muted">Welcome back, {adminName}</p>
          </div>
          <div className="ml-auto flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-emerald-400/8 border border-emerald-400/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400 font-medium">Live</span>
          </div>
        </div>
      </div>

      <div className="p-5 max-w-5xl mx-auto space-y-6">

        {/* Stats */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card p-5 h-24 animate-pulse bg-elevated" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="card p-4"
              >
                <div className={`w-8 h-8 rounded-md ${bg} border flex items-center justify-center mb-3`}>
                  <Icon size={15} className={color} />
                </div>
                <p className="text-2xl font-bold text-text-primary tabular-nums">{value}</p>
                <p className="text-xs text-text-muted mt-0.5">{label}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* User Management */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card"
        >
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Users size={15} className="text-[#A855F7]" />
              <h2 className="font-semibold text-text-primary text-sm">Users</h2>
              <span className="text-xs text-text-muted px-1.5 py-0.5 bg-white/5 rounded">
                {users.length}
              </span>
            </div>
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
                className="input pl-8 h-8 text-xs w-48"
              />
            </div>
          </div>

          <div className="divide-y divide-border">
            {loading
              ? [...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 animate-pulse">
                    <div className="w-8 h-8 rounded-md bg-elevated" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-elevated rounded w-32" />
                      <div className="h-2.5 bg-elevated rounded w-48" />
                    </div>
                  </div>
                ))
              : filtered.map((user) => (
                  <div key={user.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors">
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-md bg-[#A855F7]/15 border border-[#A855F7]/15 flex items-center justify-center flex-shrink-0">
                      {user.avatar_url
                        ? <img src={user.avatar_url} alt="" className="w-full h-full rounded-md object-cover" />
                        : <User size={14} className="text-[#C084FC]" />
                      }
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium text-text-primary truncate">
                          {user.name ?? "Unnamed"}
                        </p>
                        <RoleBadge isAdmin={user.is_admin} isPremium={user.is_premium} />
                      </div>
                      <p className="text-xs text-text-muted">
                        Joined {new Date(user.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                        {user.onboarded ? " · onboarded" : " · not onboarded"}
                      </p>
                    </div>

                    {/* Actions — can't change admin's role */}
                    {!user.is_admin && (
                      <button
                        onClick={() => togglePremium(user.id, user.is_premium)}
                        disabled={updatingId === user.id}
                        className={cn(
                          "text-xs font-medium px-3 py-1.5 rounded-md border transition-colors",
                          user.is_premium
                            ? "border-[#A855F7]/30 text-[#C084FC] hover:bg-[#A855F7]/8"
                            : "border-border text-text-muted hover:border-white/12 hover:text-text-secondary"
                        )}
                      >
                        {updatingId === user.id ? "..." : user.is_premium ? "Revoke Pro" : "Grant Pro"}
                      </button>
                    )}
                  </div>
                ))
            }
            {!loading && filtered.length === 0 && (
              <div className="p-8 text-center text-text-muted text-sm">No users found</div>
            )}
          </div>
        </motion.div>

        {/* Platform Stats */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="grid sm:grid-cols-3 gap-4"
          >
            {[
              { label: "Wardrobe Items", value: stats.total_wardrobe_items, icon: Layers },
              { label: "Saved Looks", value: stats.total_looks, icon: Activity },
              { label: "Try-On Sessions", value: stats.total_tryons, icon: Camera },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="card p-4 flex items-center gap-3">
                <Icon size={16} className="text-text-muted flex-shrink-0" />
                <div>
                  <p className="text-lg font-bold text-text-primary tabular-nums">{value}</p>
                  <p className="text-xs text-text-muted">{label}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

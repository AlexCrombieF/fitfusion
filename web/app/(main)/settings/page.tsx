"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Bell, CreditCard, HelpCircle, LogOut, Camera,
  Sun, Moon, Globe, Trash2, Check, X, Zap, Upload,
  Shirt, Heart, Sparkles, ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useUIStore } from "@/lib/store";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

const STYLE_PREFS = ["Casual", "Streetwear", "Formal", "Athleisure", "Minimalist", "Bohemian", "Vintage", "Luxury"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const BODY_TYPES = ["Slim", "Regular", "Athletic", "Curvy", "Plus"];

type Profile = {
  name: string;
  avatar_url: string | null;
  body_type: string;
  size: string;
  is_admin: boolean;
  is_premium: boolean;
  style_preferences: string[];
  height_cm: number | null;
  weight_kg: number | null;
};

type Usage = { wardrobe: number; looks: number };

/* ── Toggle ── */
function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <motion.button
      onClick={() => onChange(!value)}
      className={cn(
        "w-11 h-6 rounded-full transition-colors duration-300 relative flex-shrink-0",
        value ? "bg-[#7C3AED]" : "bg-white/10"
      )}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
        style={{ left: value ? "calc(100% - 1.25rem)" : "0.25rem" }}
      />
    </motion.button>
  );
}

/* ── Subscription Modal ── */
function SubscriptionModal({ onClose, usage, isPremium }: {
  onClose: () => void;
  usage: Usage;
  isPremium: boolean;
}) {
  const FREE_LIMITS = { wardrobe: 20, looks: 10, tryons: 5 };
  const features = [
    { label: "Unlimited AI try-ons", free: "5 / month", pro: "Unlimited" },
    { label: "Wardrobe items", free: "20 items", pro: "Unlimited" },
    { label: "Saved looks", free: "10 looks", pro: "Unlimited" },
    { label: "HD exports", free: false, pro: true },
    { label: "Priority rendering", free: false, pro: true },
    { label: "AR live try-on", free: false, pro: true },
    { label: "Early access to new features", free: false, pro: true },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="w-full max-w-md rounded-3xl overflow-hidden"
          style={{ background: "var(--bg-card)", border: "1px solid rgba(139,92,246,0.18)" }}
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative p-6 pb-4"
            style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(201,169,110,0.06) 100%)" }}>
            <button onClick={onClose} className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/12 transition-colors">
              <X size={13} className="text-white/60" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={13} className="text-[#C9A96E]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#C9A96E]">FitFusion Pro</span>
            </div>
            <h2 className="text-2xl font-medium text-white" style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
              Unlock your full wardrobe.
            </h2>
            <p className="text-sm text-white/45 mt-1">Everything you need to style without limits.</p>
          </div>

          {/* Usage bars */}
          {!isPremium && (
            <div className="px-6 py-4 border-b border-white/[0.06] space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Your Usage This Month</p>
              {[
                { label: "Wardrobe items", used: usage.wardrobe, limit: FREE_LIMITS.wardrobe, icon: Shirt },
                { label: "Saved looks", used: usage.looks, limit: FREE_LIMITS.looks, icon: Heart },
                { label: "AI try-ons", used: 0, limit: FREE_LIMITS.tryons, icon: Camera },
              ].map(({ label, used, limit, icon: Icon }) => {
                const pct = Math.min((used / limit) * 100, 100);
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Icon size={12} className="text-white/30" />
                        <span className="text-xs text-white/50">{label}</span>
                      </div>
                      <span className="text-xs font-semibold text-white/60">{used} / {limit}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{
                          background: pct >= 80
                            ? "linear-gradient(90deg, #F59E0B, #EF4444)"
                            : "linear-gradient(90deg, #7C3AED, #A855F7)"
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Feature comparison */}
          <div className="px-6 py-4 space-y-1">
            {features.map(({ label, free, pro }) => (
              <div key={label} className="flex items-center gap-3 py-2">
                <div className="flex-1 text-sm text-white/60">{label}</div>
                <div className="w-20 text-center text-xs text-white/30">
                  {free === false ? <X size={12} className="mx-auto text-white/20" /> : free}
                </div>
                <div className="w-20 text-center text-xs text-[#A78BFA] font-semibold">
                  {pro === true ? <Check size={12} className="mx-auto text-emerald-400" /> : pro}
                </div>
              </div>
            ))}
            <div className="flex items-center gap-3 py-1 border-t border-white/[0.06] mt-1">
              <div className="flex-1" />
              <div className="w-20 text-center text-[10px] font-bold uppercase tracking-wider text-white/25">Free</div>
              <div className="w-20 text-center text-[10px] font-bold uppercase tracking-wider text-[#C9A96E]">Pro</div>
            </div>
          </div>

          {/* CTA */}
          <div className="px-6 pb-6 pt-2 space-y-2">
            <button
              onClick={() => { toast("Payments coming soon — you'll be first to know!", { icon: "✦" }); onClose(); }}
              className="w-full py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)", color: "#fff" }}
            >
              <Zap size={14} />
              Upgrade to Pro
            </button>
            <button onClick={onClose} className="w-full py-2.5 rounded-2xl text-xs text-white/30 hover:text-white/50 transition-colors">
              Maybe later
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ── Main Page ── */
export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();
  const { theme, setTheme } = useUIStore();

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile>({
    name: "", avatar_url: null, body_type: "Regular",
    size: "M", is_admin: false, is_premium: false, style_preferences: [],
    height_cm: null, weight_kg: null,
  });
  const [usage, setUsage] = useState<Usage>({ wardrobe: 0, looks: 0 });
  const [notifications, setNotifications] = useState({
    newFeatures: true, aiPicks: true, social: false, marketing: false,
  });
  const [publicProfile, setPublicProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      setUserId(user.id);
      setEmail(user.email ?? "");

      const [profileRes, wardrobeRes, looksRes] = await Promise.all([
        supabase.from("profiles")
          .select("name, avatar_url, body_type, size, is_admin, is_premium, style_preferences, height_cm, weight_kg")
          .eq("id", user.id).single() as unknown as Promise<{ data: Profile | null }>,
        supabase.from("wardrobe_items").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("saved_looks").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      ]);

      if (profileRes.data) {
        const p = profileRes.data;
        setProfile({
          name: p.name ?? "",
          avatar_url: p.avatar_url ?? null,
          body_type: p.body_type ?? "Regular",
          size: p.size ?? "M",
          is_admin: p.is_admin ?? false,
          is_premium: p.is_premium ?? false,
          style_preferences: p.style_preferences?.length ? p.style_preferences : [],
          height_cm: p.height_cm ?? null,
          weight_kg: p.weight_kg ?? null,
        });
      }
      setUsage({
        wardrobe: wardrobeRes.count ?? 0,
        looks: looksRes.count ?? 0,
      });
    };
    load();
  }, []);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    setIsUploadingAvatar(true);
    try {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${userId}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
      const url = `${publicUrl}?t=${Date.now()}`;
      await supabase.from("profiles").update({ avatar_url: url } as never).eq("id", userId);
      await supabase.from("saved_looks").update({ user_avatar: url } as never).eq("user_id", userId);
      setProfile(p => ({ ...p, avatar_url: url }));
      toast.success("Profile photo updated!");
    } catch {
      toast.error("Upload failed — try again");
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const toggleStyle = (s: string) =>
    setProfile(p => ({
      ...p,
      style_preferences: p.style_preferences.includes(s)
        ? p.style_preferences.filter(x => x !== s)
        : [...p.style_preferences, s],
    }));

  const save = async () => {
    if (!userId) return;
    setIsSaving(true);
    const { error } = await supabase.from("profiles").update({
      name: profile.name,
      body_type: profile.body_type,
      size: profile.size,
      style_preferences: profile.style_preferences,
      height_cm: profile.height_cm,
      weight_kg: profile.weight_kg,
      updated_at: new Date().toISOString(),
    } as never).eq("id", userId);
    setIsSaving(false);
    if (error) toast.error("Failed to save");
    else toast.success("Settings saved!");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const displayName = profile.name || email.split("@")[0] || "You";

  const sections = [
    { id: "profile", label: "Profile" },
    { id: "style", label: "Style" },
    { id: "notifications", label: "Notifications" },
    { id: "privacy", label: "Privacy" },
    { id: "appearance", label: "Appearance" },
    { id: "account", label: "Account" },
  ];

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-void)" }}>
      {showUpgrade && (
        <SubscriptionModal
          onClose={() => setShowUpgrade(false)}
          usage={usage}
          isPremium={profile.is_premium}
        />
      )}

      {/* Header */}
      <div
        className="sticky top-0 z-30 border-b border-white/[0.06] px-6 py-4 flex items-center justify-between"
        style={{ background: "rgba(7,6,15,0.92)", backdropFilter: "blur(20px)" }}
      >
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Settings</h1>
          <p className="text-xs text-white/40 mt-0.5">Manage your account & preferences</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={save} disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold"
          style={{ background: "#7C3AED", color: "#fff" }}
        >
          {isSaving
            ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Check size={14} />
          }
          {isSaving ? "Saving…" : "Save"}
        </motion.button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="hidden md:block w-52 border-r border-white/[0.06] p-4 sticky top-[65px] h-[calc(100vh-65px)]">
          <nav className="space-y-0.5">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={cn(
                  "w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all",
                  activeSection === s.id
                    ? "bg-[#7C3AED]/12 text-[#C084FC] font-medium"
                    : "text-white/50 hover:text-white/80 hover:bg-white/[0.04]"
                )}>
                {s.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 pb-28 max-w-2xl space-y-8">

          {/* ── Profile ── */}
          <section id="profile">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Profile</p>
            <div className="rounded-2xl border border-white/[0.07] p-6 space-y-5" style={{ background: "var(--bg-card)" }}>
              <div className="flex items-center gap-5">
                {/* Avatar — label-based upload for iOS compatibility */}
                <label htmlFor="avatar-upload" className="relative flex-shrink-0 cursor-pointer group">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center border border-white/10 transition-opacity group-hover:opacity-80"
                    style={{ background: "rgba(139,92,246,0.15)" }}>
                    {profile.avatar_url ? (
                      <Image src={profile.avatar_url} alt="Avatar" width={80} height={80}
                        className="object-cover w-full h-full" unoptimized />
                    ) : (
                      <User size={28} className="text-[#A78BFA]" />
                    )}
                  </div>
                  <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full border border-white/10 flex items-center justify-center"
                    style={{ background: "#1E1A36" }}>
                    {isUploadingAvatar
                      ? <div className="w-3 h-3 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
                      : <Camera size={12} className="text-white/70" />
                    }
                  </div>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={handleAvatarChange}
                    disabled={isUploadingAvatar}
                  />
                </label>

                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{displayName}</p>
                  <p className="text-sm text-white/40 truncate">{email}</p>
                  <span className={cn(
                    "mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border",
                    profile.is_admin ? "bg-amber-400/10 border-amber-400/20 text-amber-400"
                      : profile.is_premium ? "bg-[#A855F7]/10 border-[#A855F7]/20 text-[#C084FC]"
                      : "bg-white/5 border-white/10 text-white/40"
                  )}>
                    {profile.is_admin ? "⚡ Admin" : profile.is_premium ? "✦ Pro" : "◦ Free"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/40 mb-1.5">Display Name</label>
                  <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                    placeholder="Your name"
                    className="w-full px-3 py-2.5 rounded-xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/40 mb-1.5">Email</label>
                  <input value={email} disabled
                    className="w-full px-3 py-2.5 rounded-xl text-sm text-white/30 bg-white/[0.03] border border-white/[0.05] cursor-not-allowed" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/40 mb-3">Measurements</label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-white/30 mb-1.5">Height</label>
                    <div className="relative">
                      <input
                        type="number" min="100" max="250"
                        value={profile.height_cm ?? ""}
                        onChange={e => setProfile(p => ({ ...p, height_cm: e.target.value ? parseInt(e.target.value) : null }))}
                        placeholder="e.g. 175"
                        className="w-full px-3 py-2.5 pr-10 rounded-xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/30">cm</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-white/30 mb-1.5">Weight</label>
                    <div className="relative">
                      <input
                        type="number" min="30" max="300" step="0.1"
                        value={profile.weight_kg ?? ""}
                        onChange={e => setProfile(p => ({ ...p, weight_kg: e.target.value ? parseFloat(e.target.value) : null }))}
                        placeholder="e.g. 68"
                        className="w-full px-3 py-2.5 pr-10 rounded-xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/30">kg</span>
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-white/25 mt-2">Used for better size and fit recommendations</p>
              </div>
            </div>
          </section>

          {/* ── Style ── */}
          <section id="style">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Style Preferences</p>
            <div className="rounded-2xl border border-white/[0.07] p-6 space-y-6" style={{ background: "var(--bg-card)" }}>
              <div>
                <label className="block text-xs font-medium text-white/40 mb-3">Your Vibe</label>
                <div className="flex flex-wrap gap-2">
                  {STYLE_PREFS.map(s => (
                    <motion.button key={s} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      onClick={() => toggleStyle(s)}
                      className={cn(
                        "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all",
                        profile.style_preferences.includes(s)
                          ? "bg-[#7C3AED]/15 border-[#7C3AED]/40 text-[#C084FC]"
                          : "border-white/10 text-white/40 hover:border-white/20 hover:text-white/60"
                      )}>
                      {s}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/40 mb-3">Body Type</label>
                <div className="flex flex-wrap gap-2">
                  {BODY_TYPES.map(bt => (
                    <button key={bt} onClick={() => setProfile(p => ({ ...p, body_type: bt }))}
                      className={cn(
                        "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all",
                        profile.body_type === bt
                          ? "bg-[#C9A96E]/15 border-[#C9A96E]/40 text-[#C9A96E]"
                          : "border-white/10 text-white/40 hover:border-white/20 hover:text-white/60"
                      )}>
                      {bt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/40 mb-3">Default Size</label>
                <div className="flex gap-2">
                  {SIZES.map(sz => (
                    <button key={sz} onClick={() => setProfile(p => ({ ...p, size: sz }))}
                      className={cn(
                        "w-12 h-10 rounded-xl text-sm font-semibold border transition-all",
                        profile.size === sz
                          ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-[#C084FC]"
                          : "border-white/10 text-white/40 hover:border-white/20 hover:text-white/60"
                      )}>
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ── Notifications ── */}
          <section id="notifications">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Notifications</p>
            <div className="rounded-2xl border border-white/[0.07] divide-y divide-white/[0.06]" style={{ background: "var(--bg-card)" }}>
              {[
                { key: "newFeatures" as const, label: "New Features", desc: "AI updates and new tools" },
                { key: "aiPicks" as const, label: "AI Daily Picks", desc: "Personalised outfit suggestions each morning" },
                { key: "social" as const, label: "Social Activity", desc: "Likes and follows on your looks" },
                { key: "marketing" as const, label: "Deals & Promotions", desc: "Fashion deals and brand partnerships" },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white/80">{label}</p>
                    <p className="text-xs text-white/35 mt-0.5">{desc}</p>
                  </div>
                  <Toggle value={notifications[key]} onChange={v => setNotifications(n => ({ ...n, [key]: v }))} />
                </div>
              ))}
            </div>
          </section>

          {/* ── Privacy ── */}
          <section id="privacy">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Privacy</p>
            <div className="rounded-2xl border border-white/[0.07] divide-y divide-white/[0.06]" style={{ background: "var(--bg-card)" }}>
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-white/80">Public Profile</p>
                  <p className="text-xs text-white/35 mt-0.5">Allow others to see your looks</p>
                </div>
                <Toggle value={publicProfile} onChange={setPublicProfile} />
              </div>
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-white/80">Share Data with AI</p>
                  <p className="text-xs text-white/35 mt-0.5">Help improve recommendations (anonymised)</p>
                </div>
                <Toggle value={false} onChange={() => {}} />
              </div>
            </div>
          </section>

          {/* ── Appearance ── */}
          <section id="appearance">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Appearance</p>
            <div className="rounded-2xl border border-white/[0.07] p-4" style={{ background: "var(--bg-card)" }}>
              <div className="grid grid-cols-2 gap-3">
                {(["dark", "light"] as const).map(t => (
                  <button key={t} onClick={() => setTheme(t)}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-xl border transition-all",
                      theme === t
                        ? "border-[#7C3AED]/30 bg-[#7C3AED]/[0.08]"
                        : "border-white/[0.06] hover:border-white/10"
                    )}>
                    {t === "dark"
                      ? <Moon size={17} className={theme === "dark" ? "text-[#C084FC]" : "text-white/30"} />
                      : <Sun size={17} className={theme === "light" ? "text-amber-400" : "text-white/30"} />
                    }
                    <span className={cn("text-sm font-medium capitalize",
                      theme === t ? "text-white/80" : "text-white/35")}>
                      {t} Mode
                    </span>
                    {theme === t && <Check size={12} className="ml-auto text-[#A855F7]" />}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* ── Account ── */}
          <section id="account">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Account</p>
            <div className="rounded-2xl border border-white/[0.07] divide-y divide-white/[0.06]" style={{ background: "var(--bg-card)" }}>
              {/* Subscription */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(124,58,237,0.12)" }}>
                  <CreditCard size={15} className="text-[#A78BFA]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white/80">Subscription</p>
                  <p className="text-xs text-white/35 mt-0.5">
                    {profile.is_premium ? "Pro plan · Active" : `Free plan · ${usage.wardrobe}/20 items · ${usage.looks}/10 looks`}
                  </p>
                </div>
                {!profile.is_premium && (
                  <button onClick={() => setShowUpgrade(true)}
                    className="text-xs font-bold text-[#C9A96E] hover:text-[#E2C99E] transition-colors flex items-center gap-1">
                    Upgrade <ArrowRight size={11} />
                  </button>
                )}
              </div>

              {/* Help */}
              <Link href="/support" className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  <HelpCircle size={15} className="text-white/40" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white/80">Help & Support</p>
                  <p className="text-xs text-white/35 mt-0.5">FAQs and contact support</p>
                </div>
                <ArrowRight size={13} className="text-white/20" />
              </Link>

              {/* Sign out */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  <LogOut size={15} className="text-white/40" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white/80">Sign Out</p>
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={signOut}
                  className="text-xs font-semibold text-white/40 hover:text-white/70 transition-colors">
                  Sign Out →
                </motion.button>
              </div>

              {/* Delete */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                  <Trash2 size={15} className="text-red-400/60" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-400/80">Delete Account</p>
                  <p className="text-xs text-white/35 mt-0.5">Permanently removes all your data</p>
                </div>
                <button onClick={() => toast.error("Contact support to delete your account")}
                  className="text-xs font-semibold text-red-400/50 hover:text-red-400 transition-colors">
                  Delete →
                </button>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

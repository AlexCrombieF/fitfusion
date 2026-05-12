"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User, Bell, Shield, Palette, CreditCard, HelpCircle,
  LogOut, ChevronRight, Camera, Upload, Sun, Moon,
  Sparkles, Globe, Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const STYLE_PREFS = ["Casual", "Streetwear", "Formal", "Athleisure", "Minimalist", "Bohemian", "Vintage", "Luxury"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

function SettingRow({ icon: Icon, label, description, action }: {
  icon: React.ElementType; label: string; description?: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-border last:border-0">
      <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
        <Icon size={16} className="text-text-secondary" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-text-primary">{label}</p>
        {description && <p className="text-xs text-text-muted mt-0.5">{description}</p>}
      </div>
      {action ?? <ChevronRight size={14} className="text-text-muted" />}
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <motion.button
      onClick={() => onChange(!value)}
      className={cn(
        "w-11 h-6 rounded-full transition-all duration-300 relative flex-shrink-0",
        value ? "bg-gold" : "bg-white/10"
      )}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-void shadow-md"
        style={{ left: value ? "calc(100% - 1.25rem)" : "0.25rem" }}
      />
    </motion.button>
  );
}

export default function SettingsPage() {
  const [name, setName] = useState("Alex Rivera");
  const [email, setEmail] = useState("alex@example.com");
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedStyles, setSelectedStyles] = useState(["Minimalist", "Casual"]);
  const [notifications, setNotifications] = useState({ newFeatures: true, aiPicks: true, social: false, marketing: false });
  const [privacy, setPrivacy] = useState({ publicProfile: true, shareData: false });
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [isSaving, setIsSaving] = useState(false);

  const toggleStyle = (s: string) =>
    setSelectedStyles((p) => p.includes(s) ? p.filter((i) => i !== s) : [...p, s]);

  const save = async () => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 1200));
    setIsSaving(false);
    toast.success("Settings saved!");
  };

  const sections = [
    { id: "profile", label: "Profile" },
    { id: "style", label: "Style Preferences" },
    { id: "notifications", label: "Notifications" },
    { id: "privacy", label: "Privacy" },
    { id: "appearance", label: "Appearance" },
    { id: "account", label: "Account" },
  ];

  const [activeSection, setActiveSection] = useState("profile");

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-6 py-4 flex items-center justify-between"
        style={{ background: "rgba(8,8,16,0.9)", backdropFilter: "blur(20px)" }}>
        <div>
          <h1 className="font-display text-2xl font-bold text-text-primary">Settings</h1>
          <p className="text-xs text-text-muted">Manage your account & preferences</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={save}
          disabled={isSaving}
          className="btn-gold text-sm px-5 py-2 flex items-center gap-2"
        >
          {isSaving ? <div className="w-3.5 h-3.5 border-2 border-void/30 border-t-void rounded-full animate-spin" /> : null}
          {isSaving ? "Saving..." : "Save Changes"}
        </motion.button>
      </div>

      <div className="flex">
        {/* Sidebar Nav */}
        <div className="hidden md:block w-56 border-r border-border p-4 sticky top-[69px] h-[calc(100vh-69px)]">
          <nav className="space-y-1">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={cn(
                  "w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all",
                  activeSection === s.id
                    ? "bg-gold/10 text-gold font-medium"
                    : "text-text-secondary hover:text-text-primary hover:bg-white/5"
                )}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 max-w-2xl">
          {/* Profile Section */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="font-display text-lg font-bold text-text-primary mb-4">Profile</h2>
            <div className="card p-6 space-y-5">
              {/* Avatar */}
              <div className="flex items-center gap-5">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-gold flex items-center justify-center shadow-gold">
                    <User size={28} className="text-void" />
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-elevated border border-border flex items-center justify-center hover:bg-card-hover transition-colors">
                    <Camera size={12} className="text-text-secondary" />
                  </button>
                </div>
                <div>
                  <p className="font-semibold text-text-primary">{name}</p>
                  <p className="text-sm text-text-muted">Premium Member</p>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gold/10 text-gold border border-gold/20 mt-1 inline-block">
                    ✦ Premium
                  </span>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Full Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Email</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} className="input text-sm" />
                </div>
              </div>
            </div>
          </motion.section>

          {/* Style Preferences */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-8">
            <h2 className="font-display text-lg font-bold text-text-primary mb-4">Style Preferences</h2>
            <div className="card p-6 space-y-5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-3">Your Style Vibe</label>
                <div className="flex flex-wrap gap-2">
                  {STYLE_PREFS.map((s) => (
                    <motion.button key={s} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      onClick={() => toggleStyle(s)}
                      className={cn("px-4 py-2 rounded-full text-sm font-medium transition-all",
                        selectedStyles.includes(s)
                          ? "bg-gold text-void border border-gold"
                          : "border border-border text-text-muted hover:border-border-strong hover:text-text-secondary")}>
                      {s}
                    </motion.button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-3">Default Size</label>
                <div className="flex gap-2">
                  {SIZES.map((sz) => (
                    <button key={sz} onClick={() => setSelectedSize(sz)}
                      className={cn("w-12 h-10 rounded-xl text-sm font-medium transition-all border",
                        selectedSize === sz ? "border-gold bg-gold/10 text-gold" : "border-border text-text-muted hover:border-border-strong")}>
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>

          {/* Notifications */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-8">
            <h2 className="font-display text-lg font-bold text-text-primary mb-4">Notifications</h2>
            <div className="card p-6">
              {[
                { key: "newFeatures" as const, label: "New Features", desc: "Get notified about AI updates and new tools" },
                { key: "aiPicks" as const, label: "AI Daily Picks", desc: "Receive personalised outfit suggestions each morning" },
                { key: "social" as const, label: "Social Activity", desc: "Likes, comments, and follows" },
                { key: "marketing" as const, label: "Deals & Promotions", desc: "Fashion deals and brand partnerships" },
              ].map(({ key, label, desc }) => (
                <SettingRow key={key} icon={Bell} label={label} description={desc}
                  action={<Toggle value={notifications[key]} onChange={(v) => setNotifications(p => ({ ...p, [key]: v }))} />}
                />
              ))}
            </div>
          </motion.section>

          {/* Privacy */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-8">
            <h2 className="font-display text-lg font-bold text-text-primary mb-4">Privacy</h2>
            <div className="card p-6">
              <SettingRow icon={Globe} label="Public Profile" description="Allow others to see your looks and wardrobe"
                action={<Toggle value={privacy.publicProfile} onChange={(v) => setPrivacy(p => ({ ...p, publicProfile: v }))} />}
              />
              <SettingRow icon={Sparkles} label="Share Data with AI" description="Help improve AI recommendations (anonymised)"
                action={<Toggle value={privacy.shareData} onChange={(v) => setPrivacy(p => ({ ...p, shareData: v }))} />}
              />
            </div>
          </motion.section>

          {/* Appearance */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
            <h2 className="font-display text-lg font-bold text-text-primary mb-4">Appearance</h2>
            <div className="card p-4">
              <div className="grid grid-cols-2 gap-3">
                {(["dark", "light"] as const).map((t) => (
                  <button key={t} onClick={() => setTheme(t)}
                    className={cn("flex items-center gap-3 p-4 rounded-xl border transition-all",
                      theme === t ? "border-gold/40 bg-gold/5" : "border-border hover:border-border-strong")}>
                    {t === "dark" ? <Moon size={18} className="text-gold" /> : <Sun size={18} className="text-amber-400" />}
                    <span className="text-sm font-medium text-text-primary capitalize">{t} Mode</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Danger Zone */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-8">
            <h2 className="font-display text-lg font-bold text-text-primary mb-4">Account</h2>
            <div className="card p-6">
              <SettingRow icon={CreditCard} label="Manage Subscription" description="Premium · Renews May 2027" />
              <SettingRow icon={HelpCircle} label="Help & Support" description="Docs, FAQs, and contact" />
              <SettingRow icon={LogOut} label="Sign Out" action={
                <button onClick={() => toast.success("Signed out")} className="text-xs text-text-muted hover:text-text-secondary transition-colors">
                  Sign Out →
                </button>
              } />
              <SettingRow icon={Trash2} label="Delete Account" description="Permanently delete your account and data" action={
                <button onClick={() => toast.error("Please contact support to delete your account")} className="text-xs text-red-400 hover:text-red-300 transition-colors">
                  Delete →
                </button>
              } />
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Check } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const SECTIONS = [
  {
    heading: "What we collect",
    body: "Your name, email, profile photo, body measurements, wardrobe photos, and style preferences. We also collect anonymised usage data (features used, pages visited) to improve FitFusion.",
  },
  {
    heading: "How we use your data",
    body: "To power your virtual try-on, personalise AI outfit recommendations, and sync your wardrobe across devices. We never sell your personal data to third parties.",
  },
  {
    heading: "Your wardrobe photos",
    body: "Photos you upload are stored securely on our servers and used solely to provide the try-on and wardrobe features. You can delete any photo or your entire account at any time.",
  },
  {
    heading: "Data storage & security",
    body: "All data is stored on encrypted servers (Supabase / AWS). Passwords are hashed and never stored in plain text. We use secure HTTPS connections for all data transfers.",
  },
  {
    heading: "Your rights",
    body: "You can view, edit, or delete your data at any time from your Settings page. You may also request a full export or permanent deletion of your account by contacting us at privacy@fitfusion.app.",
  },
  {
    heading: "Age requirement",
    body: "FitFusion is for users aged 13 and over. If you are under 18, please ensure a parent or guardian is aware you are using this service.",
  },
  {
    heading: "Cookies & analytics",
    body: "We use cookies to keep you logged in and anonymised analytics to understand how FitFusion is used. We do not use advertising cookies or sell data to ad networks.",
  },
  {
    heading: "Updates to this policy",
    body: "If we make material changes to how we handle your data, we will notify you in-app and ask you to review and re-accept before continuing.",
  },
];

export function TermsConsentModal() {
  const [show, setShow] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const check = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await (supabase
        .from("profiles")
        .select("terms_accepted_at")
        .eq("id", user.id)
        .single() as unknown as Promise<{ data: { terms_accepted_at: string | null } | null }>);
      if (data && !data.terms_accepted_at) setShow(true);
    };
    check();
  }, []);

  const accept = async () => {
    if (!agreed || saving) return;
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from("profiles")
      .update({ terms_accepted_at: new Date().toISOString() } as never)
      .eq("id", user.id);
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4"
          style={{ background: "rgba(7,6,15,0.92)", backdropFilter: "blur(12px)" }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="w-full max-w-md rounded-3xl overflow-hidden flex flex-col"
            style={{
              background: "var(--bg-card)",
              border: "1px solid rgba(139,92,246,0.18)",
              maxHeight: "90vh",
            }}
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-white/[0.06] flex-shrink-0">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.2)" }}>
                  <ShieldCheck size={18} className="text-[#A78BFA]" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white leading-tight">Before you continue</h2>
                  <p className="text-[11px] text-white/40 mt-0.5">Please read and agree to our terms</p>
                </div>
              </div>
            </div>

            {/* Scrollable content */}
            <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5"
              style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(139,92,246,0.2) transparent" }}>
              <p className="text-xs text-white/50 leading-relaxed">
                FitFusion is built around your trust. Here's a plain-English summary of what we collect and how we use it. You can read the full{" "}
                <Link href="/terms" className="text-[#A78BFA] hover:text-[#C084FC] transition-colors" target="_blank">Terms of Service</Link>
                {" "}and{" "}
                <Link href="/privacy" className="text-[#A78BFA] hover:text-[#C084FC] transition-colors" target="_blank">Privacy Policy</Link>
                {" "}at any time.
              </p>

              {SECTIONS.map(({ heading, body }) => (
                <div key={heading} className="rounded-2xl p-4"
                  style={{ background: "rgba(139,92,246,0.04)", border: "1px solid rgba(139,92,246,0.08)" }}>
                  <p className="text-[11px] font-semibold text-[#A78BFA] uppercase tracking-wider mb-1.5">{heading}</p>
                  <p className="text-xs text-white/55 leading-relaxed">{body}</p>
                </div>
              ))}

              <p className="text-[11px] text-white/30 leading-relaxed pb-2">
                By continuing, you also confirm you are aged 13 or over and that the information you provide is accurate.
                You can withdraw consent and delete your account at any time from Settings.
              </p>
            </div>

            {/* Footer */}
            <div className="px-6 py-5 border-t border-white/[0.06] flex-shrink-0 space-y-4"
              style={{ background: "rgba(0,0,0,0.2)" }}>
              {/* Checkbox */}
              <button
                onClick={() => setAgreed(a => !a)}
                className="flex items-start gap-3 w-full text-left group"
              >
                <div className={`w-5 h-5 rounded-md border flex-shrink-0 flex items-center justify-center mt-0.5 transition-all ${
                  agreed
                    ? "bg-[#7C3AED] border-[#7C3AED]"
                    : "border-white/20 group-hover:border-[#7C3AED]/50"
                }`}>
                  {agreed && <Check size={12} className="text-white" strokeWidth={3} />}
                </div>
                <p className="text-xs text-white/60 leading-relaxed group-hover:text-white/80 transition-colors">
                  I have read and agree to FitFusion's{" "}
                  <span className="text-[#A78BFA]">Terms of Service</span>
                  {" "}and{" "}
                  <span className="text-[#A78BFA]">Privacy Policy</span>,
                  and consent to my data being processed as described above.
                </p>
              </button>

              <button
                onClick={accept}
                disabled={!agreed || saving}
                className="w-full py-3.5 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2"
                style={{
                  background: agreed ? "#7C3AED" : "rgba(139,92,246,0.12)",
                  color: agreed ? "#fff" : "rgba(255,255,255,0.25)",
                  border: "1px solid",
                  borderColor: agreed ? "rgba(139,92,246,0.4)" : "rgba(139,92,246,0.1)",
                  cursor: agreed ? "pointer" : "not-allowed",
                }}
              >
                {saving
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><ShieldCheck size={15} /> Continue to FitFusion</>
                }
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

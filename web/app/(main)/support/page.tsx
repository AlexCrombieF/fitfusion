"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Mail, MessageCircle, Sparkles } from "lucide-react";
import Link from "next/link";

const FAQS = [
  {
    category: "Getting Started",
    items: [
      {
        q: "What is FitFusion?",
        a: "FitFusion is an AI-powered virtual try-on platform. Upload photos of your clothes, build your digital wardrobe, and see any outfit on yourself before you wear or buy it.",
      },
      {
        q: "Do I need an account to use FitFusion?",
        a: "You can browse the app and explore community looks without an account. To try on clothes, save your wardrobe, or share looks, you'll need to sign up — it's free.",
      },
      {
        q: "Is FitFusion free?",
        a: "Yes, FitFusion is free to use with generous limits. The Free plan includes up to 5 AI try-ons per month, 20 wardrobe items, and 10 saved looks. Upgrade to Pro for unlimited everything.",
      },
    ],
  },
  {
    category: "Try-On",
    items: [
      {
        q: "How does the AI try-on work?",
        a: "Upload a photo of yourself, then select clothing items from your wardrobe. Our AI overlays the garments onto your photo so you can see exactly how the outfit looks on your body.",
      },
      {
        q: "What photo should I use for try-on?",
        a: "Use a clear, well-lit full-body photo with a simple background. Standing straight with arms slightly away from your body gives the best results.",
      },
      {
        q: "Can I try on clothes I haven't bought yet?",
        a: "Yes — add any item to your wardrobe by uploading a photo of it, even from a shopping site. Then try it on virtually before committing to buy.",
      },
      {
        q: "What is AR Try-On?",
        a: "AR Try-On uses your phone's live camera to overlay clothing on your body in real time. It works best in good lighting and is available on iOS and Android.",
      },
    ],
  },
  {
    category: "Wardrobe",
    items: [
      {
        q: "How do I add items to my wardrobe?",
        a: "Go to Wardrobe and tap the upload button. You can photograph items from your physical wardrobe, or upload images from anywhere. Tag each item with a category and colour.",
      },
      {
        q: "How many items can I store?",
        a: "Free accounts store up to 20 wardrobe items. Pro accounts have no limit.",
      },
      {
        q: "Can I organise my wardrobe by category?",
        a: "Yes — items are automatically sorted by category (Tops, Bottoms, Footwear, etc.) and you can filter by colour, brand, or style tag.",
      },
    ],
  },
  {
    category: "Community & Looks",
    items: [
      {
        q: "How do I share a look with the community?",
        a: "Go to Saved Looks and tap 'Create Look'. You'll need to add at least one wardrobe item to a look before sharing it publicly.",
      },
      {
        q: "Can I copy someone else's look?",
        a: "Yes — tap 'Copy Look' on any community post to see that outfit applied in the try-on. You'll need to have similar items in your wardrobe to recreate it.",
      },
      {
        q: "How do likes work?",
        a: "You can like any public look. Your liked looks are saved to your profile. Likes are real — they're stored against your account and shown on the post.",
      },
    ],
  },
  {
    category: "Account & Privacy",
    items: [
      {
        q: "How do I change my profile photo?",
        a: "Go to Settings → Profile. Tap the camera icon on your avatar to upload a new photo.",
      },
      {
        q: "Can I make my looks private?",
        a: "Yes — when saving a look you can choose Public or Private. You can also change this later in Saved Looks by toggling visibility.",
      },
      {
        q: "How do I delete my account?",
        a: "Go to Settings → Account → Delete Account. Because this permanently removes all your data, please contact support first and we'll process it within 48 hours.",
      },
      {
        q: "Does FitFusion sell my data?",
        a: "No. We do not sell your personal data to third parties. Your wardrobe photos and try-on results are stored securely and only accessible to you unless you choose to share them.",
      },
    ],
  },
];

function AccordionItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/[0.06] last:border-0">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-4 py-4 text-left"
      >
        <span className="text-sm font-medium text-white/80">{q}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={15} className="text-white/30 flex-shrink-0" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <p className="text-sm text-white/45 leading-relaxed pb-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SupportPage() {
  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      {/* Header */}
      <div className="px-6 pt-10 pb-8 border-b border-white/[0.06]">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-2">Help Centre</p>
        <h1
          className="text-4xl font-medium text-white mb-3"
          style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}
        >
          How can we help?
        </h1>
        <p className="text-sm text-white/40 max-w-sm">
          Find answers below, or reach out and we'll get back to you.
        </p>
      </div>

      <div className="px-6 py-8 max-w-2xl space-y-8">
        {/* FAQ sections */}
        {FAQS.map(section => (
          <div key={section.category}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">
              {section.category}
            </p>
            <div
              className="rounded-2xl border border-white/[0.07] px-5"
              style={{ background: "var(--bg-card)" }}
            >
              {section.items.map(item => (
                <AccordionItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        ))}

        {/* Contact block */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">
            Still need help?
          </p>
          <div
            className="rounded-2xl border border-white/[0.07] p-6 space-y-4"
            style={{ background: "var(--bg-card)" }}
          >
            <a
              href="mailto:support@fitfusion.app"
              className="flex items-center gap-4 group"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(124,58,237,0.12)" }}
              >
                <Mail size={17} className="text-[#A78BFA]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">
                  Email Support
                </p>
                <p className="text-xs text-white/35">support@fitfusion.app · reply within 24 h</p>
              </div>
            </a>

            <div className="border-t border-white/[0.06]" />

            <div className="flex items-center gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(201,169,110,0.10)" }}
              >
                <Sparkles size={17} className="text-[#C9A96E]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white/80">AI Assistant</p>
                <p className="text-xs text-white/35">Coming soon — ask anything about your wardrobe</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

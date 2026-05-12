"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Download, Twitter, Instagram, Link, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import toast from "react-hot-toast";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  imageUrl: string;
  outfitName?: string;
}

export function ShareModal({ open, onClose, imageUrl, outfitName = "My Outfit" }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/look?img=${encodeURIComponent(imageUrl)}`
    : "";

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadImage = async () => {
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `fitfusion-${outfitName.replace(/\s+/g, "-").toLowerCase()}.png`;
    a.click();
    toast.success("Downloading…");
  };

  const shareButtons = [
    {
      label: "Copy Link",
      icon: copied ? Check : Copy,
      onClick: copyLink,
      className: copied ? "border-gold/40 bg-gold/10 text-gold" : "border-border text-text-secondary hover:border-border-strong",
    },
    {
      label: "Download",
      icon: Download,
      onClick: downloadImage,
      className: "border-border text-text-secondary hover:border-border-strong",
    },
    {
      label: "Twitter / X",
      icon: Twitter,
      onClick: () => {
        const text = encodeURIComponent(`Check out my AI outfit render "${outfitName}" on FitFusion 🔥`);
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`, "_blank");
      },
      className: "border-border text-text-secondary hover:border-border-strong",
    },
    {
      label: "Instagram Story",
      icon: Instagram,
      onClick: () => toast("Save the image first, then share it to your Instagram Story.", { icon: "📸" }),
      className: "border-border text-text-secondary hover:border-border-strong",
    },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Share Your Look" description="Export or share this outfit render" size="sm">
      {/* Preview thumbnail */}
      <div className="relative rounded-2xl overflow-hidden mb-5 aspect-[3/4] max-h-56 bg-card border border-border">
        <img src={imageUrl} alt={outfitName} className="w-full h-full object-cover" />
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-void/80">
          <p className="text-xs font-semibold text-text-primary">{outfitName}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {shareButtons.map(({ label, icon: Icon, onClick, className }) => (
          <motion.button
            key={label}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClick}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all ${className}`}
          >
            <Icon size={14} />
            {label}
          </motion.button>
        ))}
      </div>

      <div className="mt-4 p-3 rounded-xl bg-elevated border border-border">
        <div className="flex items-center gap-2">
          <Link size={12} className="text-text-muted flex-shrink-0" />
          <p className="text-xs text-text-muted truncate flex-1">{shareUrl}</p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={copyLink} className="text-xs text-gold flex-shrink-0 hover:text-gold-light transition-colors">
            {copied ? "Copied!" : "Copy"}
          </motion.button>
        </div>
      </div>
    </Modal>
  );
}

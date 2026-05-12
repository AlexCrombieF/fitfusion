"use client";

import { motion } from "framer-motion";
import { Sparkles, TrendingUp, Camera, ArrowRight, Play, Heart, Share2, Bookmark } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const TRENDING_LOOKS = [
  {
    id: "1", title: "Summer Linen Set", user: "Sofia K.", likes: 2840,
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80",
    tags: ["Minimalist", "Summer"],
  },
  {
    id: "2", title: "Urban Layer Stack", user: "Marcus T.", likes: 1920,
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400&q=80",
    tags: ["Streetwear", "Layering"],
  },
  {
    id: "3", title: "Monochrome Noir", user: "Zara M.", likes: 3410,
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&q=80",
    tags: ["Luxury", "Editorial"],
  },
  {
    id: "4", title: "Coastal Casual", user: "Leo P.", likes: 1580,
    image: "https://images.unsplash.com/photo-1550614000-4895a10e1bfd?w=400&q=80",
    tags: ["Casual", "Vacation"],
  },
];

const FEATURED_CATEGORIES = [
  { label: "Tops", emoji: "👕", count: 48 },
  { label: "Bottoms", emoji: "👖", count: 32 },
  { label: "Outerwear", emoji: "🧥", count: 25 },
  { label: "Footwear", emoji: "👟", count: 41 },
  { label: "Accessories", emoji: "💍", count: 67 },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-void">
      {/* Hero Section */}
      <section className="relative px-6 pt-12 pb-8 overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[400px] bg-gold/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-violet/5 rounded-full blur-[100px] pointer-events-none" />

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="max-w-4xl"
        >
          <motion.div variants={fadeUp} className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/10 border border-gold/20">
              <Sparkles size={12} className="text-gold" />
              <span className="text-xs font-medium text-gold">AI-Powered Try-On</span>
            </div>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-text-primary leading-[1.05] tracking-tight mb-5"
          >
            Your style,
            <br />
            <span className="bg-gradient-gold bg-clip-text text-transparent">
              reimagined
            </span>
            <br />
            by AI.
          </motion.h1>

          <motion.p variants={fadeUp} className="text-text-secondary text-lg max-w-xl mb-8 leading-relaxed">
            Try on any clothing item in seconds. Photorealistic renders, instant outfit matching,
            and your personal AI stylist — all in one place.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-4">
            <Link href="/try-on">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="btn-gold flex items-center gap-2 text-sm px-7"
              >
                <Camera size={16} />
                Start Try-On
              </motion.button>
            </Link>
            <Link href="/wardrobe">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="btn-ghost flex items-center gap-2 text-sm"
              >
                Build Wardrobe
                <ArrowRight size={15} />
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Quick Stats */}
      <section className="px-6 py-4">
        <div className="flex items-center gap-8 overflow-x-auto no-scrollbar">
          {[
            { label: "Items in Wardrobe", value: "124" },
            { label: "Outfits Created", value: "37" },
            { label: "Try-Ons Today", value: "8" },
            { label: "AI Suggestions", value: "∞" },
          ].map((stat) => (
            <div key={stat.label} className="flex-shrink-0">
              <p className="font-display text-2xl font-bold text-gold">{stat.value}</p>
              <p className="text-xs text-text-muted mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Quick Filter */}
      <section className="px-6 py-6">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
          <div className="flex-shrink-0 px-4 py-2 rounded-full bg-gold text-void text-sm font-semibold">
            All
          </div>
          {FEATURED_CATEGORIES.map((cat) => (
            <motion.div
              key={cat.label}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border border-border hover:border-border-strong hover:bg-white/5 cursor-pointer transition-all text-sm text-text-secondary font-medium"
            >
              <span>{cat.emoji}</span>
              {cat.label}
              <span className="text-text-muted text-xs">({cat.count})</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trending Looks */}
      <section className="px-6 py-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-gold" />
            <h2 className="font-display text-xl font-bold text-text-primary">Trending Looks</h2>
          </div>
          <Link href="/saved-looks" className="text-xs text-text-muted hover:text-gold transition-colors flex items-center gap-1">
            See all <ArrowRight size={12} />
          </Link>
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {TRENDING_LOOKS.map((look) => (
            <motion.div key={look.id} variants={fadeUp}>
              <LookCard look={look} />
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* AR Try-On CTA Banner */}
      <section className="px-6 py-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden p-8"
          style={{ background: "linear-gradient(135deg, rgba(212,175,55,0.12) 0%, rgba(139,92,246,0.08) 100%)", border: "1px solid rgba(212,175,55,0.2)" }}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-[60px]" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs font-medium text-text-secondary uppercase tracking-wider">Live AR</span>
              </div>
              <h3 className="font-display text-2xl md:text-3xl font-bold text-text-primary mb-2">
                Real-time AR Try-On
              </h3>
              <p className="text-text-secondary text-sm max-w-md">
                See clothes on your body live through your camera — no upload required.
                Powered by MediaPipe + AI pose estimation.
              </p>
            </div>
            <Link href="/try-on?mode=ar">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex-shrink-0 flex items-center gap-3 px-6 py-3 rounded-2xl bg-void/80 border border-border-strong text-text-primary font-medium text-sm backdrop-blur-sm hover:border-gold/30 transition-all"
              >
                <div className="w-9 h-9 rounded-full bg-gold/20 flex items-center justify-center">
                  <Play size={14} className="text-gold fill-gold ml-0.5" />
                </div>
                Launch AR Mode
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* AI Recommendations Preview */}
      <section className="px-6 py-4 pb-12">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-gold" />
            <h2 className="font-display text-xl font-bold text-text-primary">AI Picks for You</h2>
          </div>
          <Link href="/recommendations" className="text-xs text-text-muted hover:text-gold transition-colors flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-2"
        >
          {[
            { title: "Coastal Sunday", match: 98, tags: ["Linen", "Relaxed"] },
            { title: "Night Out Edit", match: 94, tags: ["Bold", "Monochrome"] },
            { title: "Office Ready", match: 91, tags: ["Smart", "Clean"] },
            { title: "Weekend Layers", match: 89, tags: ["Casual", "Cosy"] },
          ].map((rec, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              whileHover={{ y: -4 }}
              className="flex-shrink-0 w-52 card-hover rounded-2xl p-4 cursor-pointer"
            >
              <div className="w-full h-36 rounded-xl bg-gradient-card border border-border mb-3 flex items-center justify-center">
                <Sparkles size={24} className="text-gold/40" />
              </div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-semibold text-text-primary">{rec.title}</p>
                <span className="text-xs text-gold font-bold">{rec.match}%</span>
              </div>
              <div className="flex gap-1.5">
                {rec.tags.map((tag) => (
                  <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-text-muted">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}

function LookCard({ look }: { look: typeof TRENDING_LOOKS[0] }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer border border-border hover:border-border-strong transition-all"
    >
      <div className="relative aspect-[3/4] bg-card">
        <Image
          src={look.image}
          alt={look.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/20 to-transparent" />

        {/* Action Buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {[Heart, Bookmark, Share2].map((Icon, i) => (
            <motion.button
              key={i}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className="w-8 h-8 rounded-full bg-void/70 backdrop-blur-sm flex items-center justify-center border border-border-strong hover:border-gold/30 transition-all"
            >
              <Icon size={13} className="text-text-secondary hover:text-gold transition-colors" />
            </motion.button>
          ))}
        </div>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <p className="text-text-primary font-semibold text-sm mb-0.5">{look.title}</p>
          <p className="text-text-muted text-xs mb-2">by {look.user}</p>
          <div className="flex flex-wrap gap-1">
            {look.tags.map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-text-secondary">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-text-muted text-xs">
          <Heart size={11} />
          {look.likes.toLocaleString()}
        </div>
        <Link href="/try-on">
          <span className="text-[10px] font-semibold text-gold hover:text-gold-light transition-colors">
            Try On →
          </span>
        </Link>
      </div>
    </motion.div>
  );
}

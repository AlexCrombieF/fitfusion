"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Plus, Filter, Grid2X2, LayoutList, Heart, Trash2,
  Tag, Star, Upload, Layers, SortAsc,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";

const CATEGORIES = ["All", "Tops", "Bottoms", "Outerwear", "Footwear", "Accessories", "Dresses"];
const SORT_OPTIONS = ["Recent", "Name", "Category", "Favorites"];

const SAMPLE_ITEMS = [
  { id: "1", name: "White Oxford Shirt", category: "Tops", color: "#F5F5F0", emoji: "👔", brand: "COS", isFavorite: true, tags: ["Formal", "Clean"] },
  { id: "2", name: "Black Crewneck", category: "Tops", color: "#111111", emoji: "👕", brand: "Acne", isFavorite: false, tags: ["Casual"] },
  { id: "3", name: "Vintage Denim Jacket", category: "Outerwear", color: "#5C7FA6", emoji: "🧥", brand: "Levi's", isFavorite: true, tags: ["Streetwear", "Vintage"] },
  { id: "4", name: "Beige Wide-leg Trousers", category: "Bottoms", color: "#D9C5A7", emoji: "👖", brand: "Arket", isFavorite: false, tags: ["Relaxed"] },
  { id: "5", name: "Off-white Hoodie", category: "Tops", color: "#EDE8D5", emoji: "🧥", brand: "Off-White", isFavorite: true, tags: ["Luxury", "Street"] },
  { id: "6", name: "Nike Air Force 1", category: "Footwear", color: "#FAFAFA", emoji: "👟", brand: "Nike", isFavorite: true, tags: ["Sneakers"] },
  { id: "7", name: "Camel Overcoat", category: "Outerwear", color: "#C19A6B", emoji: "🧥", brand: "Max Mara", isFavorite: false, tags: ["Formal", "Winter"] },
  { id: "8", name: "Gold Chain", category: "Accessories", color: "#D4AF37", emoji: "📿", brand: "Custom", isFavorite: true, tags: ["Luxury"] },
  { id: "9", name: "Slim Dark Jeans", category: "Bottoms", color: "#1A1A2E", emoji: "👖", brand: "A.P.C.", isFavorite: false, tags: ["Essential"] },
  { id: "10", name: "Silk Scarf", category: "Accessories", color: "#C41E3A", emoji: "🧣", brand: "Hermès", isFavorite: true, tags: ["Luxury"] },
  { id: "11", name: "Chelsea Boots", category: "Footwear", color: "#2C1810", emoji: "🥾", brand: "Common Projects", isFavorite: false, tags: ["Formal", "Fall"] },
  { id: "12", name: "Linen Blazer", category: "Outerwear", color: "#E8DCC8", emoji: "👔", brand: "Theory", isFavorite: true, tags: ["Smart Casual"] },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3 } },
};

export default function WardrobePage() {
  const [items, setItems] = useState(SAMPLE_ITEMS);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("Recent");
  const [showUpload, setShowUpload] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const onDrop = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const newItem = {
      id: Date.now().toString(),
      name: file.name.replace(/\.[^.]+$/, ""),
      category: "Tops",
      color: "#888888",
      emoji: "👕",
      brand: "",
      isFavorite: false,
      tags: [],
    };
    setItems((prev) => [newItem, ...prev]);
    toast.success("Item added to wardrobe!");
    setShowUpload(false);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "image/*": [] }, multiple: false });

  const toggleFavorite = (id: string) =>
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, isFavorite: !i.isFavorite } : i));

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);

  const filtered = items.filter((item) => {
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.brand.toLowerCase().includes(search.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-6 py-4"
        style={{ background: "rgba(8,8,16,0.9)", backdropFilter: "blur(20px)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text-primary">Wardrobe</h1>
            <p className="text-xs text-text-muted">{filtered.length} items</p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2">
                <span className="text-xs text-text-secondary">{selectedIds.length} selected</span>
                <button onClick={() => setItems(items.filter(i => !selectedIds.includes(i.id)))}
                  className="p-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all">
                  <Trash2 size={14} />
                </button>
              </motion.div>
            )}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowUpload(true)}
              className="btn-gold text-sm flex items-center gap-2 px-4 py-2"
            >
              <Plus size={15} />
              Add Item
            </motion.button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, brand, or tag..."
            className="input pl-9 h-10 text-sm"
          />
        </div>

        {/* Category Filters */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                  activeCategory === cat
                    ? "bg-gold text-void"
                    : "text-text-secondary border border-border hover:border-border-strong hover:text-text-primary"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-3">
            <button
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              className="p-2 rounded-xl border border-border text-text-muted hover:text-text-secondary transition-all"
            >
              {viewMode === "grid" ? <LayoutList size={14} /> : <Grid2X2 size={14} />}
            </button>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 backdrop-blur-sm p-4"
            onClick={() => setShowUpload(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md glass-strong rounded-3xl p-8"
            >
              <h2 className="font-display text-2xl font-bold text-text-primary mb-2">Add Clothing</h2>
              <p className="text-text-secondary text-sm mb-6">Upload a photo, PNG, or scan a clothing item</p>
              <div
                {...getRootProps()}
                className={cn(
                  "border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all",
                  isDragActive ? "border-gold bg-gold/5" : "border-border hover:border-border-strong"
                )}
              >
                <input {...getInputProps()} />
                <Upload size={32} className="mx-auto text-text-muted mb-3" />
                <p className="text-text-secondary text-sm">
                  {isDragActive ? "Drop to upload" : "Drag clothing photo or click to browse"}
                </p>
                <p className="text-text-muted text-xs mt-1">Transparent PNG · JPG · WebP</p>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {["Take Photo", "Scan Item", "Import URL"].map((opt) => (
                  <button key={opt} className="py-2.5 rounded-xl border border-border text-xs text-text-secondary hover:border-border-strong hover:text-text-primary transition-all">
                    {opt}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid / List */}
      <div className="p-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <Layers size={24} className="text-text-muted" />
            </div>
            <p className="text-text-secondary font-medium">No items found</p>
            <p className="text-text-muted text-sm mt-1">Try a different search or category</p>
          </div>
        ) : viewMode === "grid" ? (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4"
          >
            {filtered.map((item) => (
              <motion.div key={item.id} variants={fadeUp}>
                <WardrobeCard
                  item={item}
                  isSelected={selectedIds.includes(item.id)}
                  onToggleFavorite={() => toggleFavorite(item.id)}
                  onToggleSelect={() => toggleSelect(item.id)}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                variants={fadeUp}
                className="flex items-center gap-4 p-4 card-hover rounded-2xl cursor-pointer"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: item.color + "22" }}
                >
                  {item.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-text-primary text-sm">{item.name}</p>
                  <p className="text-text-muted text-xs">{item.brand} · {item.category}</p>
                  <div className="flex gap-1 mt-1">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-text-muted">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleFavorite(item.id)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                    <Heart size={14} className={cn(item.isFavorite ? "text-red-400 fill-red-400" : "text-text-muted")} />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function WardrobeCard({
  item, isSelected, onToggleFavorite, onToggleSelect,
}: {
  item: typeof SAMPLE_ITEMS[0];
  isSelected: boolean;
  onToggleFavorite: () => void;
  onToggleSelect: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={onToggleSelect}
      className={cn(
        "group relative rounded-2xl overflow-hidden cursor-pointer transition-all border",
        isSelected ? "border-gold/50 ring-2 ring-gold/20" : "border-border hover:border-border-strong"
      )}
    >
      {/* Color swatch preview */}
      <div
        className="w-full aspect-square flex items-center justify-center text-5xl relative"
        style={{ background: `linear-gradient(135deg, ${item.color}33 0%, ${item.color}11 100%)` }}
      >
        {item.emoji}
        {isSelected && (
          <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-gold flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-void" />
          </div>
        )}
        <motion.button
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full bg-void/70 backdrop-blur-sm"
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
        >
          <Heart size={12} className={cn(item.isFavorite ? "text-red-400 fill-red-400" : "text-text-muted")} />
        </motion.button>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-xs font-semibold text-text-primary truncate">{item.name}</p>
        <p className="text-[10px] text-text-muted">{item.brand || item.category}</p>
        {item.tags.length > 0 && (
          <div className="flex gap-1 mt-1.5 flex-wrap">
            {item.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/5 text-text-muted">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

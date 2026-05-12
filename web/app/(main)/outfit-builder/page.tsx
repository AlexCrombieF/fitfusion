"use client";

import { useState } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { Plus, Sparkles, Save, Share2, Trash2, Layers, GripVertical, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const WARDROBE_ITEMS = [
  { id: "1", name: "White Oxford Shirt", category: "Tops", emoji: "👔", color: "#F5F5F0" },
  { id: "2", name: "Black Crewneck", category: "Tops", emoji: "👕", color: "#111111" },
  { id: "3", name: "Denim Jacket", category: "Outerwear", emoji: "🧥", color: "#5C7FA6" },
  { id: "4", name: "Beige Trousers", category: "Bottoms", emoji: "👖", color: "#D9C5A7" },
  { id: "5", name: "Off-white Hoodie", category: "Tops", emoji: "🧥", color: "#EDE8D5" },
  { id: "6", name: "Air Force 1", category: "Footwear", emoji: "👟", color: "#FAFAFA" },
  { id: "7", name: "Camel Coat", category: "Outerwear", emoji: "🧥", color: "#C19A6B" },
  { id: "8", name: "Gold Chain", category: "Accessories", emoji: "📿", color: "#D4AF37" },
  { id: "9", name: "Dark Jeans", category: "Bottoms", emoji: "👖", color: "#1A1A2E" },
  { id: "10", name: "Silk Scarf", category: "Accessories", emoji: "🧣", color: "#C41E3A" },
];

const SAVED_OUTFITS = [
  { id: "o1", name: "Monday Edit", items: ["1", "4", "6"], emoji: "✨" },
  { id: "o2", name: "Weekend Casual", items: ["2", "9", "6"], emoji: "🌿" },
  { id: "o3", name: "Night Out", items: ["5", "9", "8"], emoji: "🌙" },
];

const LAYER_ORDER = ["Accessories", "Tops", "Outerwear", "Bottoms", "Footwear"];

export default function OutfitBuilderPage() {
  const [outfitName, setOutfitName] = useState("My New Outfit");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [filterCategory, setFilterCategory] = useState("All");
  const [isSaving, setIsSaving] = useState(false);
  const [savedOutfits, setSavedOutfits] = useState(SAVED_OUTFITS);

  const addItem = (id: string) => {
    if (!selectedItems.includes(id)) setSelectedItems((p) => [...p, id]);
  };
  const removeItem = (id: string) => setSelectedItems((p) => p.filter((i) => i !== id));

  const categories = ["All", ...Array.from(new Set(WARDROBE_ITEMS.map((i) => i.category)))];
  const filteredItems = WARDROBE_ITEMS.filter((i) => filterCategory === "All" || i.category === filterCategory);

  const outfitItems = LAYER_ORDER.flatMap((cat) =>
    selectedItems
      .map((id) => WARDROBE_ITEMS.find((w) => w.id === id)!)
      .filter((i) => i?.category === cat)
  );

  const saveOutfit = async () => {
    if (selectedItems.length === 0) { toast.error("Add at least one item"); return; }
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    const newOutfit = { id: Date.now().toString(), name: outfitName, items: selectedItems, emoji: "🌟" };
    setSavedOutfits((p) => [newOutfit, ...p]);
    toast.success("Outfit saved!");
    setIsSaving(false);
  };

  const getAISuggestion = async () => {
    toast.loading("AI styling your outfit...", { id: "ai" });
    await new Promise((r) => setTimeout(r, 2000));
    setSelectedItems(["1", "9", "3", "6", "8"]);
    toast.success("AI outfit applied!", { id: "ai" });
  };

  return (
    <div className="min-h-screen bg-void flex flex-col lg:flex-row">
      {/* Left: Wardrobe Picker */}
      <div className="lg:w-72 xl:w-80 border-r border-border flex flex-col">
        <div className="p-5 border-b border-border">
          <h2 className="font-display text-lg font-bold text-text-primary mb-3">Your Wardrobe</h2>
          <div className="flex gap-1.5 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium transition-all",
                  filterCategory === cat
                    ? "bg-gold text-void"
                    : "border border-border text-text-muted hover:text-text-secondary"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => {
              const isSelected = selectedItems.includes(item.id);
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  whileHover={{ x: 3 }}
                  onClick={() => isSelected ? removeItem(item.id) : addItem(item.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border",
                    isSelected
                      ? "border-gold/40 bg-gold/8"
                      : "border-transparent hover:border-border hover:bg-white/3"
                  )}
                >
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: item.color + "22" }}>
                    {item.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{item.name}</p>
                    <p className="text-xs text-text-muted">{item.category}</p>
                  </div>
                  <div className={cn(
                    "w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all",
                    isSelected ? "border-gold bg-gold" : "border-border"
                  )}>
                    {isSelected && <div className="w-full h-full rounded-full bg-void scale-50" />}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Center: Outfit Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="border-b border-border px-6 py-4 flex items-center justify-between"
          style={{ background: "rgba(8,8,16,0.9)", backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-3">
            <input
              value={outfitName}
              onChange={(e) => setOutfitName(e.target.value)}
              className="bg-transparent font-display text-xl font-bold text-text-primary focus:outline-none border-b border-transparent focus:border-gold/50 transition-colors pb-0.5"
            />
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={getAISuggestion}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-violet/30 bg-violet/10 text-violet-light text-sm font-medium hover:border-violet/50 transition-all"
            >
              <Sparkles size={14} />
              AI Style
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={saveOutfit}
              disabled={isSaving}
              className="btn-gold text-sm flex items-center gap-2 px-4 py-2"
            >
              {isSaving ? <div className="w-3.5 h-3.5 border-2 border-void/30 border-t-void rounded-full animate-spin" /> : <Save size={14} />}
              Save Outfit
            </motion.button>
          </div>
        </div>

        {/* Outfit Display */}
        <div className="flex-1 p-6">
          {selectedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 rounded-3xl bg-gradient-card border border-border flex items-center justify-center mb-5">
                <Layers size={32} className="text-text-muted" />
              </div>
              <h3 className="font-display text-2xl font-bold text-text-primary mb-2">Start Building</h3>
              <p className="text-text-secondary text-sm max-w-sm">
                Select items from your wardrobe to build an outfit. Items are automatically layered in the right order.
              </p>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={getAISuggestion}
                className="mt-6 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet/10 border border-violet/20 text-violet-light text-sm font-medium hover:border-violet/40 transition-all"
              >
                <Sparkles size={14} />
                Let AI Build It
              </motion.button>
            </div>
          ) : (
            <div className="max-w-lg mx-auto">
              {/* Layered outfit visualization */}
              <div className="rounded-3xl border border-border bg-card p-6 mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Layers size={14} className="text-gold" />
                  <span className="text-xs font-medium text-text-secondary">Outfit Layers (bottom → top)</span>
                </div>

                <Reorder.Group values={outfitItems} onReorder={() => {}} className="space-y-2">
                  {outfitItems.map((item, i) => (
                    <Reorder.Item key={item.id} value={item}>
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-elevated border border-border group"
                      >
                        <GripVertical size={14} className="text-text-muted cursor-grab active:cursor-grabbing" />
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                          style={{ background: item.color + "22" }}>
                          {item.emoji}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-text-primary">{item.name}</p>
                          <p className="text-xs text-text-muted">{item.category}</p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-all"
                        >
                          <X size={12} />
                        </button>
                      </motion.div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              </div>

              {/* Outfit Preview Card */}
              <div className="rounded-3xl border border-border bg-gradient-card p-8 text-center">
                <div className="flex justify-center gap-2 flex-wrap mb-4">
                  {outfitItems.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ scale: 0, rotate: -10 }}
                      animate={{ scale: 1, rotate: 0 }}
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl border border-border"
                      style={{ background: item.color + "22" }}
                    >
                      {item.emoji}
                    </motion.div>
                  ))}
                </div>
                <h3 className="font-display text-xl font-bold text-text-primary mb-1">{outfitName}</h3>
                <p className="text-text-muted text-sm">{outfitItems.length} pieces</p>
                <div className="flex justify-center gap-3 mt-4">
                  <motion.button whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-gold transition-colors px-3 py-2 rounded-lg border border-border hover:border-gold/30">
                    <Share2 size={12} /> Share
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 text-xs btn-gold px-3 py-2 text-xs">
                    <Sparkles size={12} /> Try On
                  </motion.button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Saved Outfits */}
      <div className="lg:w-64 xl:w-72 border-l border-border flex flex-col">
        <div className="p-5 border-b border-border">
          <h2 className="font-display text-base font-bold text-text-primary">Saved Outfits</h2>
          <p className="text-xs text-text-muted mt-0.5">{savedOutfits.length} looks</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {savedOutfits.map((outfit) => (
            <motion.div
              key={outfit.id}
              whileHover={{ x: 2 }}
              onClick={() => setSelectedItems(outfit.items)}
              className="p-3 rounded-xl border border-border hover:border-border-strong cursor-pointer transition-all group"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{outfit.emoji}</span>
                <p className="text-sm font-medium text-text-primary">{outfit.name}</p>
              </div>
              <div className="flex gap-1">
                {outfit.items.map((id) => {
                  const item = WARDROBE_ITEMS.find((w) => w.id === id);
                  return item ? (
                    <span key={id} className="text-lg">{item.emoji}</span>
                  ) : null;
                })}
              </div>
              <p className="text-[10px] text-text-muted mt-1.5">{outfit.items.length} pieces</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

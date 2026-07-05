"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { Sparkles, Save, Trash2, Layers, GripVertical, X, Camera, Plus, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import toast from "react-hot-toast";

const LAYER_ORDER = ["Accessories", "Tops", "Outerwear", "Bottoms", "Footwear", "Dresses"];
const CATEGORIES = ["All", "Tops", "Bottoms", "Outerwear", "Footwear", "Accessories", "Dresses"];

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  color: string;
  brand: string;
  image_url: string | null;
};

type SavedOutfit = {
  id: string;
  title: string;
  item_ids: string[];
  created_at: string;
};

export default function OutfitBuilderPage() {
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);

  const [outfitName, setOutfitName] = useState("My Outfit");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterCategory, setFilterCategory] = useState("All");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const [wardrobeRes, outfitsRes] = await Promise.all([
        supabase.from("wardrobe_items").select("id, name, category, emoji, color, brand, image_url")
          .eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("saved_looks").select("id, title, item_ids, created_at")
          .eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
      ]);

      setWardrobeItems((wardrobeRes.data as WardrobeItem[]) ?? []);
      setSavedOutfits((outfitsRes.data as SavedOutfit[]) ?? []);
      setLoading(false);
    };
    init();
  }, []);

  // Insert at the layer-correct position, but preserve any manual ordering
  const addItem = (id: string) => {
    setSelectedIds(p => {
      if (p.includes(id)) return p;
      const rank = (itemId: string) =>
        LAYER_ORDER.indexOf(wardrobeItems.find(w => w.id === itemId)?.category ?? "");
      const insertAt = p.findIndex(existing => rank(existing) > rank(id));
      const next = [...p];
      next.splice(insertAt === -1 ? p.length : insertAt, 0, id);
      return next;
    });
  };
  const removeItem = (id: string) => setSelectedIds(p => p.filter(i => i !== id));

  const filteredItems = wardrobeItems.filter(i =>
    filterCategory === "All" || i.category === filterCategory
  );

  // selectedIds is the single source of layer order — drags persist
  const outfitItems = selectedIds
    .map(id => wardrobeItems.find(w => w.id === id))
    .filter(Boolean) as WardrobeItem[];

  const getAISuggestion = () => {
    if (wardrobeItems.length === 0) {
      toast.error("Add items to your wardrobe first");
      return;
    }
    const pick = (arr: WardrobeItem[]) => arr[Math.floor(Math.random() * arr.length)];
    const tops = wardrobeItems.filter(i => i.category === "Tops");
    const outerwear = wardrobeItems.filter(i => i.category === "Outerwear");
    const bottoms = wardrobeItems.filter(i => i.category === "Bottoms" || i.category === "Dresses");
    const footwear = wardrobeItems.filter(i => i.category === "Footwear");
    const accessories = wardrobeItems.filter(i => i.category === "Accessories");

    const picked: string[] = [];
    if (tops.length) picked.push(pick(tops).id);
    if (outerwear.length && Math.random() > 0.5) picked.push(pick(outerwear).id);
    if (bottoms.length) picked.push(pick(bottoms).id);
    if (footwear.length) picked.push(pick(footwear).id);
    if (accessories.length && Math.random() > 0.4) picked.push(pick(accessories).id);

    setSelectedIds(picked);
    toast.success("AI outfit ready — swap any piece you like");
  };

  const saveOutfit = async () => {
    if (selectedIds.length === 0) { toast.error("Pick at least one item"); return; }
    setIsSaving(true);
    const supabase = createClient();

    const tags = Array.from(new Set(outfitItems.map(i => i.category)));
    const { data, error } = await supabase.from("saved_looks").insert({
      user_id: userId,
      title: outfitName.trim() || "My Outfit",
      item_ids: selectedIds,
      tags,
      is_public: false,
      likes: 0,
    } as never).select("id, title, item_ids, created_at").single();

    setIsSaving(false);
    if (error) {
      toast.error("Failed to save");
    } else {
      setSavedOutfits(p => [data as SavedOutfit, ...p]);
      toast.success("Outfit saved to My Looks!");
    }
  };

  const loadOutfit = (outfit: SavedOutfit) => {
    setSelectedIds(outfit.item_ids.filter(id => wardrobeItems.some(w => w.id === id)));
    setOutfitName(outfit.title);
    toast.success(`Loaded "${outfit.title}"`);
  };

  const deleteOutfit = async (id: string) => {
    const supabase = createClient();
    await supabase.from("saved_looks").delete().eq("id", id);
    setSavedOutfits(p => p.filter(o => o.id !== id));
    toast.success("Removed");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#8B5CF6]/30 border-t-[#8B5CF6] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-void flex flex-col lg:flex-row">

      {/* ── Left: Wardrobe Picker ── */}
      <div className="lg:w-72 xl:w-80 border-r border-border flex flex-col max-h-screen lg:sticky lg:top-0">
        <div className="p-5 border-b border-border flex-shrink-0">
          <h2 className="font-display text-base font-bold text-text-primary mb-3">Your Wardrobe</h2>
          <div className="flex gap-1.5 flex-wrap">
            {CATEGORIES.filter(cat =>
              cat === "All" || wardrobeItems.some(i => i.category === cat)
            ).map(cat => (
              <button key={cat} onClick={() => setFilterCategory(cat)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[11px] font-medium transition-all",
                  filterCategory === cat
                    ? "bg-[#8B5CF6] text-white"
                    : "border border-border text-text-muted hover:text-text-secondary hover:border-[rgba(139,92,246,0.3)]"
                )}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {wardrobeItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-text-muted text-sm mb-3">Your wardrobe is empty</p>
              <Link href="/wardrobe">
                <button className="btn-gold gap-1.5 text-xs px-3 py-2">
                  <Plus size={12} /> Add Items
                </button>
              </Link>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-text-muted text-xs">No {filterCategory} items</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredItems.map(item => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <motion.div key={item.id} layout
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
                    whileHover={{ x: 2 }}
                    onClick={() => isSelected ? removeItem(item.id) : addItem(item.id)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border",
                      isSelected
                        ? "border-[#8B5CF6]/40 bg-[#8B5CF6]/8"
                        : "border-transparent hover:border-border hover:bg-white/[0.03]"
                    )}
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 overflow-hidden"
                      style={{ background: item.color + "22" }}>
                      {item.image_url
                        ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        : item.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{item.name}</p>
                      <p className="text-[10px] text-text-muted">{item.brand || item.category}</p>
                    </div>
                    <div className={cn(
                      "w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all",
                      isSelected ? "border-[#8B5CF6] bg-[#8B5CF6]" : "border-border"
                    )}>
                      {isSelected && <div className="w-full h-full rounded-full bg-void scale-50" />}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* ── Centre: Builder Canvas ── */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">
        {/* Toolbar */}
        <div className="border-b border-border px-5 py-3.5 flex items-center justify-between flex-shrink-0"
          style={{ background: "var(--bg-header)", backdropFilter: "blur(20px)" }}>
          <input
            value={outfitName}
            onChange={e => setOutfitName(e.target.value)}
            className="bg-transparent font-display text-lg font-bold text-text-primary focus:outline-none border-b border-transparent focus:border-[#8B5CF6]/40 transition-colors pb-0.5 max-w-[180px]"
          />
          <div className="flex items-center gap-2">
            <button onClick={getAISuggestion}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/8 text-[#A78BFA] text-xs font-medium hover:border-[#8B5CF6]/40 transition-all">
              <Sparkles size={12} /> AI Pick
            </button>
            <button onClick={saveOutfit} disabled={isSaving || selectedIds.length === 0}
              className="btn-gold text-xs flex items-center gap-1.5 px-3 py-2">
              {isSaving
                ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <Save size={12} />}
              Save
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 p-5 overflow-y-auto">
          {selectedIds.length === 0 ? (
            <div className="h-full min-h-64 flex flex-col items-center justify-center text-center py-20">
              <div className="w-20 h-20 rounded-2xl border border-border flex items-center justify-center mb-5"
                style={{ background: "rgba(139,92,246,0.06)" }}>
                <Layers size={28} className="text-text-muted" />
              </div>
              <p className="font-editorial text-2xl font-medium text-text-primary mb-2"
                style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
                Start building.
              </p>
              <p className="text-text-secondary text-sm max-w-xs mb-7 leading-relaxed">
                Pick items from your wardrobe on the left, or let AI choose a balanced outfit.
              </p>
              <button onClick={getAISuggestion}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 text-[#A78BFA] text-sm font-medium hover:border-[#8B5CF6]/35 transition-all">
                <Sparkles size={14} /> Let AI Build It
              </button>
            </div>
          ) : (
            <div className="max-w-lg mx-auto space-y-4">
              {/* Layered list */}
              <div className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Layers size={13} className="text-[#8B5CF6]" />
                    <span className="text-xs font-medium text-text-secondary">Outfit Layers</span>
                  </div>
                  <button onClick={() => setSelectedIds([])}
                    className="text-[10px] text-text-muted hover:text-red-400 transition-colors flex items-center gap-1">
                    <Trash2 size={10} /> Clear
                  </button>
                </div>

                <Reorder.Group
                  values={outfitItems}
                  onReorder={(items: WardrobeItem[]) => setSelectedIds(items.map(i => i.id))}
                  className="space-y-2"
                >
                  {outfitItems.map((item, i) => (
                    <Reorder.Item key={item.id} value={item}>
                      <motion.div
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-elevated border border-border group"
                      >
                        <GripVertical size={13} className="text-text-muted cursor-grab" />
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 overflow-hidden"
                          style={{ background: item.color + "22" }}>
                          {item.image_url
                            ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                            : item.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text-primary truncate">{item.name}</p>
                          <p className="text-[10px] text-text-muted">{item.category}</p>
                        </div>
                        <button onClick={() => removeItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-all">
                          <X size={11} />
                        </button>
                      </motion.div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              </div>

              {/* Preview card */}
              <div className="card p-6 text-center"
                style={{ background: "linear-gradient(145deg, rgba(139,92,246,0.06) 0%, rgba(201,169,110,0.03) 100%)" }}>
                <div className="flex justify-center gap-2 flex-wrap mb-4">
                  {outfitItems.map(item => (
                    <motion.div key={item.id}
                      initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: 0 }}
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl border border-border overflow-hidden"
                      style={{ background: item.color + "22" }}>
                      {item.image_url
                        ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        : item.emoji}
                    </motion.div>
                  ))}
                </div>
                <p className="font-display font-bold text-text-primary mb-0.5">{outfitName}</p>
                <p className="text-text-muted text-xs mb-5">{outfitItems.length} piece{outfitItems.length !== 1 ? "s" : ""}</p>

                <div className="flex justify-center gap-2">
                  <button onClick={getAISuggestion}
                    className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-[#8B5CF6]/20 text-[#A78BFA] hover:border-[#8B5CF6]/35 transition-all">
                    <RefreshCw size={11} /> Reshuffle
                  </button>
                  <Link href="/try-on">
                    <button className="btn-gold flex items-center gap-1.5 text-xs px-4 py-2">
                      <Camera size={11} /> Try On
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: Saved Outfits ── */}
      <div className="lg:w-60 xl:w-68 border-l border-border flex flex-col max-h-screen lg:sticky lg:top-0">
        <div className="p-4 border-b border-border flex-shrink-0">
          <h2 className="font-display text-sm font-bold text-text-primary">Saved Outfits</h2>
          <p className="text-[10px] text-text-muted mt-0.5">{savedOutfits.length} looks</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {savedOutfits.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-text-muted text-xs">No saved outfits yet</p>
            </div>
          ) : (
            savedOutfits.map(outfit => {
              const items = outfit.item_ids
                .map(id => wardrobeItems.find(w => w.id === id))
                .filter(Boolean) as WardrobeItem[];
              return (
                <motion.div key={outfit.id} whileHover={{ x: 2 }}
                  className="p-3 rounded-xl border border-border hover:border-[rgba(139,92,246,0.25)] cursor-pointer transition-all group"
                  onClick={() => loadOutfit(outfit)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-xs font-semibold text-text-primary leading-tight flex-1 mr-2">{outfit.title}</p>
                    <button
                      onClick={e => { e.stopPropagation(); deleteOutfit(outfit.id); }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-red-400 transition-all flex-shrink-0"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    {items.slice(0, 4).map(item => (
                      <div key={item.id} className="w-7 h-7 rounded-md flex items-center justify-center text-base overflow-hidden"
                        style={{ background: item.color + "22" }}>
                        {item.image_url
                          ? <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                          : item.emoji}
                      </div>
                    ))}
                    {items.length > 4 && (
                      <div className="w-7 h-7 rounded-md bg-card border border-border flex items-center justify-center text-[9px] text-text-muted">
                        +{items.length - 4}
                      </div>
                    )}
                  </div>
                  <p className="text-[9px] text-text-muted mt-1.5">{items.length} pieces</p>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

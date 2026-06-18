"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Grid2X2, LayoutList, Heart, Trash2, Upload, Layers, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import { createClient } from "@/lib/supabase/client";
import toast from "react-hot-toast";

const CATEGORIES = ["All", "Tops", "Bottoms", "Outerwear", "Footwear", "Accessories", "Dresses"];

type Item = {
  id: string;
  name: string;
  category: string;
  color: string;
  emoji: string;
  brand: string;
  is_favorite: boolean;
  tags: string[];
  image_url: string | null;
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
const fadeUp = {
  hidden: { opacity: 0, y: 12, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3 } },
};

export default function WardrobePage() {
  const [items, setItems] = useState<Item[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showUpload, setShowUpload] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [editForm, setEditForm] = useState({ name: "", category: "", brand: "", tagsStr: "" });
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pendingForm, setPendingForm] = useState({ name: "", category: "Tops", color: "#8B5CF6", brand: "", tagsStr: "" });
  const [isUploading, setIsUploading] = useState(false);

  const loadItems = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);
    const { data } = await supabase.from("wardrobe_items").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setItems((data as Item[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { loadItems(); }, []);

  const onDrop = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const autoName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
    setPendingFile(file);
    setPreviewUrl(url);
    setPendingForm({ name: autoName, category: "Tops", color: "#8B5CF6", brand: "", tagsStr: "" });
  };

  const confirmUpload = async () => {
    if (!pendingFile || !userId) return;
    setIsUploading(true);
    const supabase = createClient();
    const ext = pendingFile.name.split(".").pop();
    const path = `wardrobe/${userId}/${Date.now()}.${ext}`;

    let image_url: string | null = null;
    const { error: uploadErr } = await supabase.storage.from("wardrobe").upload(path, pendingFile);
    if (!uploadErr) {
      image_url = supabase.storage.from("wardrobe").getPublicUrl(path).data.publicUrl;
    }

    const tags = pendingForm.tagsStr.split(",").map(t => t.trim()).filter(Boolean);
    const newItem = {
      user_id: userId,
      name: pendingForm.name || pendingFile.name.replace(/\.[^.]+$/, ""),
      category: pendingForm.category,
      color: pendingForm.color,
      emoji: "👕",
      brand: pendingForm.brand,
      is_favorite: false,
      tags,
      image_url,
    };

    const { data, error } = await supabase.from("wardrobe_items").insert(newItem as never).select().single();
    setIsUploading(false);
    if (error) {
      toast.error("Failed to add item");
    } else {
      setItems(prev => [data as Item, ...prev]);
      toast.success("Added to wardrobe!");
    }
    setPendingFile(null);
    setPreviewUrl(null);
    setShowUpload(false);
  };

  const cancelPending = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(null);
    setPreviewUrl(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "image/*": [] }, multiple: false });

  const toggleFavorite = async (id: string, current: boolean) => {
    const supabase = createClient();
    await supabase.from("wardrobe_items").update({ is_favorite: !current } as never).eq("id", id);
    setItems(prev => prev.map(i => i.id === id ? { ...i, is_favorite: !current } : i));
  };

  const deleteSelected = async () => {
    const supabase = createClient();
    await supabase.from("wardrobe_items").delete().in("id", selectedIds);
    setItems(prev => prev.filter(i => !selectedIds.includes(i.id)));
    setSelectedIds([]);
    toast.success(`${selectedIds.length} item${selectedIds.length > 1 ? "s" : ""} removed`);
  };

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const openEdit = (item: Item) => {
    setEditingItem(item);
    setEditForm({ name: item.name, category: item.category, brand: item.brand, tagsStr: item.tags.join(", ") });
  };

  const saveEdit = async () => {
    if (!editingItem) return;
    const supabase = createClient();
    const tags = editForm.tagsStr.split(",").map(t => t.trim()).filter(Boolean);
    const updates = { name: editForm.name, category: editForm.category, brand: editForm.brand, tags };
    const { error } = await supabase.from("wardrobe_items").update(updates as never).eq("id", editingItem.id);
    if (error) { toast.error("Failed to save"); return; }
    setItems(prev => prev.map(i => i.id === editingItem.id ? { ...i, ...updates } : i));
    setEditingItem(null);
    toast.success("Item updated");
  };

  const filtered = items.filter(item => {
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.brand.toLowerCase().includes(search.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border px-5 py-4"
        style={{ background: "rgba(7,6,15,0.92)", backdropFilter: "blur(24px)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display text-xl font-bold text-text-primary tracking-tight">Wardrobe</h1>
            <p className="text-[11px] text-text-muted">{items.length} item{items.length !== 1 ? "s" : ""}</p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2">
                <span className="text-[11px] text-text-secondary">{selectedIds.length} selected</span>
                <button onClick={deleteSelected}
                  className="p-2 rounded-lg border border-red-500/25 text-red-400 hover:bg-red-500/10 transition-all">
                  <Trash2 size={13} />
                </button>
              </motion.div>
            )}
            <button
              onClick={() => setViewMode(v => v === "grid" ? "list" : "grid")}
              className="p-2 rounded-lg border border-border text-text-muted hover:text-text-secondary transition-all"
            >
              {viewMode === "grid" ? <LayoutList size={14} /> : <Grid2X2 size={14} />}
            </button>
            <button onClick={() => setShowUpload(true)} className="btn-gold gap-1.5 text-xs px-3 py-2">
              <Plus size={13} /> Add
            </button>
          </div>
        </div>

        <div className="relative mb-3">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name, brand, or tag..."
            className="input pl-9 h-9 text-sm" />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={cn(
                "flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-medium transition-all",
                activeCategory === cat
                  ? "bg-[#8B5CF6] text-white"
                  : "text-text-secondary border border-border hover:border-[rgba(139,92,246,0.3)] hover:text-text-primary"
              )}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-void/80 backdrop-blur-sm p-4"
            onClick={() => { if (!pendingFile) setShowUpload(false); }}>
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm glass-strong rounded-2xl overflow-hidden"
            >
              <AnimatePresence mode="wait">
                {!pendingFile ? (
                  /* ── Step 1: Drop zone ── */
                  <motion.div key="drop" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="font-bold text-text-primary">Add Clothing</h2>
                        <p className="text-text-secondary text-xs mt-0.5">Upload a photo of your item</p>
                      </div>
                      <button onClick={() => setShowUpload(false)} className="p-1.5 rounded-lg hover:bg-white/5 text-text-muted">
                        <X size={15} />
                      </button>
                    </div>
                    <div {...getRootProps()}
                      className={cn(
                        "border border-dashed rounded-xl p-10 text-center cursor-pointer transition-all",
                        isDragActive ? "border-[#8B5CF6] bg-[#8B5CF6]/5" : "border-border hover:border-[rgba(139,92,246,0.35)]"
                      )}>
                      <input {...getInputProps()} />
                      <Upload size={28} className="mx-auto text-text-muted mb-3" />
                      <p className="text-text-secondary text-sm">{isDragActive ? "Drop to upload" : "Tap to browse photos"}</p>
                      <p className="text-text-muted text-xs mt-1">PNG, JPG, WEBP supported</p>
                    </div>
                  </motion.div>
                ) : (
                  /* ── Step 2: Edit before saving ── */
                  <motion.div key="edit" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="font-bold text-text-primary">Edit Details</h2>
                        <p className="text-text-secondary text-xs mt-0.5">Review before adding to wardrobe</p>
                      </div>
                      <button onClick={cancelPending} className="p-1.5 rounded-lg hover:bg-white/5 text-text-muted">
                        <X size={15} />
                      </button>
                    </div>

                    {/* Image preview */}
                    {previewUrl && (
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-4 border border-border"
                        style={{ background: pendingForm.color + "22" }}>
                        <img src={previewUrl} alt="preview" className="w-full h-full object-contain" />
                      </div>
                    )}

                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-text-muted mb-1 block">Item Name</label>
                        <input value={pendingForm.name}
                          onChange={e => setPendingForm(f => ({ ...f, name: e.target.value }))}
                          className="input text-sm" placeholder="e.g. White Linen Shirt" />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-text-muted mb-1 block">Category</label>
                          <select value={pendingForm.category}
                            onChange={e => setPendingForm(f => ({ ...f, category: e.target.value }))}
                            className="input text-sm">
                            {CATEGORIES.filter(c => c !== "All").map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-text-muted mb-1 block">Colour</label>
                          <div className="flex items-center gap-2 h-[42px] px-3 rounded-xl border border-border bg-white/[0.05]">
                            <input type="color" value={pendingForm.color}
                              onChange={e => setPendingForm(f => ({ ...f, color: e.target.value }))}
                              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0" />
                            <span className="text-xs text-text-muted font-mono">{pendingForm.color}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs text-text-muted mb-1 block">Brand <span className="text-text-muted/50">(optional)</span></label>
                        <input value={pendingForm.brand}
                          onChange={e => setPendingForm(f => ({ ...f, brand: e.target.value }))}
                          className="input text-sm" placeholder="e.g. Zara, Nike" />
                      </div>

                      <div>
                        <label className="text-xs text-text-muted mb-1 block">Tags <span className="text-text-muted/50">(optional)</span></label>
                        <input value={pendingForm.tagsStr}
                          onChange={e => setPendingForm(f => ({ ...f, tagsStr: e.target.value }))}
                          className="input text-sm" placeholder="casual, summer, comfy" />
                        <p className="text-[10px] text-text-muted mt-1">Separate with commas</p>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-5">
                      <button onClick={cancelPending} className="px-4 py-3 rounded-xl border border-border text-sm text-text-secondary hover:text-text-primary transition-all">
                        Back
                      </button>
                      <button onClick={confirmUpload} disabled={isUploading || !pendingForm.name.trim()}
                        className="flex-1 btn-gold justify-center gap-2"
                        style={{ opacity: isUploading || !pendingForm.name.trim() ? 0.5 : 1 }}>
                        {isUploading
                          ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          : <><Upload size={14} /> Add to Wardrobe</>
                        }
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingItem && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-void/80 backdrop-blur-sm p-4"
            onClick={() => setEditingItem(null)}>
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm glass-strong rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-text-primary">Edit Item</h2>
                <button onClick={() => setEditingItem(null)} className="p-1.5 rounded-lg hover:bg-white/5 text-text-muted transition-colors">
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-text-muted mb-1.5 block">Name</label>
                  <input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                    className="input" placeholder="Item name" />
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1.5 block">Category</label>
                  <select value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}
                    className="input">
                    {CATEGORIES.filter(c => c !== "All").map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1.5 block">Brand</label>
                  <input value={editForm.brand} onChange={e => setEditForm(f => ({ ...f, brand: e.target.value }))}
                    className="input" placeholder="e.g. Nike, Zara" />
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1.5 block">Tags</label>
                  <input value={editForm.tagsStr} onChange={e => setEditForm(f => ({ ...f, tagsStr: e.target.value }))}
                    className="input" placeholder="casual, summer, cosy" />
                  <p className="text-[10px] text-text-muted mt-1">Separate with commas</p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setEditingItem(null)} className="flex-1 btn-ghost">Cancel</button>
                <button onClick={saveEdit} className="flex-1 btn-gold">Save Changes</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="p-5">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-card animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl border border-border flex items-center justify-center mb-5"
              style={{ background: "rgba(139,92,246,0.06)" }}>
              <Layers size={22} className="text-text-muted" />
            </div>
            <p className="font-editorial text-2xl font-medium text-text-primary mb-2"
              style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
              {items.length === 0 ? "Your wardrobe is empty." : "Nothing found."}
            </p>
            <p className="text-text-secondary text-sm mb-7 max-w-xs leading-relaxed">
              {items.length === 0
                ? "Start building your digital closet by adding your first clothing item."
                : "Try a different search or category."}
            </p>
            {items.length === 0 && (
              <button onClick={() => setShowUpload(true)} className="btn-gold gap-2">
                <Plus size={14} /> Add First Item
              </button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          <motion.div variants={stagger} initial="hidden" animate="show"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {filtered.map(item => (
              <motion.div key={item.id} variants={fadeUp}>
                <WardrobeCard
                  item={item}
                  isSelected={selectedIds.includes(item.id)}
                  onToggleFavorite={() => toggleFavorite(item.id, item.is_favorite)}
                  onToggleSelect={() => toggleSelect(item.id)}
                  onEdit={() => openEdit(item)}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-2">
            {filtered.map(item => (
              <motion.div key={item.id} variants={fadeUp}
                className="flex items-center gap-4 p-4 card-hover rounded-xl cursor-pointer">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: item.color + "22" }}>
                  {item.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-text-primary text-sm">{item.name}</p>
                  <p className="text-text-muted text-[11px]">{item.brand ? `${item.brand} · ` : ""}{item.category}</p>
                  <div className="flex gap-1 mt-1">
                    {item.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-text-muted">{tag}</span>
                    ))}
                  </div>
                </div>
                <button onClick={() => toggleFavorite(item.id, item.is_favorite)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                  <Heart size={14} className={cn(item.is_favorite ? "text-red-400 fill-red-400" : "text-text-muted")} />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function WardrobeCard({ item, isSelected, onToggleFavorite, onToggleSelect, onEdit }: {
  item: Item; isSelected: boolean; onToggleFavorite: () => void; onToggleSelect: () => void; onEdit: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      onClick={onToggleSelect}
      className={cn(
        "group relative rounded-xl overflow-hidden cursor-pointer transition-all border",
        isSelected ? "border-[#8B5CF6]/50 ring-2 ring-[#8B5CF6]/15" : "border-border hover:border-[rgba(139,92,246,0.25)]"
      )}
    >
      <div className="w-full aspect-square flex items-center justify-center text-4xl relative"
        style={{ background: `linear-gradient(135deg, ${item.color}30 0%, ${item.color}10 100%)` }}>
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover absolute inset-0" />
        ) : (
          <span className="relative z-10">{item.emoji}</span>
        )}
        {isSelected && (
          <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-[#8B5CF6] flex items-center justify-center z-20">
            <div className="w-2 h-2 rounded-full bg-white" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
          <button
            onClick={e => { e.stopPropagation(); onEdit(); }}
            className="p-1.5 rounded-full bg-void/70 backdrop-blur-sm"
          >
            <Pencil size={10} className="text-white/70" />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onToggleFavorite(); }}
            className="p-1.5 rounded-full bg-void/70 backdrop-blur-sm"
          >
            <Heart size={10} className={cn(item.is_favorite ? "text-red-400 fill-red-400" : "text-white/70")} />
          </button>
        </div>
      </div>
      <div className="p-2.5">
        <p className="text-[11px] font-semibold text-text-primary truncate">{item.name}</p>
        <p className="text-[9px] text-text-muted">{item.brand || item.category}</p>
      </div>
    </motion.div>
  );
}

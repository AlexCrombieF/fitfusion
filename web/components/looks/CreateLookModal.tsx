"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Check, Globe, Lock, Tag, AlertCircle } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const STYLE_TAGS = ["Casual", "Streetwear", "Formal", "Minimal", "Luxury", "Vintage", "Athleisure", "Bohemian", "Editorial", "Y2K"];

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  color: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  wardrobeItems: WardrobeItem[];
  userId: string;
  onCreated: () => void;
};

export function CreateLookModal({ open, onClose, wardrobeItems, userId, onCreated }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isPublic, setIsPublic] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onDrop = useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { "image/*": [] }, multiple: false,
  });

  const toggleTag = (t: string) =>
    setSelectedTags(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);

  const toggleItem = (id: string) =>
    setSelectedItems(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const canGoNext = () => {
    if (step === 1) return title.trim().length >= 2;
    if (step === 2) return selectedItems.length >= 1;
    return true;
  };

  const reset = () => {
    setStep(1); setTitle(""); setSelectedTags([]); setSelectedItems([]);
    setIsPublic(true); setImageFile(null); setImagePreview(null); setSubmitting(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const submit = async () => {
    if (selectedItems.length === 0) {
      toast.error("Tag at least one wardrobe item");
      return;
    }
    setSubmitting(true);
    const supabase = createClient();

    let image_url: string | null = null;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const path = `looks/${userId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("looks").upload(path, imageFile);
      if (!uploadError) {
        const { data } = supabase.storage.from("looks").getPublicUrl(path);
        image_url = data.publicUrl;
      }
    }

    const { data: profile } = await supabase.from("profiles").select("name, avatar_url").eq("id", userId).single();

    const { error } = await supabase.from("saved_looks").insert({
      user_id: userId,
      title: title.trim(),
      image_url,
      tags: selectedTags,
      item_ids: selectedItems,
      is_public: isPublic,
      likes: 0,
      user_name: (profile as any)?.name ?? null,
      user_avatar: (profile as any)?.avatar_url ?? null,
    } as never);

    setSubmitting(false);
    if (error) {
      toast.error("Failed to share look");
    } else {
      toast.success("Look shared!");
      handleClose();
      onCreated();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-void/80 backdrop-blur-sm p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md glass-strong rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div>
                <h2 className="font-display font-bold text-text-primary text-base">Share a Look</h2>
                <p className="text-[11px] text-text-muted">Step {step} of 3</p>
              </div>
              <button onClick={handleClose} className="p-2 rounded-lg hover:bg-white/5 transition-colors text-text-muted">
                <X size={16} />
              </button>
            </div>

            {/* Progress */}
            <div className="h-0.5 bg-border">
              <motion.div
                className="h-full bg-[#8B5CF6]"
                animate={{ width: `${(step / 3) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="p-5 space-y-5">
              {/* Step 1 — Details + Photo */}
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Look Title *</label>
                    <input
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="e.g. Sunday Morning Edit"
                      className="input text-sm"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Photo (optional)</label>
                    {imagePreview ? (
                      <div className="relative rounded-xl overflow-hidden aspect-[4/3]">
                        <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                        <button
                          onClick={() => { setImageFile(null); setImagePreview(null); }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-void/80 flex items-center justify-center"
                        >
                          <X size={12} className="text-text-secondary" />
                        </button>
                      </div>
                    ) : (
                      <div
                        {...getRootProps()}
                        className={cn(
                          "border border-dashed rounded-xl p-8 text-center cursor-pointer transition-all",
                          isDragActive ? "border-[#8B5CF6] bg-[#8B5CF6]/5" : "border-border hover:border-[rgba(139,92,246,0.30)]"
                        )}
                      >
                        <input {...getInputProps()} />
                        <Upload size={22} className="mx-auto text-text-muted mb-2" />
                        <p className="text-text-secondary text-xs">Drop photo or tap to browse</p>
                        <p className="text-text-muted text-[10px] mt-0.5">JPG · PNG · WebP</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-2">Style Tags</label>
                    <div className="flex flex-wrap gap-1.5">
                      {STYLE_TAGS.map(t => (
                        <button
                          key={t}
                          onClick={() => toggleTag(t)}
                          className={cn(
                            "px-3 py-1 rounded-full text-xs font-medium transition-all",
                            selectedTags.includes(t)
                              ? "bg-[#8B5CF6] text-white"
                              : "border border-border text-text-muted hover:border-[rgba(139,92,246,0.3)] hover:text-text-secondary"
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2 — Wardrobe Items (required) */}
              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-[#8B5CF6]/8 border border-[#8B5CF6]/15">
                    <Tag size={13} className="text-[#A78BFA] mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Tag at least one item from your wardrobe. This lets others know what makes up your look and enables Copy Look.
                    </p>
                  </div>

                  {wardrobeItems.length === 0 ? (
                    <div className="py-8 text-center">
                      <AlertCircle size={24} className="mx-auto text-text-muted mb-3" />
                      <p className="text-text-secondary text-sm font-medium mb-1">Your wardrobe is empty</p>
                      <p className="text-text-muted text-xs">Add some clothing items first, then you can create looks.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                      {wardrobeItems.map(item => {
                        const selected = selectedItems.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            onClick={() => toggleItem(item.id)}
                            className={cn(
                              "relative p-3 rounded-xl border text-left transition-all",
                              selected
                                ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/10"
                                : "border-border hover:border-[rgba(139,92,246,0.25)]"
                            )}
                          >
                            {selected && (
                              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#8B5CF6] flex items-center justify-center">
                                <Check size={9} className="text-white" />
                              </span>
                            )}
                            <div className="text-2xl mb-1.5">{item.emoji}</div>
                            <p className="text-[10px] font-medium text-text-primary leading-tight truncate">{item.name}</p>
                            <p className="text-[9px] text-text-muted">{item.category}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedItems.length > 0 && (
                    <p className="text-xs text-[#A78BFA] text-center">{selectedItems.length} item{selectedItems.length > 1 ? "s" : ""} selected</p>
                  )}
                </motion.div>
              )}

              {/* Step 3 — Visibility */}
              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                  <p className="text-xs text-text-secondary">Who can see this look?</p>
                  {[
                    { value: true, icon: Globe, label: "Public", desc: "Appears in the community feed. Others can Copy Look." },
                    { value: false, icon: Lock, label: "Private", desc: "Only visible to you. Saved to your profile." },
                  ].map(({ value, icon: Icon, label, desc }) => (
                    <button
                      key={label}
                      onClick={() => setIsPublic(value)}
                      className={cn(
                        "w-full flex items-start gap-3 p-4 rounded-xl border text-left transition-all",
                        isPublic === value
                          ? "border-[#8B5CF6]/40 bg-[#8B5CF6]/8"
                          : "border-border hover:border-[rgba(139,92,246,0.25)]"
                      )}
                    >
                      <Icon size={16} className={isPublic === value ? "text-[#A78BFA] mt-0.5" : "text-text-muted mt-0.5"} />
                      <div>
                        <p className={cn("text-sm font-medium", isPublic === value ? "text-text-primary" : "text-text-secondary")}>{label}</p>
                        <p className="text-xs text-text-muted mt-0.5">{desc}</p>
                      </div>
                      {isPublic === value && (
                        <Check size={14} className="text-[#8B5CF6] ml-auto mt-0.5 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 border-t border-border">
              {step > 1 && (
                <button onClick={() => setStep(s => (s - 1) as 1 | 2 | 3)} className="btn-ghost flex-1">
                  Back
                </button>
              )}
              {step < 3 ? (
                <button
                  onClick={() => setStep(s => (s + 1) as 1 | 2 | 3)}
                  disabled={!canGoNext()}
                  className="btn-gold flex-1"
                >
                  Continue
                </button>
              ) : (
                <button onClick={submit} disabled={submitting || selectedItems.length === 0} className="btn-gold flex-1">
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sharing...
                    </span>
                  ) : "Share Look"}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ClothingItem, Outfit, TryOnJob } from "./api";

// ── Wardrobe Store ────────────────────────────────────────
interface WardrobeState {
  items: ClothingItem[];
  selectedItems: string[];
  searchQuery: string;
  activeCategory: string;
  setItems: (items: ClothingItem[]) => void;
  addItem: (item: ClothingItem) => void;
  removeItem: (id: string) => void;
  toggleSelected: (id: string) => void;
  clearSelected: () => void;
  setSearch: (q: string) => void;
  setCategory: (cat: string) => void;
  toggleFavorite: (id: string) => void;
}

export const useWardrobeStore = create<WardrobeState>((set) => ({
  items: [],
  selectedItems: [],
  searchQuery: "",
  activeCategory: "All",
  setItems: (items) => set({ items }),
  addItem: (item) => set((s) => ({ items: [item, ...s.items] })),
  removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
  toggleSelected: (id) =>
    set((s) => ({
      selectedItems: s.selectedItems.includes(id)
        ? s.selectedItems.filter((i) => i !== id)
        : [...s.selectedItems, id],
    })),
  clearSelected: () => set({ selectedItems: [] }),
  setSearch: (searchQuery) => set({ searchQuery }),
  setCategory: (activeCategory) => set({ activeCategory }),
  toggleFavorite: (id) =>
    set((s) => ({
      items: s.items.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      ),
    })),
}));

// ── Try-On Store ──────────────────────────────────────────
interface TryOnState {
  userPhotoUrl: string | null;
  selectedClothingIds: string[];
  currentJobId: string | null;
  resultUrl: string | null;
  isProcessing: boolean;
  fitMode: "regular" | "slim" | "oversized";
  showComparison: boolean;
  setUserPhoto: (url: string | null) => void;
  toggleClothing: (id: string) => void;
  setJob: (jobId: string) => void;
  setResult: (url: string) => void;
  setProcessing: (v: boolean) => void;
  setFitMode: (mode: TryOnState["fitMode"]) => void;
  toggleComparison: () => void;
  reset: () => void;
}

export const useTryOnStore = create<TryOnState>((set) => ({
  userPhotoUrl: null,
  selectedClothingIds: [],
  currentJobId: null,
  resultUrl: null,
  isProcessing: false,
  fitMode: "regular",
  showComparison: false,
  setUserPhoto: (url) => set({ userPhotoUrl: url, resultUrl: null }),
  toggleClothing: (id) =>
    set((s) => ({
      selectedClothingIds: s.selectedClothingIds.includes(id)
        ? s.selectedClothingIds.filter((i) => i !== id)
        : [...s.selectedClothingIds, id],
    })),
  setJob: (currentJobId) => set({ currentJobId, isProcessing: true }),
  setResult: (resultUrl) => set({ resultUrl, isProcessing: false }),
  setProcessing: (isProcessing) => set({ isProcessing }),
  setFitMode: (fitMode) => set({ fitMode }),
  toggleComparison: () => set((s) => ({ showComparison: !s.showComparison })),
  reset: () =>
    set({
      userPhotoUrl: null,
      selectedClothingIds: [],
      currentJobId: null,
      resultUrl: null,
      isProcessing: false,
    }),
}));

// ── Outfit Store ──────────────────────────────────────────
interface OutfitState {
  outfits: Outfit[];
  activeOutfitId: string | null;
  setOutfits: (outfits: Outfit[]) => void;
  addOutfit: (outfit: Outfit) => void;
  setActive: (id: string) => void;
}

export const useOutfitStore = create<OutfitState>((set) => ({
  outfits: [],
  activeOutfitId: null,
  setOutfits: (outfits) => set({ outfits }),
  addOutfit: (outfit) => set((s) => ({ outfits: [outfit, ...s.outfits] })),
  setActive: (activeOutfitId) => set({ activeOutfitId }),
}));

// ── UI Store ──────────────────────────────────────────────
interface UIState {
  sidebarOpen: boolean;
  theme: "dark" | "light";
  toggleSidebar: () => void;
  setTheme: (theme: UIState["theme"]) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: "dark",
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("light", theme === "light");
        }
      },
    }),
    { name: "ff-ui" }
  )
);

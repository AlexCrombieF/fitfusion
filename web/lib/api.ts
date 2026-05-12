import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 120_000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("ff_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("ff_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  register: (data: { email: string; password: string; name: string }) =>
    api.post("/auth/register", data),
  me: () => api.get("/auth/me"),
  logout: () => api.post("/auth/logout"),
};

// ── Wardrobe ──────────────────────────────────────────────
export const wardrobeApi = {
  list: (params?: { category?: string; search?: string; tags?: string }) =>
    api.get("/wardrobe", { params }),
  get: (id: string) => api.get(`/wardrobe/${id}`),
  upload: (formData: FormData) =>
    api.post("/wardrobe/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: string, data: Partial<ClothingItem>) =>
    api.patch(`/wardrobe/${id}`, data),
  delete: (id: string) => api.delete(`/wardrobe/${id}`),
  addToFavorites: (id: string) => api.post(`/wardrobe/${id}/favorite`),
};

// ── Try-On ────────────────────────────────────────────────
export const tryOnApi = {
  submit: (formData: FormData) =>
    api.post("/try-on/submit", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  status: (jobId: string) => api.get(`/try-on/status/${jobId}`),
  history: () => api.get("/try-on/history"),
};

// ── Outfits ───────────────────────────────────────────────
export const outfitApi = {
  list: () => api.get("/outfits"),
  get: (id: string) => api.get(`/outfits/${id}`),
  create: (data: CreateOutfitPayload) => api.post("/outfits", data),
  update: (id: string, data: Partial<CreateOutfitPayload>) =>
    api.patch(`/outfits/${id}`, data),
  delete: (id: string) => api.delete(`/outfits/${id}`),
  save: (id: string) => api.post(`/outfits/${id}/save`),
};

// ── Recommendations ───────────────────────────────────────
export const recommendationsApi = {
  get: (params?: { style?: string; season?: string }) =>
    api.get("/recommendations", { params }),
  refresh: () => api.post("/recommendations/refresh"),
};

// ── Types ─────────────────────────────────────────────────
export interface ClothingItem {
  id: string;
  userId: string;
  name: string;
  category: string;
  subcategory?: string;
  imageUrl: string;
  segmentedUrl?: string;
  colors: string[];
  tags: string[];
  style?: string;
  brand?: string;
  size?: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface Outfit {
  id: string;
  userId: string;
  name: string;
  items: ClothingItem[];
  previewUrl?: string;
  tags: string[];
  isSaved: boolean;
  createdAt: string;
}

export interface TryOnJob {
  id: string;
  status: "queued" | "processing" | "completed" | "failed";
  resultUrl?: string;
  error?: string;
  createdAt: string;
}

export interface CreateOutfitPayload {
  name: string;
  itemIds: string[];
  tags?: string[];
}

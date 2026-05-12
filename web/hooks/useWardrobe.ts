"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { wardrobeApi, type ClothingItem } from "@/lib/api";
import { useWardrobeStore } from "@/lib/store";
import { useEffect } from "react";
import toast from "react-hot-toast";

const WARDROBE_KEY = ["wardrobe"];

export function useWardrobe(params?: { category?: string; search?: string }) {
  const { setItems, toggleFavorite } = useWardrobeStore();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [...WARDROBE_KEY, params],
    queryFn: async () => {
      const { data } = await wardrobeApi.list(params);
      return data;
    },
    staleTime: 30_000,
  });

  useEffect(() => {
    if (query.data?.items) setItems(query.data.items);
  }, [query.data, setItems]);

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      return wardrobeApi.upload(fd).then((r) => r.data);
    },
    onSuccess: (item: ClothingItem) => {
      queryClient.setQueryData<{ items: ClothingItem[] }>(WARDROBE_KEY, (old) =>
        old ? { ...old, items: [item, ...old.items] } : { items: [item] }
      );
      toast.success(`"${item.name}" added to wardrobe!`);
    },
    onError: () => toast.error("Upload failed. Please try again."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => wardrobeApi.delete(id).then((r) => r.data),
    onSuccess: (_, id) => {
      queryClient.setQueryData<{ items: ClothingItem[] }>(WARDROBE_KEY, (old) =>
        old ? { ...old, items: old.items.filter((i) => i.id !== id) } : old
      );
      toast.success("Item removed");
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: (id: string) => wardrobeApi.addToFavorites(id).then((r) => r.data),
    onSuccess: (item: ClothingItem) => {
      toggleFavorite(item.id);
      queryClient.invalidateQueries({ queryKey: WARDROBE_KEY });
    },
  });

  return {
    items: query.data?.items ?? [],
    categories: query.data?.categories ?? {},
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    upload: uploadMutation.mutate,
    isUploading: uploadMutation.isPending,
    remove: deleteMutation.mutate,
    toggleFavorite: favoriteMutation.mutate,
    refetch: query.refetch,
  };
}

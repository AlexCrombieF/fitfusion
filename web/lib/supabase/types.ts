export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string | null;
          avatar_url: string | null;
          body_type: string;
          is_admin: boolean;
          is_premium: boolean;
          style_preferences: string[];
          onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      wardrobe_items: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          category: string;
          brand: string;
          color: string;
          emoji: string;
          image_url: string | null;
          tags: string[];
          is_favorite: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["wardrobe_items"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["wardrobe_items"]["Insert"]>;
      };
      saved_looks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          image_url: string | null;
          item_ids: string[];
          tags: string[];
          is_public: boolean;
          likes: number;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["saved_looks"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["saved_looks"]["Insert"]>;
      };
      tryon_history: {
        Row: {
          id: string;
          user_id: string;
          photo_url: string | null;
          result_url: string | null;
          item_ids: string[];
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["tryon_history"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["tryon_history"]["Insert"]>;
      };
    };
  };
};

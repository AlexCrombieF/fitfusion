import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, TextInput, FlatList, Dimensions, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

const { width } = Dimensions.get("window");
const CARD_SIZE = (width - 48) / 3;

const COLORS = {
  void: "#080810", surface: "#0F0F1A", card: "#1E1E30",
  gold: "#D4AF37", textPrimary: "#F2F2F0", textSecondary: "#8888AA", textMuted: "#555568",
};

const CATEGORIES = ["All", "Tops", "Bottoms", "Outerwear", "Footwear", "Accessories"];

const INITIAL_ITEMS = [
  { id: "1", name: "White Oxford", category: "Tops", emoji: "👔", color: "#F5F5F0", brand: "COS", fav: true },
  { id: "2", name: "Black Crewneck", category: "Tops", emoji: "👕", color: "#111111", brand: "Acne", fav: false },
  { id: "3", name: "Denim Jacket", category: "Outerwear", emoji: "🧥", color: "#5C7FA6", brand: "Levi's", fav: true },
  { id: "4", name: "Beige Trousers", category: "Bottoms", emoji: "👖", color: "#D9C5A7", brand: "Arket", fav: false },
  { id: "5", name: "Off-white Hoodie", category: "Tops", emoji: "🧥", color: "#EDE8D5", brand: "Off-White", fav: true },
  { id: "6", name: "Air Force 1", category: "Footwear", emoji: "👟", color: "#FAFAFA", brand: "Nike", fav: true },
  { id: "7", name: "Gold Chain", category: "Accessories", emoji: "📿", color: "#D4AF37", brand: "Custom", fav: false },
  { id: "8", name: "Dark Jeans", category: "Bottoms", emoji: "👖", color: "#1A1A2E", brand: "A.P.C.", fav: false },
];

export default function WardrobeScreen() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = items.filter((i) => {
    const matchCat = activeCategory === "All" || i.category === activeCategory;
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addItem = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      const newItem = {
        id: Date.now().toString(), name: "New Item", category: "Tops",
        emoji: "👕", color: "#888888", brand: "", fav: false,
      };
      setItems((p) => [newItem, ...p]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const toggleFav = (id: string) => {
    Haptics.selectionAsync();
    setItems((p) => p.map((i) => i.id === id ? { ...i, fav: !i.fav } : i));
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Wardrobe</Text>
          <Text style={styles.subtitle}>{filtered.length} items</Text>
        </View>
        <TouchableOpacity onPress={addItem} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={{ fontSize: 14, marginRight: 6 }}>🔍</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name or brand..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
        />
      </View>

      {/* Category Tabs */}
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(c) => c}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 8 }}
        renderItem={({ item: cat }) => (
          <TouchableOpacity
            onPress={() => { setActiveCategory(cat); Haptics.selectionAsync(); }}
            style={[styles.catChip, activeCategory === cat && styles.catChipActive]}
          >
            <Text style={[styles.catChipText, activeCategory === cat && styles.catChipTextActive]}>{cat}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Grid */}
      <FlatList
        data={filtered}
        numColumns={3}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 100 }}
        columnWrapperStyle={{ gap: 8 }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 30).duration(300)}>
            <TouchableOpacity style={styles.itemCard} activeOpacity={0.85}>
              <View style={[styles.itemEmoji, { backgroundColor: item.color + "33" }]}>
                <Text style={{ fontSize: 32 }}>{item.emoji}</Text>
                <TouchableOpacity onPress={() => toggleFav(item.id)} style={styles.favBtn}>
                  <Text style={{ fontSize: 12 }}>{item.fav ? "❤️" : "🤍"}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.itemBrand}>{item.brand || item.category}</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>👗</Text>
            <Text style={styles.emptyText}>No items found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.void },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.textPrimary },
  subtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  addBtn: { backgroundColor: COLORS.gold, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99 },
  addBtnText: { fontSize: 12, fontWeight: "700", color: COLORS.void },
  searchBox: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, marginBottom: 4, backgroundColor: COLORS.surface, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.textPrimary },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  catChipActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  catChipText: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary },
  catChipTextActive: { color: COLORS.void },
  itemCard: { width: CARD_SIZE, borderRadius: 16, overflow: "hidden", backgroundColor: COLORS.card, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  itemEmoji: { width: "100%", aspectRatio: 1, alignItems: "center", justifyContent: "center", position: "relative" },
  favBtn: { position: "absolute", top: 6, right: 6 },
  itemInfo: { padding: 8 },
  itemName: { fontSize: 11, fontWeight: "600", color: COLORS.textPrimary },
  itemBrand: { fontSize: 9, color: COLORS.textMuted, marginTop: 1 },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary },
});

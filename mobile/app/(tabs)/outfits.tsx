import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

const { width } = Dimensions.get("window");

const COLORS = {
  void: "#080810", surface: "#0F0F1A", card: "#1E1E30",
  gold: "#D4AF37", violet: "#8B5CF6",
  textPrimary: "#F2F2F0", textSecondary: "#8888AA", textMuted: "#555568",
  border: "rgba(255,255,255,0.07)",
};

const TABS = ["Builder", "Saved", "AI Picks"];

const SAVED_OUTFITS = [
  { id: "o1", name: "Monday Edit", pieces: ["👔", "👖", "👟"], tags: ["Casual"], match: 98 },
  { id: "o2", name: "Weekend Casual", pieces: ["👕", "👖", "👟"], tags: ["Relaxed"], match: 94 },
  { id: "o3", name: "Night Out", pieces: ["🧥", "👖", "📿"], tags: ["Evening"], match: 91 },
  { id: "o4", name: "Office Ready", pieces: ["👔", "👖", "👞"], tags: ["Formal"], match: 89 },
];

const AI_RECS = [
  { id: "r1", title: "Coastal Sunday", match: 98, emojis: ["👔", "👖", "👟", "🎩"], tags: ["Breathable", "Holiday"] },
  { id: "r2", title: "Urban Night Edit", match: 94, emojis: ["🧥", "👖", "🥾", "📿"], tags: ["After Dark", "Bold"] },
  { id: "r3", title: "Tokyo Minimal", match: 91, emojis: ["👕", "👖", "👟", "🪣"], tags: ["Clean", "Futuristic"] },
];

export default function OutfitsScreen() {
  const [activeTab, setActiveTab] = useState(0);
  const [builderItems, setBuilderItems] = useState<string[]>([]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Outfits</Text>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabBar}>
        {TABS.map((tab, i) => (
          <TouchableOpacity
            key={tab}
            onPress={() => { setActiveTab(i); Haptics.selectionAsync(); }}
            style={[styles.tab, activeTab === i && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {/* Outfit Builder */}
        {activeTab === 0 && (
          <View style={{ gap: 16 }}>
            <View style={styles.builderCanvas}>
              {builderItems.length === 0 ? (
                <View style={styles.builderEmpty}>
                  <Text style={{ fontSize: 48 }}>🎨</Text>
                  <Text style={styles.builderEmptyTitle}>Start Building</Text>
                  <Text style={styles.builderEmptySub}>Tap items from your wardrobe to build an outfit</Text>
                </View>
              ) : (
                <View style={styles.builderPreview}>
                  <View style={styles.pieceRow}>
                    {builderItems.map((emoji, i) => (
                      <View key={i} style={styles.pieceItem}>
                        <Text style={{ fontSize: 32 }}>{emoji}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>

            {/* Quick Add from Wardrobe */}
            <Text style={styles.sectionTitle}>Add from Wardrobe</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {["👔", "👕", "🧥", "👖", "👟", "📿", "🧣", "🎩"].map((emoji, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => { Haptics.selectionAsync(); setBuilderItems((p) => [...p, emoji]); }}
                  style={styles.addPieceBtn}
                >
                  <Text style={{ fontSize: 28 }}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity>
              <LinearGradient colors={["#D4AF37", "#A88A1F"]} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>💾 Save Outfit</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.aiBtn}>
              <Text style={styles.aiBtnText}>✨ Let AI Build It</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Saved Looks */}
        {activeTab === 1 && (
          <View style={{ gap: 12 }}>
            {SAVED_OUTFITS.map((outfit, i) => (
              <Animated.View key={outfit.id} entering={FadeInDown.delay(i * 60).duration(300)}>
                <TouchableOpacity style={styles.savedCard} activeOpacity={0.85}>
                  <View style={styles.savedEmojis}>
                    {outfit.pieces.map((emoji, j) => (
                      <Text key={j} style={{ fontSize: 24 }}>{emoji}</Text>
                    ))}
                  </View>
                  <View style={styles.savedInfo}>
                    <Text style={styles.savedName}>{outfit.name}</Text>
                    <View style={{ flexDirection: "row", gap: 6, marginTop: 4 }}>
                      {outfit.tags.map((tag) => (
                        <Text key={tag} style={styles.savedTag}>{tag}</Text>
                      ))}
                    </View>
                  </View>
                  <View style={styles.matchBadge}>
                    <Text style={styles.matchText}>{outfit.match}%</Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        )}

        {/* AI Recommendations */}
        {activeTab === 2 && (
          <View style={{ gap: 16 }}>
            {AI_RECS.map((rec, i) => (
              <Animated.View key={rec.id} entering={FadeInDown.delay(i * 80).duration(350)}>
                <View style={styles.recCard}>
                  <LinearGradient
                    colors={["rgba(212,175,55,0.08)", "rgba(139,92,246,0.04)"]}
                    style={styles.recGradient}
                  >
                    <View style={styles.recEmojis}>
                      {rec.emojis.map((emoji, j) => (
                        <View key={j} style={styles.recEmojiBox}>
                          <Text style={{ fontSize: 26 }}>{emoji}</Text>
                        </View>
                      ))}
                    </View>
                  </LinearGradient>
                  <View style={styles.recInfo}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={styles.recTitle}>{rec.title}</Text>
                      <Text style={styles.recMatch}>⭐ {rec.match}%</Text>
                    </View>
                    <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
                      {rec.tags.map((tag) => (
                        <Text key={tag} style={styles.savedTag}>{tag}</Text>
                      ))}
                    </View>
                    <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                      <TouchableOpacity style={styles.recBtnOutline}>
                        <Text style={styles.recBtnOutlineText}>Build</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.recBtnGold}>
                        <Text style={styles.recBtnGoldText}>⚡ Try On</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.void },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.textPrimary },
  tabBar: { flexDirection: "row", marginHorizontal: 16, marginBottom: 8, backgroundColor: COLORS.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  tabActive: { backgroundColor: COLORS.gold },
  tabText: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.void },
  builderCanvas: { backgroundColor: COLORS.card, borderRadius: 24, minHeight: 220, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  builderEmpty: { flex: 1, minHeight: 220, alignItems: "center", justifyContent: "center", gap: 8, padding: 24 },
  builderEmptyTitle: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  builderEmptySub: { fontSize: 12, color: COLORS.textSecondary, textAlign: "center" },
  builderPreview: { padding: 20, alignItems: "center", minHeight: 220, justifyContent: "center" },
  pieceRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },
  pieceItem: { width: 64, height: 64, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.05)", alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  addPieceBtn: { width: 64, height: 64, borderRadius: 18, backgroundColor: COLORS.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
  saveBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  saveBtnText: { fontSize: 15, fontWeight: "700", color: COLORS.void },
  aiBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: "rgba(139,92,246,0.3)", backgroundColor: "rgba(139,92,246,0.08)" },
  aiBtnText: { fontSize: 14, fontWeight: "600", color: "#A78BFA" },
  savedCard: { flexDirection: "row", alignItems: "center", backgroundColor: COLORS.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: COLORS.border, gap: 12 },
  savedEmojis: { flexDirection: "row", gap: 4 },
  savedInfo: { flex: 1 },
  savedName: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  savedTag: { fontSize: 10, color: COLORS.textMuted, backgroundColor: "rgba(255,255,255,0.05)", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  matchBadge: { backgroundColor: "rgba(212,175,55,0.1)", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 10 },
  matchText: { fontSize: 12, fontWeight: "800", color: COLORS.gold },
  recCard: { backgroundColor: COLORS.card, borderRadius: 24, overflow: "hidden", borderWidth: 1, borderColor: COLORS.border },
  recGradient: { padding: 20, alignItems: "center" },
  recEmojis: { flexDirection: "row", gap: 10 },
  recEmojiBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  recInfo: { padding: 16 },
  recTitle: { fontSize: 16, fontWeight: "800", color: COLORS.textPrimary },
  recMatch: { fontSize: 13, fontWeight: "700", color: COLORS.gold },
  recBtnOutline: { flex: 1, paddingVertical: 11, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: "center" },
  recBtnOutlineText: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary },
  recBtnGold: { flex: 1, paddingVertical: 11, borderRadius: 12, backgroundColor: COLORS.gold, alignItems: "center" },
  recBtnGoldText: { fontSize: 13, fontWeight: "700", color: COLORS.void },
});

import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const COLORS = {
  void: "#080810",
  surface: "#0F0F1A",
  card: "#1E1E30",
  gold: "#D4AF37",
  textPrimary: "#F2F2F0",
  textSecondary: "#8888AA",
  textMuted: "#555568",
};

const TRENDING = [
  { id: "1", title: "Urban Edit", user: "@sofia.k", likes: "2.8K", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400" },
  { id: "2", title: "Night Layers", user: "@marcus.t", likes: "1.9K", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400" },
  { id: "3", title: "Monochrome", user: "@zara.m", likes: "3.4K", image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400" },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning ✦</Text>
            <Text style={styles.headerTitle}>FitFusion</Text>
          </View>
          <TouchableOpacity style={styles.avatarBtn}>
            <LinearGradient colors={["#D4AF37", "#A88A1F"]} style={styles.avatar}>
              <Text style={{ fontSize: 16 }}>AR</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Hero CTA */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={{ marginHorizontal: 16, marginTop: 8 }}>
          <TouchableOpacity onPress={() => router.push("/(tabs)/try-on")} activeOpacity={0.9}>
            <LinearGradient
              colors={["rgba(212,175,55,0.15)", "rgba(139,92,246,0.08)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroBanner}
            >
              <Text style={styles.heroBadge}>📸 AI Try-On</Text>
              <Text style={styles.heroTitle}>Try any outfit{"\n"}in seconds</Text>
              <Text style={styles.heroSub}>Photorealistic renders powered by AI</Text>
              <View style={styles.heroBtn}>
                <Text style={styles.heroBtnText}>Start Now →</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Stats Row */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.statsRow}>
          {[{ value: "124", label: "Items" }, { value: "37", label: "Outfits" }, { value: "8", label: "Today" }].map((s) => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Trending Looks */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={{ marginTop: 24 }}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔥 Trending Looks</Text>
            <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 16, gap: 12 }}>
            {TRENDING.map((look, i) => (
              <Animated.View key={look.id} entering={FadeInDown.delay(250 + i * 60).duration(400)}>
                <TouchableOpacity style={styles.lookCard} activeOpacity={0.8}>
                  <Image source={{ uri: look.image }} style={styles.lookImage} />
                  <LinearGradient colors={["transparent", "rgba(8,8,16,0.95)"]} style={styles.lookGradient}>
                    <Text style={styles.lookTitle}>{look.title}</Text>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={styles.lookUser}>{look.user}</Text>
                      <Text style={styles.lookLikes}>❤️ {look.likes}</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)} style={{ marginHorizontal: 16, marginTop: 24 }}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {[
              { label: "Add Clothing", emoji: "➕", route: "/(tabs)/wardrobe" },
              { label: "Build Outfit", emoji: "🎨", route: "/(tabs)/outfits" },
              { label: "AI Picks", emoji: "✨", route: "/(tabs)/outfits" },
              { label: "AR Live", emoji: "📷", route: "/(tabs)/try-on" },
            ].map((action) => (
              <TouchableOpacity
                key={action.label}
                onPress={() => router.push(action.route as any)}
                style={styles.quickItem}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 28 }}>{action.emoji}</Text>
                <Text style={styles.quickLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.void },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  greeting: { fontSize: 12, color: COLORS.textMuted, fontWeight: "500" },
  headerTitle: { fontSize: 26, fontWeight: "800", color: COLORS.textPrimary, letterSpacing: -0.5 },
  avatar: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  avatarBtn: {},
  heroBanner: { borderRadius: 24, padding: 24, borderWidth: 1, borderColor: "rgba(212,175,55,0.2)" },
  heroBadge: { fontSize: 11, color: COLORS.gold, fontWeight: "700", marginBottom: 8, letterSpacing: 0.5 },
  heroTitle: { fontSize: 28, fontWeight: "800", color: COLORS.textPrimary, lineHeight: 34, marginBottom: 8 },
  heroSub: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 16 },
  heroBtn: { alignSelf: "flex-start", backgroundColor: COLORS.gold, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 99 },
  heroBtnText: { color: COLORS.void, fontWeight: "700", fontSize: 13 },
  statsRow: { flexDirection: "row", justifyContent: "space-around", marginHorizontal: 16, marginTop: 16, padding: 16, backgroundColor: COLORS.card, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  statItem: { alignItems: "center" },
  statValue: { fontSize: 22, fontWeight: "800", color: COLORS.gold },
  statLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  seeAll: { fontSize: 12, color: COLORS.textMuted },
  lookCard: { width: width * 0.55, borderRadius: 20, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  lookImage: { width: "100%", height: 280, resizeMode: "cover" },
  lookGradient: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 14 },
  lookTitle: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 4 },
  lookUser: { fontSize: 11, color: COLORS.textSecondary },
  lookLikes: { fontSize: 11, color: COLORS.textSecondary },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 12 },
  quickItem: { width: (width - 32 - 12) / 2, backgroundColor: COLORS.card, borderRadius: 20, padding: 20, alignItems: "center", gap: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  quickLabel: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary },
});

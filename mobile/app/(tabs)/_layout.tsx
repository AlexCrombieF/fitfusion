import { Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";

const COLORS = {
  void: "#080810",
  gold: "#D4AF37",
  surface: "#0F0F1A",
  textMuted: "#555568",
  textSecondary: "#8888AA",
};

function TabIcon({ name, emoji, focused }: { name: string; emoji: string; focused: boolean }) {
  return (
    <View style={styles.tabItem}>
      <Text style={[styles.tabEmoji, focused && styles.tabEmojiFocused]}>{emoji}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{name}</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => (
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
        ),
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarShowLabel: false,
      }}
      screenListeners={{
        tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Home" emoji="✨" focused={focused} /> }}
      />
      <Tabs.Screen
        name="try-on"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Try On" emoji="📸" focused={focused} /> }}
      />
      <Tabs.Screen
        name="wardrobe"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Wardrobe" emoji="👗" focused={focused} /> }}
      />
      <Tabs.Screen
        name="outfits"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Outfits" emoji="🎨" focused={focused} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Me" emoji="👤" focused={focused} /> }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)",
    height: 80,
    paddingBottom: 20,
    backgroundColor: "transparent",
    elevation: 0,
  },
  tabItem: { alignItems: "center", gap: 3 },
  tabEmoji: { fontSize: 22, opacity: 0.5 },
  tabEmojiFocused: { opacity: 1 },
  tabLabel: { fontSize: 9, color: COLORS.textMuted, fontWeight: "600" },
  tabLabelFocused: { color: COLORS.gold },
});

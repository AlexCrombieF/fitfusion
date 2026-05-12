import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useState } from "react";

const COLORS = {
  void: "#080810", surface: "#0F0F1A", card: "#1E1E30",
  gold: "#D4AF37", textPrimary: "#F2F2F0", textSecondary: "#8888AA", textMuted: "#555568",
  border: "rgba(255,255,255,0.07)",
};

const STATS = [
  { value: "124", label: "Items" },
  { value: "37", label: "Outfits" },
  { value: "284", label: "Renders" },
];

function SettingRow({ icon, label, value, onToggle }: {
  icon: string; label: string; value?: boolean; onToggle?: (v: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <Text style={{ fontSize: 16, marginRight: 12 }}>{icon}</Text>
      <Text style={styles.settingLabel}>{label}</Text>
      {onToggle !== undefined ? (
        <Switch
          value={value}
          onValueChange={(v) => { Haptics.selectionAsync(); onToggle(v); }}
          trackColor={{ false: COLORS.surface, true: COLORS.gold }}
          thumbColor={COLORS.void}
        />
      ) : (
        <Text style={styles.settingArrow}>›</Text>
      )}
    </View>
  );
}

export default function ProfileScreen() {
  const [notifications, setNotifications] = useState(true);
  const [aiPicks, setAiPicks] = useState(true);
  const [publicProfile, setPublicProfile] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <LinearGradient colors={["#D4AF37", "#A88A1F"]} style={styles.avatar}>
            <Text style={{ fontSize: 28 }}>AR</Text>
          </LinearGradient>
          <Text style={styles.userName}>Alex Rivera</Text>
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>✦ Premium</Text>
          </View>
          <Text style={styles.userEmail}>alex@example.com</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          {STATS.map((s, i) => (
            <View key={s.label} style={[styles.statItem, i < STATS.length - 1 && styles.statDivider]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Settings Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.settingCard}>
            <SettingRow icon="🔔" label="Notifications" value={notifications} onToggle={setNotifications} />
            <SettingRow icon="✨" label="AI Daily Picks" value={aiPicks} onToggle={setAiPicks} />
            <SettingRow icon="🌐" label="Public Profile" value={publicProfile} onToggle={setPublicProfile} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.settingCard}>
            <SettingRow icon="👤" label="Edit Profile" />
            <SettingRow icon="🎨" label="Style Preferences" />
            <SettingRow icon="💳" label="Subscription · Premium" />
            <SettingRow icon="🔒" label="Privacy & Data" />
            <SettingRow icon="❓" label="Help & Support" />
          </View>
        </View>

        <View style={[styles.section, { marginBottom: 24 }]}>
          <TouchableOpacity style={styles.signOutBtn}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>FitFusion v1.0.0 · Made with AI ✦</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.void },
  profileHeader: { alignItems: "center", paddingTop: 24, paddingBottom: 24 },
  avatar: { width: 88, height: 88, borderRadius: 28, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  userName: { fontSize: 22, fontWeight: "800", color: COLORS.textPrimary, marginBottom: 6 },
  premiumBadge: { backgroundColor: "rgba(212,175,55,0.12)", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 99, borderWidth: 1, borderColor: "rgba(212,175,55,0.2)", marginBottom: 6 },
  premiumText: { fontSize: 11, color: COLORS.gold, fontWeight: "700" },
  userEmail: { fontSize: 12, color: COLORS.textMuted },
  statsCard: { flexDirection: "row", marginHorizontal: 16, backgroundColor: COLORS.card, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  statItem: { flex: 1, alignItems: "center", paddingVertical: 18 },
  statDivider: { borderRightWidth: 1, borderRightColor: COLORS.border },
  statValue: { fontSize: 22, fontWeight: "800", color: COLORS.gold },
  statLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 3 },
  section: { marginHorizontal: 16, marginTop: 24 },
  sectionTitle: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 10 },
  settingCard: { backgroundColor: COLORS.card, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  settingRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  settingLabel: { flex: 1, fontSize: 14, color: COLORS.textPrimary, fontWeight: "500" },
  settingArrow: { fontSize: 20, color: COLORS.textMuted },
  signOutBtn: { backgroundColor: COLORS.card, borderRadius: 16, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: "rgba(239,68,68,0.2)" },
  signOutText: { fontSize: 14, fontWeight: "600", color: "#EF4444" },
  version: { textAlign: "center", fontSize: 11, color: COLORS.textMuted, paddingBottom: 8 },
});

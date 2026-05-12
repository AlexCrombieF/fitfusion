import { useState, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeOut, SlideInDown } from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

const COLORS = {
  void: "#080810",
  surface: "#0F0F1A",
  card: "#1E1E30",
  gold: "#D4AF37",
  textPrimary: "#F2F2F0",
  textSecondary: "#8888AA",
  textMuted: "#555568",
};

const SAMPLE_CLOTHES = [
  { id: "1", name: "White Tee", emoji: "👕", color: "#F5F5F0" },
  { id: "2", name: "Black Hoodie", emoji: "🧥", color: "#111111" },
  { id: "3", name: "Denim Jacket", emoji: "🧥", color: "#5C7FA6" },
  { id: "4", name: "Slim Chinos", emoji: "👖", color: "#C4A882" },
  { id: "5", name: "Air Force 1", emoji: "👟", color: "#FAFAFA" },
];

type Mode = "camera" | "upload";

export default function TryOnScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [mode, setMode] = useState<Mode>("upload");
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [selectedClothes, setSelectedClothes] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultPhoto, setResultPhoto] = useState<string | null>(null);

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]) {
      setCapturedPhoto(result.assets[0].uri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const capturePhoto = async () => {
    if (!cameraRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const photo = await cameraRef.current.takePictureAsync({ quality: 1 });
    if (photo) {
      setCapturedPhoto(photo.uri);
    }
  };

  const toggleClothing = (id: string) => {
    Haptics.selectionAsync();
    setSelectedClothes((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const generateTryOn = async () => {
    if (!capturedPhoto) { Alert.alert("Upload a photo first"); return; }
    if (selectedClothes.length === 0) { Alert.alert("Select at least one clothing item"); return; }
    setIsProcessing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await new Promise((r) => setTimeout(r, 3500));
    setResultPhoto(capturedPhoto);
    setIsProcessing(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Virtual Try-On</Text>
          <Text style={styles.subtitle}>AI-powered · photorealistic</Text>
        </View>
        {resultPhoto && (
          <TouchableOpacity onPress={() => { setResultPhoto(null); setCapturedPhoto(null); setSelectedClothes([]); }}
            style={styles.resetBtn}>
            <Text style={styles.resetText}>Reset</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Mode Toggle */}
      <View style={styles.modeToggle}>
        {(["upload", "camera"] as const).map((m) => (
          <TouchableOpacity
            key={m}
            onPress={() => { setMode(m); setCapturedPhoto(null); setResultPhoto(null); }}
            style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
          >
            <Text style={[styles.modeBtnText, mode === m && styles.modeBtnTextActive]}>
              {m === "upload" ? "📁 Upload" : "📷 Camera"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Photo Area */}
        <View style={styles.photoArea}>
          {resultPhoto ? (
            <Animated.View entering={FadeIn} style={styles.resultContainer}>
              <View style={styles.resultBadge}><Text style={styles.resultBadgeText}>✨ AI Render</Text></View>
              {/* In production: show actual rendered image */}
              <View style={styles.photoPlaceholder}>
                <Text style={{ fontSize: 80 }}>🧍</Text>
                <Text style={styles.placeholderSub}>AI render would appear here</Text>
              </View>
            </Animated.View>
          ) : mode === "camera" && !capturedPhoto ? (
            permission?.granted ? (
              <View style={styles.cameraContainer}>
                <CameraView ref={cameraRef} style={styles.camera} facing="front" />
                {/* Body guide */}
                <View style={styles.bodyGuide} pointerEvents="none">
                  <View style={styles.bodyGuideInner} />
                </View>
                <View style={styles.captureBar}>
                  <TouchableOpacity onPress={capturePhoto} style={styles.captureBtn}>
                    <View style={styles.captureBtnInner} />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity onPress={requestPermission} style={styles.photoPlaceholder}>
                <Text style={{ fontSize: 48 }}>📷</Text>
                <Text style={styles.placeholderTitle}>Camera Permission</Text>
                <Text style={styles.placeholderSub}>Tap to allow camera access</Text>
              </TouchableOpacity>
            )
          ) : capturedPhoto ? (
            <View style={styles.photoPlaceholder}>
              <Text style={{ fontSize: 80 }}>🧍</Text>
              <Text style={styles.placeholderSub}>Photo ready for try-on</Text>
            </View>
          ) : (
            <TouchableOpacity onPress={pickPhoto} style={styles.photoPlaceholder} activeOpacity={0.8}>
              <Text style={{ fontSize: 48 }}>📤</Text>
              <Text style={styles.placeholderTitle}>Upload Full-Body Photo</Text>
              <Text style={styles.placeholderSub}>Drag & drop or tap to browse</Text>
              <View style={styles.uploadHint}>
                <Text style={styles.uploadHintText}>✓ Full body  ✓ Good lighting  ✓ Plain background</Text>
              </View>
            </TouchableOpacity>
          )}

          {isProcessing && (
            <Animated.View entering={FadeIn} style={styles.processingOverlay}>
              <View style={styles.processingCard}>
                <Text style={{ fontSize: 36, marginBottom: 12 }}>⚡</Text>
                <Text style={styles.processingTitle}>AI is rendering…</Text>
                <Text style={styles.processingSub}>Applying clothes, adjusting pose & lighting</Text>
                <View style={styles.processingSteps}>
                  {["Segmenting", "Pose mapping", "Rendering", "Refining"].map((s, i) => (
                    <Text key={s} style={styles.processingStep}>{s}</Text>
                  ))}
                </View>
              </View>
            </Animated.View>
          )}
        </View>

        {/* Clothing Selector */}
        <View style={{ marginTop: 20, paddingHorizontal: 16 }}>
          <Text style={styles.sectionTitle}>Select Clothing ({selectedClothes.length} selected)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 8 }}>
            {SAMPLE_CLOTHES.map((item) => {
              const selected = selectedClothes.includes(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => toggleClothing(item.id)}
                  style={[styles.clothingChip, selected && styles.clothingChipSelected]}
                  activeOpacity={0.8}
                >
                  {selected && <View style={styles.clothingCheck}><Text style={{ fontSize: 8, color: "#080810" }}>✓</Text></View>}
                  <Text style={{ fontSize: 28 }}>{item.emoji}</Text>
                  <Text style={styles.clothingName}>{item.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Generate Button */}
        <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
          <TouchableOpacity
            onPress={generateTryOn}
            disabled={isProcessing || !capturedPhoto || selectedClothes.length === 0}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={(!capturedPhoto || selectedClothes.length === 0) ? ["#333333", "#222222"] : ["#D4AF37", "#A88A1F"]}
              style={styles.generateBtn}
            >
              <Text style={styles.generateBtnText}>
                {isProcessing ? "Generating…" : "⚡ Generate AI Try-On"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.poweredBy}>Powered by IDM-VTON · CatVTON · ControlNet</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.void },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.textPrimary },
  subtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  resetBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  resetText: { fontSize: 12, color: COLORS.textSecondary },
  modeToggle: { flexDirection: "row", marginHorizontal: 16, marginBottom: 16, backgroundColor: COLORS.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  modeBtnActive: { backgroundColor: COLORS.gold },
  modeBtnText: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary },
  modeBtnTextActive: { color: COLORS.void },
  photoArea: { marginHorizontal: 16, borderRadius: 24, overflow: "hidden", minHeight: 380, backgroundColor: COLORS.card, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  resultContainer: { flex: 1, position: "relative" },
  resultBadge: { position: "absolute", top: 12, left: 12, zIndex: 10, backgroundColor: "rgba(212,175,55,0.9)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  resultBadgeText: { fontSize: 11, fontWeight: "700", color: COLORS.void },
  cameraContainer: { height: 420, position: "relative" },
  camera: { flex: 1 },
  bodyGuide: { position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" },
  bodyGuideInner: { width: 120, height: 280, borderRadius: 999, borderWidth: 2, borderColor: "rgba(212,175,55,0.4)", borderStyle: "dashed" },
  captureBar: { position: "absolute", bottom: 20, left: 0, right: 0, alignItems: "center" },
  captureBtn: { width: 70, height: 70, borderRadius: 35, borderWidth: 4, borderColor: "rgba(255,255,255,0.3)", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.1)" },
  captureBtnInner: { width: 52, height: 52, borderRadius: 26, backgroundColor: "white" },
  photoPlaceholder: { flex: 1, minHeight: 380, alignItems: "center", justifyContent: "center", padding: 32, gap: 8 },
  placeholderTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  placeholderSub: { fontSize: 12, color: COLORS.textSecondary, textAlign: "center" },
  uploadHint: { marginTop: 8, backgroundColor: "rgba(255,255,255,0.04)", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  uploadHintText: { fontSize: 10, color: COLORS.textMuted },
  processingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(8,8,16,0.85)", alignItems: "center", justifyContent: "center" },
  processingCard: { alignItems: "center", padding: 24 },
  processingTitle: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 6 },
  processingSub: { fontSize: 12, color: COLORS.textSecondary, textAlign: "center", marginBottom: 16 },
  processingSteps: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "center" },
  processingStep: { fontSize: 10, color: COLORS.textMuted, backgroundColor: "rgba(255,255,255,0.05)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 4 },
  clothingChip: { width: 80, height: 100, borderRadius: 18, backgroundColor: COLORS.card, alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", position: "relative" },
  clothingChipSelected: { borderColor: "rgba(212,175,55,0.6)", backgroundColor: "rgba(212,175,55,0.08)" },
  clothingCheck: { position: "absolute", top: 6, right: 6, width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.gold, alignItems: "center", justifyContent: "center" },
  clothingName: { fontSize: 9, color: COLORS.textSecondary, textAlign: "center", fontWeight: "600" },
  generateBtn: { borderRadius: 18, paddingVertical: 18, alignItems: "center" },
  generateBtnText: { fontSize: 16, fontWeight: "800", color: COLORS.void },
  poweredBy: { textAlign: "center", fontSize: 10, color: COLORS.textMuted, marginTop: 10 },
});

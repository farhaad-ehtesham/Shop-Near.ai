import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SearchInput } from "@/components/SearchInput";
import { GlassCard } from "@/components/GlassCard";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

const API_BASE = process.env.EXPO_PUBLIC_API_URL || `http://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

const SUGGESTIONS = [
  "iPhone 16 Pro",
  "Nike Air Max",
  "Gaming keyboard",
  "Winter jacket",
  "RTX 5090",
  "Samsung Galaxy",
];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ product?: string }>();
  const isWeb = Platform.OS === "web";
  const { savedLocation } = useApp();

  const [country, setCountry] = useState(savedLocation?.country ?? "");
  const [city, setCity] = useState(savedLocation?.city ?? "");
  const [area, setArea] = useState(savedLocation?.area ?? "");
  const [product, setProduct] = useState(params.product ?? "");
  const [identifying, setIdentifying] = useState(false);
  const [identifyError, setIdentifyError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (params.product) setProduct(params.product);
  }, [params.product]);

  useEffect(() => {
    if (savedLocation) {
      setCountry(savedLocation.country);
      setCity(savedLocation.city);
      setArea(savedLocation.area ?? "");
    }
  }, [savedLocation]);

  const canSearch = !!(country.trim() && city.trim() && product.trim());

  async function handleUseMyLocation() {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Allow location access to auto-fill your city.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;
      const [addr] = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (addr) {
        const detectedCity = addr.city || addr.subregion || addr.region || "";
        const detectedCountry = addr.country || "";
        const detectedArea = addr.district || addr.street || "";
        if (detectedCity) setCity(detectedCity);
        if (detectedCountry) setCountry(detectedCountry);
        if (detectedArea) setArea(detectedArea);
        setSavedLocation({ country: detectedCountry, city: detectedCity, area: detectedArea || undefined });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      Alert.alert("Location failed", "Could not detect your location. Type it manually.");
    } finally {
      setLocating(false);
    }
  }

  function handleSearch() {
    if (!canSearch) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({
      pathname: "/results",
      params: {
        country: country.trim(),
        city: city.trim(),
        area: area.trim(),
        product: product.trim(),
      },
    });
  }

  async function pickFromCamera() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setIdentifyError("Camera permission is required to take a photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });
    handlePickerResult(result);
  }

  async function pickFromLibrary() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setIdentifyError("Photo library permission is required to pick a photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });
    handlePickerResult(result);
  }

  function handlePickerResult(result: ImagePicker.ImagePickerResult) {
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset?.base64) {
      setIdentifyError("Could not read that image. Please try another.");
      return;
    }
    const mime = asset.mimeType ?? "image/jpeg";
    identifyProduct(`data:${mime};base64,${asset.base64}`);
  }

  async function identifyProduct(dataUri: string) {
    setIdentifying(true);
    setIdentifyError(null);
    try {
      const res = await fetch(`${API_BASE}/identify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUri }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = (await res.json()) as { identified: boolean; product: string };
      if (data.identified && data.product) {
        setProduct(data.product);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        setIdentifyError(
          "Couldn't identify a product in that photo. Try a clearer shot or type it in."
        );
      }
    } catch {
      setIdentifyError("Photo search failed. Please try again.");
    } finally {
      setIdentifying(false);
    }
  }

  return (
    <AnimatedBackground>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: isWeb ? 100 : insets.top + 20,
            paddingBottom: isWeb ? 100 : insets.bottom + 100,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bottomOffset={20}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Find Products</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Tell AI where you are and what you need
        </Text>

        {savedLocation && (
          <View style={[styles.savedBanner, { backgroundColor: "rgba(255,255,255,0.05)", borderColor: colors.glassBorder }]}>
            <Ionicons name="location" size={14} color={colors.primary} />
            <Text style={[styles.savedBannerText, { color: colors.mutedForeground }]}>
              Using saved location
            </Text>
          </View>
        )}

        {/* Location */}
        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={16} color={colors.mutedForeground} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Your Location</Text>
            {locating ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Pressable onPress={handleUseMyLocation} style={styles.locateBtn}>
                <Ionicons name="locate-outline" size={14} color={colors.primary} />
                <Text style={[styles.locateText, { color: colors.primary }]}>Detect</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.fields}>
            <View style={styles.row}>
              <SearchInput
                value={country}
                onChangeText={setCountry}
                placeholder="Country"
                iconName="flag-outline"
                style={styles.halfInput}
                onSubmit={handleSearch}
              />
              <SearchInput
                value={city}
                onChangeText={setCity}
                placeholder="City"
                iconName="business-outline"
                style={styles.halfInput}
                onSubmit={handleSearch}
              />
            </View>
            <SearchInput
              value={area}
              onChangeText={setArea}
              placeholder="Area / Neighborhood (optional)"
              iconName="map-outline"
              onSubmit={handleSearch}
            />
          </View>
        </GlassCard>

        {/* Product */}
        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="bag-handle" size={16} color={colors.mutedForeground} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>What to Buy</Text>
          </View>
          <SearchInput
            value={product}
            onChangeText={setProduct}
            placeholder="e.g. Nike Air Max, RTX 5090, groceries..."
            iconName="search"
            onClear={() => setProduct("")}
            onSubmit={handleSearch}
            autoFocus={!!params.product}
          />
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            Can be vague ("gaming setup") or specific ("Samsung Galaxy S26 Ultra")
          </Text>

          <View style={styles.orRow}>
            <View style={[styles.orLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.orText, { color: colors.mutedForeground }]}>
              or search by photo
            </Text>
            <View style={[styles.orLine, { backgroundColor: colors.border }]} />
          </View>

          {identifying ? (
            <View
              style={[
                styles.identifying,
                { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
              ]}
            >
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.identifyingText, { color: colors.mutedForeground }]}>
                Identifying product...
              </Text>
            </View>
          ) : (
            <View style={styles.photoRow}>
              <Pressable
                onPress={pickFromCamera}
                style={[
                  styles.photoBtn,
                  { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
                ]}
              >
                <Ionicons name="camera-outline" size={18} color={colors.primary} />
                <Text style={[styles.photoBtnText, { color: colors.foreground }]}>
                  Take Photo
                </Text>
              </Pressable>
              <Pressable
                onPress={pickFromLibrary}
                style={[
                  styles.photoBtn,
                  { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder },
                ]}
              >
                <Ionicons name="images-outline" size={18} color={colors.primary} />
                <Text style={[styles.photoBtnText, { color: colors.foreground }]}>
                  Upload Photo
                </Text>
              </Pressable>
            </View>
          )}

          {identifyError && !identifying && (
            <View style={styles.identifyError}>
              <Ionicons name="alert-circle-outline" size={14} color={colors.primary} />
              <Text style={[styles.identifyErrorText, { color: colors.mutedForeground }]}>
                {identifyError}
              </Text>
            </View>
          )}
        </GlassCard>

        {/* Suggestions */}
        <Text style={[styles.sugLabel, { color: colors.mutedForeground }]}>Quick searches</Text>
        <View style={styles.suggestions}>
          {SUGGESTIONS.map((s) => (
            <Pressable
              key={s}
              onPress={() => setProduct(s)}
              style={[
                styles.sugChip,
                {
                  backgroundColor: colors.glassBackground,
                  borderColor: colors.glassBorder,
                  borderRadius: 20,
                },
              ]}
            >
              <Text style={[styles.sugText, { color: colors.foreground }]}>{s}</Text>
            </Pressable>
          ))}
        </View>

        {/* Search Button */}
        <Pressable
          onPress={handleSearch}
          disabled={!canSearch}
          style={[
            styles.btn,
            {
              backgroundColor: canSearch ? colors.foreground : colors.muted,
              borderRadius: colors.radius,
              opacity: canSearch ? 1 : 0.4,
            },
          ]}
        >
          <Ionicons name="search" size={20} color={colors.background} />
          <Text style={[styles.btnText, { color: colors.background }]}>Search with AI</Text>
        </Pressable>
      </KeyboardAwareScrollView>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 16 },
  title: { fontSize: 28, fontWeight: "800" as const, letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 4 },
  savedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  savedBannerText: { fontSize: 13 },
  card: { gap: 12 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  locateBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: "auto" },
  locateText: { fontSize: 12, fontWeight: "600" as const },
  cardTitle: { fontSize: 15, fontWeight: "600" as const },
  fields: { gap: 10 },
  row: { flexDirection: "row", gap: 10 },
  halfInput: { flex: 1 },
  hint: { fontSize: 12, marginTop: 2 },
  orRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  orLine: { flex: 1, height: 1 },
  orText: { fontSize: 12, fontWeight: "500" as const },
  photoRow: { flexDirection: "row", gap: 10 },
  photoBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  photoBtnText: { fontSize: 14, fontWeight: "600" as const },
  identifying: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  identifyingText: { fontSize: 14, fontWeight: "500" as const },
  identifyError: { flexDirection: "row", alignItems: "center", gap: 6 },
  identifyErrorText: { fontSize: 12, flex: 1, lineHeight: 17 },
  sugLabel: { fontSize: 12, fontWeight: "500" as const, paddingLeft: 4 },
  suggestions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  sugChip: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
  sugText: { fontSize: 13 },
  btn: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 17,
  },
  btnText: { fontSize: 17, fontWeight: "700" as const },
});

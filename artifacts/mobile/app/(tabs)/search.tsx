import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SearchInput } from "@/components/SearchInput";
import { GlassCard } from "@/components/GlassCard";
import { useColors } from "@/hooks/useColors";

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

  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [product, setProduct] = useState(params.product ?? "");

  useEffect(() => {
    if (params.product) setProduct(params.product);
  }, [params.product]);

  const canSearch = !!(country.trim() && city.trim() && product.trim());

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
        <Text style={[styles.title, { color: colors.foreground }]}>
          Find Products
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Tell AI where you are and what you need
        </Text>

        {/* Location */}
        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Your Location
            </Text>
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
            <Ionicons name="bag-handle" size={16} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              What to Buy
            </Text>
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
        </GlassCard>

        {/* Suggestions */}
        <Text style={[styles.sugLabel, { color: colors.mutedForeground }]}>
          Quick searches
        </Text>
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
              <Text style={[styles.sugText, { color: colors.foreground }]}>
                {s}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Search Button */}
        <Pressable
          onPress={handleSearch}
          disabled={!canSearch}
          style={[styles.btn, { opacity: canSearch ? 1 : 0.35 }]}
        >
          <LinearGradient
            colors={["#dc2626", "#991b1b"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.btnInner, { borderRadius: colors.radius }]}
          >
            <Ionicons name="search" size={20} color="#fff" />
            <Text style={styles.btnText}>Search with AI</Text>
          </LinearGradient>
        </Pressable>
      </KeyboardAwareScrollView>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 16 },
  title: {
    fontSize: 28,
    fontWeight: "800" as const,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: { fontSize: 14, marginBottom: 4 },
  card: { gap: 12 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: "600" as const },
  fields: { gap: 10 },
  row: { flexDirection: "row", gap: 10 },
  halfInput: { flex: 1 },
  hint: { fontSize: 12, marginTop: 2 },
  sugLabel: { fontSize: 12, fontWeight: "500" as const, paddingLeft: 4 },
  suggestions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  sugChip: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
  sugText: { fontSize: 13 },
  btn: { marginTop: 4, borderRadius: 16, overflow: "hidden" },
  btnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 17,
  },
  btnText: { color: "#fff", fontSize: 17, fontWeight: "700" as const },
});

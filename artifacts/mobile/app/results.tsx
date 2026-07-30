import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Platform,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { router, useLocalSearchParams, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { StoreCard } from "@/components/StoreCard";
import { FilterBar } from "@/components/FilterBar";
import { GlassCard } from "@/components/GlassCard";
import { MapModal } from "@/components/MapModal";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { StoreResult, FilterType } from "@/types";

const API_BASE = process.env.EXPO_PUBLIC_API_URL || `http://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

export default function ResultsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const params = useLocalSearchParams<{
    country: string;
    city: string;
    area?: string;
    product: string;
  }>();
  const { addRecentSearch, measurements } = useApp();

  const [results, setResults] = useState<StoreResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterType[]>([]);
  const [aiEstimated, setAiEstimated] = useState(false);
  const [mapVisible, setMapVisible] = useState(false);

  useEffect(() => {
    if (params.product && params.country && params.city) {
      doSearch();
      addRecentSearch({
        country: params.country,
        city: params.city,
        area: params.area,
        product: params.product,
      });
    }
  }, []);

  async function doSearch() {
    setLoading(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {
        country: params.country,
        city: params.city,
        area: params.area || undefined,
        product: params.product,
        filters: filters.length > 0 ? filters : undefined,
      };

      // Attach measurements so AI can size-filter clothing/shoes
      if (measurements && Object.keys(measurements).some((k) => measurements[k as keyof typeof measurements])) {
        body.measurements = measurements;
      }

      const res = await fetch(`${API_BASE}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      setResults(data.results ?? []);
      setAiEstimated(data.aiEstimated ?? false);
    } catch {
      setError("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function toggleFilter(f: FilterType) {
    setFilters((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
    );
  }

  const physical = results.filter((r) => r.storeType === "physical");
  const online = results.filter((r) => r.storeType === "online");

  const displayed = (() => {
    let list = [...physical, ...online];

    if (filters.includes("online_only")) list = online;
    else if (filters.includes("physical_only")) list = physical;

    if (filters.includes("cheapest")) {
      list = [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    } else if (filters.includes("best_rated")) {
      list = [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (filters.includes("closest")) {
      const ph = [...list.filter((r) => r.storeType === "physical")].sort(
        (a, b) => (b.rating ?? 0) - (a.rating ?? 0)
      );
      const on = list.filter((r) => r.storeType === "online");
      list = [...ph, ...on];
    }

    return list;
  })();

  const hasMeasurements = measurements && Object.values(measurements).some(Boolean);

  function openMapView() {
    setMapVisible(true);
  }

  const mapStores = results.filter((r) => r.storeType === "physical" && r.lat && r.lng);
  const mapCenter = (() => {
    if (mapStores.length > 0) {
      const lat = mapStores.reduce((s, r) => s + (r.lat ?? 0), 0) / mapStores.length;
      const lng = mapStores.reduce((s, r) => s + (r.lng ?? 0), 0) / mapStores.length;
      return { lat, lng };
    }
    return { lat: 40.7128, lng: -74.006 };
  })();

  return (
    <AnimatedBackground>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: isWeb ? 67 : insets.top }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="arrow-back" size={24} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[styles.product, { color: colors.foreground }]} numberOfLines={1}>
              {params.product}
            </Text>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={11} color={colors.primary} />
              <Text style={[styles.location, { color: colors.mutedForeground }]}>
                {[params.area, params.city, params.country].filter(Boolean).join(", ")}
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            {hasMeasurements && (
              <View style={[styles.sizesBadge, { backgroundColor: "rgba(34,197,94,0.12)" }]}>
                <Ionicons name="resize-outline" size={11} color={colors.primary} />
                <Text style={[styles.sizesBadgeText, { color: colors.primary }]}>Sized</Text>
              </View>
            )}
            {!loading && results.length > 0 && (
              <>
                <Pressable onPress={openMapView} style={[styles.mapBtn, { borderColor: colors.glassBorder }]}>
                  <Ionicons name="map-outline" size={14} color={colors.primary} />
                </Pressable>
                <View style={[styles.countBadge, { backgroundColor: "rgba(34,197,94,0.15)", borderColor: colors.glassBorder }]}>
                  <Text style={[styles.countText, { color: colors.primary }]}>{results.length}</Text>
                </View>
              </>
            )}
          </View>
        </View>

        <FilterBar selected={filters} onToggle={toggleFilter} />

        {aiEstimated && !loading && (
          <View style={[styles.aiBanner, { backgroundColor: "rgba(251,146,60,0.12)", borderColor: colors.glassBorder }]}>
            <Ionicons name="sparkles" size={14} color={colors.primary} />
            <Text style={[styles.aiBannerText, { color: colors.primary }]}>
              AI-estimated results — real store data requires a SerpAPI key
            </Text>
          </View>
        )}

        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
              Finding the closest stores...
            </Text>
          </View>
        )}

        {error && !loading && (
          <View style={styles.center}>
            <Ionicons name="alert-circle-outline" size={52} color={colors.primary} />
            <Text style={[styles.errorTitle, { color: colors.foreground }]}>Search Failed</Text>
            <Text style={[styles.errorSub, { color: colors.mutedForeground }]}>{error}</Text>
            <GlassCard onPress={doSearch} style={styles.retryBtn}>
              <Text style={[styles.retryText, { color: colors.primary }]}>Try Again</Text>
            </GlassCard>
          </View>
        )}

        {!loading && !error && displayed.length === 0 && (
          <View style={styles.center}>
            <Ionicons name="storefront-outline" size={52} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No results found</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Try adjusting your location or product query
            </Text>
          </View>
        )}

        {!loading && displayed.length > 0 && (
          <FlatList
            data={displayed}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => <StoreCard item={item} />}
            contentContainerStyle={{
              paddingTop: 4,
              paddingBottom: isWeb ? 34 : insets.bottom + 90,
            }}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              physical.length > 0 ? (
                <View style={[styles.sortNote, { borderBottomColor: colors.border }]}>
                  <Ionicons name="navigate" size={12} color={colors.primary} />
                  <Text style={[styles.sortNoteText, { color: colors.mutedForeground }]}>
                    Physical stores sorted by distance · Online stores below
                  </Text>
                </View>
              ) : null
            }
          />
        )}
        <MapModal
          visible={mapVisible}
          onClose={() => setMapVisible(false)}
          stores={mapStores}
          centerLat={mapCenter.lat}
          centerLng={mapCenter.lng}
        />
      </View>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerText: { flex: 1 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  product: { fontSize: 17, fontWeight: "700" as const },
  location: { fontSize: 12 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  sizesBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sizesBadgeText: { fontSize: 10, fontWeight: "700" as const },
  mapBtn: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  countBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  countText: { fontSize: 13, fontWeight: "700" as const },
  aiBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  aiBannerText: { fontSize: 12, flex: 1, lineHeight: 16 },
  sortNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 4,
  },
  sortNoteText: { fontSize: 11 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 32,
  },
  loadingText: { fontSize: 15, marginTop: 8 },
  errorTitle: { fontSize: 18, fontWeight: "700" as const },
  errorSub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  retryBtn: { marginTop: 4, paddingHorizontal: 24 },
  retryText: { fontSize: 15, fontWeight: "600" as const },
  emptyTitle: { fontSize: 18, fontWeight: "700" as const },
  emptySub: { fontSize: 14, textAlign: "center" },
});

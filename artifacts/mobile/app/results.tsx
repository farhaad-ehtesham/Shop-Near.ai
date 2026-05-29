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
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { StoreResult, FilterType } from "@/types";

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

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
  const { addRecentSearch } = useApp();

  const [results, setResults] = useState<StoreResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterType[]>([]);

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
      const res = await fetch(`${API_BASE}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: params.country,
          city: params.city,
          area: params.area || undefined,
          product: params.product,
          filters: filters.length > 0 ? filters : undefined,
        }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setError(
        "Search failed. Make sure your OpenAI API key is set and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function toggleFilter(f: FilterType) {
    setFilters((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
    );
  }

  const displayed = results
    .filter((r) => {
      if (filters.includes("online_only")) return r.storeType === "online";
      if (filters.includes("physical_only")) return r.storeType === "physical";
      return true;
    })
    .sort((a, b) => {
      if (filters.includes("cheapest") && a.price != null && b.price != null)
        return a.price - b.price;
      if (
        filters.includes("best_rated") &&
        a.rating != null &&
        b.rating != null
      )
        return b.rating - a.rating;
      return 0;
    });

  return (
    <AnimatedBackground>
      <Stack.Screen options={{ headerShown: false }} />
      <View
        style={[
          styles.container,
          { paddingTop: isWeb ? 67 : insets.top },
        ]}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="arrow-back" size={24} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerText}>
            <Text
              style={[styles.product, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {params.product}
            </Text>
            <Text
              style={[styles.location, { color: colors.mutedForeground }]}
            >
              {[params.area, params.city, params.country]
                .filter(Boolean)
                .join(", ")}
            </Text>
          </View>
          {!loading && results.length > 0 && (
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: "rgba(59,130,246,0.15)",
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Text style={[styles.countText, { color: colors.primary }]}>
                {results.length}
              </Text>
            </View>
          )}
        </View>

        <FilterBar selected={filters} onToggle={toggleFilter} />

        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
              AI is searching nearby stores...
            </Text>
          </View>
        )}

        {error && !loading && (
          <View style={styles.center}>
            <Ionicons
              name="alert-circle-outline"
              size={52}
              color={colors.primary}
            />
            <Text style={[styles.errorTitle, { color: colors.foreground }]}>
              Search Failed
            </Text>
            <Text
              style={[styles.errorSub, { color: colors.mutedForeground }]}
            >
              {error}
            </Text>
            <GlassCard onPress={doSearch} style={styles.retryBtn}>
              <Text style={[styles.retryText, { color: colors.primary }]}>
                Try Again
              </Text>
            </GlassCard>
          </View>
        )}

        {!loading && !error && displayed.length === 0 && (
          <View style={styles.center}>
            <Ionicons
              name="storefront-outline"
              size={52}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No results found
            </Text>
            <Text
              style={[styles.emptySub, { color: colors.mutedForeground }]}
            >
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
          />
        )}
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
  product: { fontSize: 17, fontWeight: "700" as const },
  location: { fontSize: 12, marginTop: 2 },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  countText: { fontSize: 13, fontWeight: "700" as const },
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

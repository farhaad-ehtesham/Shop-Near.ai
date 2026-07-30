import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Pressable,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { TrendingCard } from "@/components/TrendingCard";
import { GlassCard } from "@/components/GlassCard";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { TRENDING_PRODUCTS, HOME_CATEGORIES } from "@/types";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { recentSearches } = useApp();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  function handleTrendingPress(name: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/(tabs)/search", params: { product: name } });
  }

  function handleRecentPress(query: {
    country: string;
    city: string;
    area?: string;
    product: string;
  }) {
    router.push({ pathname: "/results", params: query });
  }

  return (
    <AnimatedBackground>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: topPad + 16,
            paddingBottom: isWeb ? 100 : insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.logo, { color: colors.primary }]}>
              ShopNear
            </Text>
            <Text style={[styles.logoSub, { color: colors.mutedForeground }]}>
              AI Shopping Assistant
            </Text>
          </View>
          <View style={styles.headerBadges}>
            <View
              style={[
                styles.aiBadge,
                {
                  backgroundColor: "rgba(34,197,94,0.1)",
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Ionicons name="sparkles-outline" size={14} color={colors.primary} />
              <Text style={[styles.aiBadgeText, { color: colors.primary }]}>
                Powered by AI
              </Text>
            </View>
            <View
              style={[
                styles.demoBadge,
                {
                  backgroundColor: "rgba(251,146,60,0.1)",
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Ionicons name="cube-outline" size={14} color="#fb923c" />
              <Text style={[styles.demoBadgeText, { color: "#fb923c" }]}>
                Demo Ready
              </Text>
            </View>
          </View>
        </View>

        {/* Hero Search Bar */}
        <Pressable
          style={[
            styles.heroSearch,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
              borderRadius: colors.radius,
            },
          ]}
          onPress={() => router.push("/(tabs)/search")}
        >
          <Ionicons name="search" size={20} color={colors.mutedForeground} />
          <Text style={[styles.heroText, { color: colors.mutedForeground }]}>
            What are you looking for?
          </Text>
          <View style={[styles.searchPill, { backgroundColor: colors.foreground }]}>
            <Text style={[styles.searchPillText, { color: colors.background }]}>Search</Text>
          </View>
        </Pressable>

        {/* Demo Callout */}
        <View style={[styles.demoCallout, { borderColor: "rgba(251,146,60,0.2)" }]}>
          <Ionicons name="rocket-outline" size={15} color="#fb923c" />
          <Text style={[styles.demoCalloutText, { color: colors.mutedForeground }]}>
            Works immediately with demo data — no API keys needed
          </Text>
        </View>

        {/* Trending */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Ionicons name="flame" size={18} color="#fb923c" />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Trending Now
            </Text>
          </View>
          <FlatList
            horizontal
            data={TRENDING_PRODUCTS}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => (
              <TrendingCard
                name={item.name}
                category={item.category}
                searches={item.searches}
                onPress={() => handleTrendingPress(item.name)}
              />
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hList}
            scrollEnabled
          />
        </View>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Ionicons name="time-outline" size={17} color={colors.mutedForeground} />
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Recent Searches
              </Text>
            </View>
            <View style={styles.recentList}>
              {recentSearches.slice(0, 5).map((recent) => (
                <GlassCard
                  key={recent.id}
                  onPress={() => handleRecentPress(recent.query)}
                  noPad
                >
                  <View style={styles.recentInner}>
                    <Ionicons name="search" size={15} color={colors.mutedForeground} />
                    <View style={styles.recentText}>
                      <Text style={[styles.recentProduct, { color: colors.foreground }]}>
                        {recent.query.product}
                      </Text>
                      <Text style={[styles.recentLocation, { color: colors.mutedForeground }]}>
                        {recent.query.city}, {recent.query.country}
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward" size={14} color={colors.mutedForeground} />
                  </View>
                </GlassCard>
              ))}
            </View>
          </View>
        )}

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Ionicons name="grid-outline" size={17} color={colors.mutedForeground} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Browse Categories
            </Text>
          </View>
          <View style={styles.grid}>
            {HOME_CATEGORIES.map((cat) => (
              <Pressable
                key={cat.id}
                style={[
                  styles.catCard,
                  {
                    backgroundColor: colors.glassBackground,
                    borderColor: colors.glassBorder,
                    borderRadius: colors.radius,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push({ pathname: "/(tabs)/search", params: { product: cat.name } });
                }}
              >
                <Ionicons name={cat.icon} size={24} color={cat.color} />
                <Text style={[styles.catName, { color: colors.foreground }]}>{cat.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 0 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  logo: { fontSize: 30, fontWeight: "800" as const, letterSpacing: -0.8 },
  logoSub: { fontSize: 13, marginTop: 2 },
  headerBadges: { flexDirection: "row", alignItems: "center", gap: 6 },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  aiBadgeText: { fontSize: 11, fontWeight: "600" as const },
  demoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  demoBadgeText: { fontSize: 10, fontWeight: "600" as const },
  demoCallout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: "rgba(251,146,60,0.04)",
  },
  demoCalloutText: { fontSize: 12, flex: 1, lineHeight: 16 },
  heroSearch: {
    marginHorizontal: 16,
    marginBottom: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderWidth: 1,
  },
  heroText: { flex: 1, fontSize: 15 },
  searchPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
  },
  searchPillText: { fontSize: 13, fontWeight: "700" as const },
  section: { marginBottom: 28 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700" as const, letterSpacing: -0.3 },
  hList: { paddingLeft: 20 },
  recentList: { paddingHorizontal: 16, gap: 8 },
  recentInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
  },
  recentText: { flex: 1 },
  recentProduct: { fontSize: 14, fontWeight: "600" as const },
  recentLocation: { fontSize: 12, marginTop: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 10 },
  catCard: {
    width: "22%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
  },
  catName: { fontSize: 10, fontWeight: "500" as const, textAlign: "center" },
});

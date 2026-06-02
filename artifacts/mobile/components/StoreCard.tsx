import React from "react";
import { View, Text, StyleSheet, Pressable, Linking, Alert, Platform } from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { GlassCard } from "./GlassCard";
import { useColors } from "@/hooks/useColors";
import { StoreResult } from "@/types";
import { useApp } from "@/context/AppContext";

interface StoreCardProps {
  item: StoreResult;
}

export function StoreCard({ item }: StoreCardProps) {
  const colors = useColors();
  const { saveItem, removeSavedItem, isSaved } = useApp();
  const saved = isSaved(item.id);

  function handleSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (saved) {
      removeSavedItem(item.id);
    } else {
      saveItem({
        id: item.id,
        storeName: item.storeName,
        productName: item.productName,
        price: item.price,
        currency: item.currency,
        website: item.website,
        storeType: item.storeType,
        savedAt: Date.now(),
      });
    }
  }

  function handleBuy() {
    if (item.website) {
      Linking.openURL(item.website);
    } else {
      Alert.alert("No website available for this store");
    }
  }

  function handleDirections() {
    const address = item.address;
    if (!address) return;

    // Use AI-provided map URL if available, otherwise build platform-specific URL
    const encoded = encodeURIComponent(address);

    if (Platform.OS === "ios") {
      // Apple Maps native deep link — always available on iOS
      const mapsUrl = `maps://?daddr=${encoded}`;
      Linking.openURL(mapsUrl).catch(() => {
        // Fallback to Google Maps web
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encoded}`);
      });
    } else if (Platform.OS === "android") {
      // Android geo: URI — opens Google Maps or any navigation app
      const geoUrl = `geo:0,0?q=${encoded}`;
      Linking.openURL(geoUrl).catch(() => {
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encoded}`);
      });
    } else {
      // Web — open Google Maps in a new tab
      const webUrl = item.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${encoded}`;
      Linking.openURL(webUrl);
    }
  }

  const isOnline = item.storeType === "online";

  return (
    <GlassCard style={styles.card} noPad>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor: isOnline
                  ? "rgba(59,130,246,0.12)"
                  : "rgba(34,197,94,0.12)",
              },
            ]}
          >
            <Ionicons
              name={isOnline ? "globe-outline" : "storefront-outline"}
              size={11}
              color={isOnline ? colors.accent : colors.primary}
            />
            <Text
              style={[
                styles.badgeText,
                { color: isOnline ? colors.accent : colors.primary },
              ]}
            >
              {isOnline ? "Online" : "Physical"}
            </Text>
          </View>
          {!isOnline && item.distance && (
            <View style={[styles.distBadge, { backgroundColor: "rgba(255,255,255,0.06)" }]}>
              <Ionicons name="navigate" size={10} color={colors.primary} />
              <Text style={[styles.distText, { color: colors.primary }]}>{item.distance}</Text>
            </View>
          )}
        </View>
        <Pressable onPress={handleSave} hitSlop={10}>
          <Ionicons
            name={saved ? "bookmark" : "bookmark-outline"}
            size={20}
            color={saved ? colors.primary : colors.mutedForeground}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text style={[styles.storeName, { color: colors.foreground }]} numberOfLines={1}>
          {item.storeName}
        </Text>
        <Text style={[styles.productName, { color: colors.mutedForeground }]} numberOfLines={2}>
          {item.productName}
        </Text>

        <View style={styles.metaRow}>
          {item.price != null ? (
            <Text style={[styles.price, { color: colors.accent }]}>
              {item.currency ?? "$"}{item.price.toLocaleString()}
            </Text>
          ) : (
            <Text style={[styles.price, { color: colors.mutedForeground }]}>Price N/A</Text>
          )}
          {item.rating != null && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color={colors.warning} />
              <Text style={[styles.ratingText, { color: colors.foreground }]}>
                {item.rating.toFixed(1)}
              </Text>
              {item.reviewCount != null && (
                <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
                  ({item.reviewCount.toLocaleString()})
                </Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.chips}>
          {item.deliveryTime && (
            <View style={styles.chip}>
              <Feather name="clock" size={12} color={colors.mutedForeground} />
              <Text style={[styles.chipText, { color: colors.mutedForeground }]}>
                {item.deliveryTime}
              </Text>
            </View>
          )}
          {item.inStock != null && (
            <View style={styles.chip}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: item.inStock ? colors.success : colors.destructive },
                ]}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: item.inStock ? colors.success : colors.destructive },
                ]}
              >
                {item.inStock ? "In Stock" : "Out of Stock"}
              </Text>
            </View>
          )}
          {item.address && !isOnline && (
            <View style={styles.chip}>
              <Ionicons name="location-outline" size={12} color={colors.mutedForeground} />
              <Text style={[styles.chipText, { color: colors.mutedForeground }]} numberOfLines={1}>
                {item.address}
              </Text>
            </View>
          )}
        </View>

        {item.description && (
          <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        {!isOnline && item.address && (
          <Pressable
            style={[styles.actionBtn, { borderColor: colors.border }]}
            onPress={handleDirections}
          >
            <Ionicons name="navigate-outline" size={14} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.primary }]}>Directions</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.buyBtn, { backgroundColor: colors.primary }]}
          onPress={handleBuy}
        >
          <Ionicons name="cart-outline" size={15} color="#fff" />
          <Text style={styles.buyText}>{isOnline ? "Buy Online" : "Visit Store"}</Text>
        </Pressable>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    paddingBottom: 0,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  distBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  distText: { fontSize: 11, fontWeight: "700" as const },
  badgeText: { fontSize: 11, fontWeight: "600" as const },
  body: { padding: 14, paddingTop: 10, gap: 7 },
  storeName: { fontSize: 17, fontWeight: "700" as const, letterSpacing: -0.3 },
  productName: { fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 2 },
  price: { fontSize: 22, fontWeight: "800" as const, letterSpacing: -0.5 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 13, fontWeight: "600" as const },
  reviewCount: { fontSize: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 2 },
  chip: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 1 },
  chipText: { fontSize: 12, flexShrink: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  description: { fontSize: 12, lineHeight: 17, marginTop: 2 },
  footer: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    alignItems: "center",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  actionText: { fontSize: 13, fontWeight: "600" as const },
  buyBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 11,
    borderRadius: 20,
  },
  buyText: { color: "#fff", fontSize: 14, fontWeight: "600" as const },
});

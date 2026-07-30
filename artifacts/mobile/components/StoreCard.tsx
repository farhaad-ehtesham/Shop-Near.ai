import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Linking, Alert, Platform, Image } from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { GlassCard } from "./GlassCard";
import { useColors } from "@/hooks/useColors";
import { StoreResult, RetailerType } from "@/types";
import { useApp } from "@/context/AppContext";

interface StoreCardProps {
  item: StoreResult;
}

const RETAILER_META: Record<
  RetailerType,
  { label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }
> = {
  official: {
    label: "Official store",
    icon: "checkmark-circle",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.12)",
  },
  authorized_reseller: {
    label: "Authorized reseller",
    icon: "shield-checkmark",
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
  },
  multi_brand: {
    label: "Multi-brand retailer",
    icon: "pricetags",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.12)",
  },
  marketplace: {
    label: "Marketplace",
    icon: "cart",
    color: "#fb923c",
    bg: "rgba(251,146,60,0.12)",
  },
};

export function StoreCard({ item }: StoreCardProps) {
  const colors = useColors();
  const { saveItem, removeSavedItem, isSaved } = useApp();
  const saved = isSaved(item.id);
  const [imgError, setImgError] = useState(false);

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
    const encoded = encodeURIComponent(address);
    const osmUrl = item.mapUrl ?? `https://www.openstreetmap.org/search?query=${encoded}`;
    if (Platform.OS === "ios") {
      Linking.openURL(`maps://?daddr=${encoded}`).catch(() =>
        Linking.openURL(osmUrl)
      );
    } else if (Platform.OS === "android") {
      Linking.openURL(`geo:0,0?q=${encoded}`).catch(() =>
        Linking.openURL(osmUrl)
      );
    } else {
      Linking.openURL(osmUrl);
    }
  }

  const isOnline = item.storeType === "online";
  const showImage = !!(item.imageUrl);
  const retailer = item.retailerType ? RETAILER_META[item.retailerType] : null;

  return (
    <GlassCard style={styles.card} noPad>
      {/* Product image strip */}
      <View style={[styles.imageStrip, { backgroundColor: "rgba(255,255,255,0.04)", borderBottomColor: colors.border }]}>
        {showImage && !imgError ? (
          <Image
            source={{ uri: item.imageUrl! }}
            style={styles.productImage}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={[styles.imgPlaceholder, { backgroundColor: "rgba(255,255,255,0.04)" }]}>
            <Ionicons name="image-outline" size={24} color={colors.mutedForeground} />
            <Text style={[styles.imgPlaceholderText, { color: colors.mutedForeground }]}>
              Picture not available
            </Text>
          </View>
        )}

        {/* Bookmark overlay */}
        <Pressable onPress={handleSave} style={styles.bookmarkBtn} hitSlop={10}>
          <View style={[styles.bookmarkBg, { backgroundColor: "rgba(0,0,0,0.55)" }]}>
            <Ionicons
              name={saved ? "bookmark" : "bookmark-outline"}
              size={18}
              color={saved ? colors.warning : "#fff"}
            />
          </View>
        </Pressable>
      </View>

      {/* Badges row */}
      <View style={styles.badgeRow}>
        {retailer && (
          <View style={[styles.typeBadge, { backgroundColor: retailer.bg }]}>
            <Ionicons name={retailer.icon} size={11} color={retailer.color} />
            <Text style={[styles.badgeText, { color: retailer.color }]}>
              {retailer.label}
            </Text>
          </View>
        )}
        <View
          style={[
            styles.typeBadge,
            {
              backgroundColor: isOnline
                ? "rgba(59,130,246,0.12)"
                : "rgba(255,255,255,0.07)",
            },
          ]}
        >
          <Ionicons
            name={isOnline ? "globe-outline" : "storefront-outline"}
            size={11}
            color={isOnline ? colors.accent : colors.mutedForeground}
          />
          <Text
            style={[
              styles.badgeText,
              { color: isOnline ? colors.accent : colors.mutedForeground },
            ]}
          >
            {isOnline ? "Online" : "Physical"}
          </Text>
        </View>
        {!isOnline && (
          <View style={[styles.distBadge, { backgroundColor: item.distance ? "rgba(34,197,94,0.1)" : "rgba(255,255,255,0.05)" }]}>
            <Ionicons name="navigate" size={10} color={item.distance ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.distText, { color: item.distance ? colors.primary : colors.mutedForeground }]}>
              {item.distance ?? "Distance N/A"}
            </Text>
          </View>
        )}
        {item.inStock != null && (
          <View style={styles.stockChip}>
            <View
              style={[
                styles.dot,
                { backgroundColor: item.inStock ? "#22c55e" : colors.destructive },
              ]}
            />
            <Text
              style={[
                styles.stockText,
                { color: item.inStock ? "#22c55e" : colors.destructive },
              ]}
            >
              {item.inStock ? "In Stock" : "Out of Stock"}
            </Text>
          </View>
        )}
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={[styles.storeName, { color: colors.foreground }]} numberOfLines={1}>
          {item.storeName}
        </Text>
        <Text style={[styles.productName, { color: colors.mutedForeground }]} numberOfLines={2}>
          {item.productName}
        </Text>

        <View style={styles.metaRow}>
          {item.price != null ? (
            <Text style={[styles.price, { color: colors.foreground }]}>
              {item.currency ?? "$"}{item.price.toLocaleString()}
            </Text>
          ) : (
            <Text style={[styles.price, { color: colors.mutedForeground }]}>Price N/A</Text>
          )}
          {item.rating != null && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color="#fbbf24" />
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

        {item.deliveryTime && (
          <View style={styles.deliveryChip}>
            <Feather name="clock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.chipText, { color: colors.mutedForeground }]}>
              {item.deliveryTime}
            </Text>
          </View>
        )}

        {item.address && !isOnline && (
          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={12} color={colors.mutedForeground} />
            <Text style={[styles.chipText, { color: colors.mutedForeground, flex: 1 }]} numberOfLines={1}>
              {item.address}
            </Text>
          </View>
        )}

        {item.description && (
          <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}
      </View>

      {/* Footer actions */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        {!isOnline && item.address && (
          <Pressable
            style={[styles.actionBtn, { borderColor: colors.border }]}
            onPress={handleDirections}
          >
            <Ionicons name="navigate-outline" size={14} color={colors.mutedForeground} />
            <Text style={[styles.actionText, { color: colors.mutedForeground }]}>Directions</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.buyBtn, { backgroundColor: colors.foreground }]}
          onPress={handleBuy}
        >
          <Ionicons name="cart-outline" size={15} color={colors.background} />
          <Text style={[styles.buyText, { color: colors.background }]}>
            {isOnline ? "Buy Online" : "Visit Store"}
          </Text>
        </Pressable>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12 },

  // Image
  imageStrip: {
    height: 160,
    borderBottomWidth: 1,
    overflow: "hidden",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    position: "relative",
  },
  productImage: { width: "100%", height: "100%" },
  imgPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  imgPlaceholderText: { fontSize: 12 },
  bookmarkBtn: { position: "absolute", top: 10, right: 10 },
  bookmarkBg: { padding: 7, borderRadius: 20 },

  // Badges
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 12,
    flexWrap: "wrap",
  },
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
  stockChip: { flexDirection: "row", alignItems: "center", gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  stockText: { fontSize: 11, fontWeight: "600" as const },
  distText: { fontSize: 11, fontWeight: "700" as const },
  badgeText: { fontSize: 11, fontWeight: "600" as const },

  // Body
  body: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4, gap: 6 },
  storeName: { fontSize: 17, fontWeight: "700" as const, letterSpacing: -0.3 },
  productName: { fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 2 },
  price: { fontSize: 22, fontWeight: "800" as const, letterSpacing: -0.5 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 13, fontWeight: "600" as const },
  reviewCount: { fontSize: 12 },
  deliveryChip: { flexDirection: "row", alignItems: "center", gap: 4 },
  addressRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  chipText: { fontSize: 12 },
  description: { fontSize: 12, lineHeight: 17, marginTop: 2 },

  // Footer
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
  actionText: { fontSize: 13, fontWeight: "500" as const },
  buyBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 11,
    borderRadius: 20,
  },
  buyText: { fontSize: 14, fontWeight: "600" as const },
});

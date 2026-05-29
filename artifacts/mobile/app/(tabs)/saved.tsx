import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Linking,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { GlassCard } from "@/components/GlassCard";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

export default function SavedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { savedItems, removeSavedItem } = useApp();

  return (
    <AnimatedBackground>
      <View
        style={[
          styles.container,
          { paddingTop: isWeb ? 67 : insets.top },
        ]}
      >
        <View
          style={[styles.header, { borderBottomColor: colors.border }]}
        >
          <Text style={[styles.title, { color: colors.foreground }]}>
            Saved Items
          </Text>
          {savedItems.length > 0 && (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: "rgba(59,130,246,0.15)",
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                {savedItems.length}
              </Text>
            </View>
          )}
        </View>

        {savedItems.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="bookmark-outline"
              size={60}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Nothing saved yet
            </Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Tap the bookmark icon on any store card to save it here
            </Text>
          </View>
        ) : (
          <FlatList
            data={savedItems}
            keyExtractor={(i) => i.id}
            contentContainerStyle={[
              styles.list,
              {
                paddingBottom: isWeb ? 34 : insets.bottom + 90,
              },
            ]}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <GlassCard noPad>
                <View style={styles.itemRow}>
                  <View
                    style={[
                      styles.typeIcon,
                      {
                        backgroundColor:
                          item.storeType === "online"
                            ? "rgba(34,197,94,0.12)"
                            : "rgba(59,130,246,0.12)",
                        borderRadius: 12,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        item.storeType === "online"
                          ? "globe-outline"
                          : "storefront-outline"
                      }
                      size={20}
                      color={
                        item.storeType === "online"
                          ? colors.success
                          : colors.primary
                      }
                    />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text
                      style={[
                        styles.itemStore,
                        { color: colors.foreground },
                      ]}
                    >
                      {item.storeName}
                    </Text>
                    <Text
                      style={[
                        styles.itemProduct,
                        { color: colors.mutedForeground },
                      ]}
                      numberOfLines={1}
                    >
                      {item.productName}
                    </Text>
                    {item.price != null && (
                      <Text
                        style={[styles.itemPrice, { color: colors.accent }]}
                      >
                        {item.currency ?? "$"}
                        {item.price.toLocaleString()}
                      </Text>
                    )}
                  </View>
                  <View style={styles.itemActions}>
                    {item.website && (
                      <Pressable
                        onPress={() => Linking.openURL(item.website!)}
                        hitSlop={10}
                      >
                        <Ionicons
                          name="open-outline"
                          size={20}
                          color={colors.primary}
                        />
                      </Pressable>
                    )}
                    <Pressable
                      onPress={() => removeSavedItem(item.id)}
                      hitSlop={10}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={colors.mutedForeground}
                      />
                    </Pressable>
                  </View>
                </View>
              </GlassCard>
            )}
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
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 26, fontWeight: "800" as const, letterSpacing: -0.5 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeText: { fontSize: 13, fontWeight: "700" as const },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 20, fontWeight: "700" as const },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  list: { padding: 16, gap: 10 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  typeIcon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  itemInfo: { flex: 1, gap: 3 },
  itemStore: { fontSize: 15, fontWeight: "600" as const },
  itemProduct: { fontSize: 13 },
  itemPrice: { fontSize: 15, fontWeight: "700" as const, marginTop: 2 },
  itemActions: { flexDirection: "row", gap: 14, alignItems: "center" },
});

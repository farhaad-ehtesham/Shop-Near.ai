import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface TrendingCardProps {
  name: string;
  category: string;
  searches: string;
  onPress: () => void;
}

export function TrendingCard({ name, category, searches, onPress }: TrendingCardProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.glassBackground,
          borderColor: colors.glassBorder,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: "rgba(220,38,38,0.18)" },
        ]}
      >
        <MaterialCommunityIcons
          name="trending-up"
          size={18}
          color={colors.primary}
        />
      </View>
      <Text
        style={[styles.name, { color: colors.foreground }]}
        numberOfLines={2}
      >
        {name}
      </Text>
      <Text style={[styles.category, { color: colors.primary }]}>
        {category}
      </Text>
      <View style={styles.searchRow}>
        <MaterialCommunityIcons
          name="magnify"
          size={11}
          color={colors.mutedForeground}
        />
        <Text style={[styles.searches, { color: colors.mutedForeground }]}>
          {searches}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 130,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    marginRight: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  name: { fontSize: 13, fontWeight: "600" as const, lineHeight: 17 },
  category: { fontSize: 11, fontWeight: "500" as const },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  searches: { fontSize: 11 },
});

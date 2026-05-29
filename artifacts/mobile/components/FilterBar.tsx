import React from "react";
import { ScrollView, Pressable, Text, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";
import { FilterType, FILTER_OPTIONS } from "@/types";

interface FilterBarProps {
  selected: FilterType[];
  onToggle: (filter: FilterType) => void;
}

export function FilterBar({ selected, onToggle }: FilterBarProps) {
  const colors = useColors();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {FILTER_OPTIONS.map((opt) => {
        const active = selected.includes(opt.key);
        return (
          <Pressable
            key={opt.key}
            onPress={() => onToggle(opt.key)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.glassBackground,
                borderColor: active ? colors.primary : colors.glassBorder,
                borderRadius: 20,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: active ? "#fff" : colors.mutedForeground },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  label: { fontSize: 13, fontWeight: "500" as const },
});

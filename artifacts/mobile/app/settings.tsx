import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { router, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { GlassCard } from "@/components/GlassCard";
import { useColors } from "@/hooks/useColors";
import { useThemeContext, ThemeMode } from "@/context/ThemeContext";

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  sub: string;
}[] = [
  {
    value: "system",
    label: "System",
    icon: "phone-portrait-outline",
    sub: "Follow your device's appearance",
  },
  {
    value: "light",
    label: "Light",
    icon: "sunny-outline",
    sub: "Always use the light theme",
  },
  {
    value: "dark",
    label: "Dark",
    icon: "moon-outline",
    sub: "Always use the dark theme",
  },
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { theme, setTheme } = useThemeContext();

  return (
    <AnimatedBackground>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: isWeb ? 64 : insets.top + 12, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Appearance
        </Text>

        <GlassCard style={styles.card}>
          {THEME_OPTIONS.map((opt, idx) => {
            const active = theme === opt.value;
            return (
              <React.Fragment key={opt.value}>
                {idx > 0 && (
                  <View style={[styles.sep, { backgroundColor: colors.border }]} />
                )}
                <Pressable
                  onPress={() => setTheme(opt.value)}
                  style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        backgroundColor: active ? colors.secondary : colors.muted,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={18}
                      color={active ? colors.primary : colors.mutedForeground}
                    />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={[styles.rowLabel, { color: colors.foreground }]}>
                      {opt.label}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>
                      {opt.sub}
                    </Text>
                  </View>
                  <Ionicons
                    name={active ? "radio-button-on" : "radio-button-off"}
                    size={20}
                    color={active ? colors.primary : colors.mutedForeground}
                  />
                </Pressable>
              </React.Fragment>
            );
          })}
        </GlassCard>
      </View>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { width: 36, alignItems: "center" },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "700" as const,
  },
  content: { padding: 20, gap: 8 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
    paddingLeft: 4,
  },
  card: { gap: 0, padding: 0, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: "600" as const },
  rowSub: { fontSize: 12, marginTop: 1 },
  sep: { height: 1, marginLeft: 66 },
});

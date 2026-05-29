import React from "react";
import { StyleSheet, ViewStyle, Pressable, Platform, View } from "react-native";
import { BlurView } from "expo-blur";
import { useColors } from "@/hooks/useColors";

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  noPad?: boolean;
}

export function GlassCard({ children, style, onPress, noPad }: GlassCardProps) {
  const colors = useColors();
  const isIOS = Platform.OS === "ios";

  const inner = (
    <View
      style={[
        styles.card,
        {
          borderColor: colors.glassBorder,
          backgroundColor: isIOS ? "transparent" : colors.card,
          borderRadius: colors.radius,
        },
        !noPad && styles.pad,
        style,
      ]}
    >
      {isIOS && (
        <BlurView
          intensity={15}
          tint="dark"
          style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
        />
      )}
      <View style={styles.inner}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
      >
        {inner}
      </Pressable>
    );
  }
  return inner;
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, overflow: "hidden" },
  pad: { padding: 16 },
  inner: { zIndex: 1 },
});

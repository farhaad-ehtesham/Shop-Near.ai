import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";

const native = Platform.OS !== "web";

export function AnimatedBackground({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  const glow1 = useRef(new Animated.Value(0.3)).current;
  const glow2 = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow1, { toValue: 0.6, duration: 5000, useNativeDriver: native }),
        Animated.timing(glow1, { toValue: 0.3, duration: 5000, useNativeDriver: native }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow2, { toValue: 0.35, duration: 7000, useNativeDriver: native }),
        Animated.timing(glow2, { toValue: 0.1, duration: 7000, useNativeDriver: native }),
      ])
    ).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.gradient1, colors.gradient3, colors.gradient2] as [string, string, string]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Animated.View style={[styles.glow1, { opacity: glow1 }]} />
      <Animated.View style={[styles.glow2, { opacity: glow2 }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glow1: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(46,204,113,0.18)",
    pointerEvents: "none",
  },
  glow2: {
    position: "absolute",
    bottom: 140,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(59,130,246,0.10)",
    pointerEvents: "none",
  },
});

import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export function AnimatedBackground({ children }: { children: React.ReactNode }) {
  const glow1 = useRef(new Animated.Value(0.25)).current;
  const glow2 = useRef(new Animated.Value(0.12)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow1, { toValue: 0.55, duration: 5000, useNativeDriver: true }),
        Animated.timing(glow1, { toValue: 0.25, duration: 5000, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow2, { toValue: 0.4, duration: 7000, useNativeDriver: true }),
        Animated.timing(glow2, { toValue: 0.12, duration: 7000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0d0f14", "#111318", "#0f1520"]}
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
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(59,130,246,0.18)",
    pointerEvents: "none",
  },
  glow2: {
    position: "absolute",
    bottom: 140,
    left: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(34,197,94,0.12)",
    pointerEvents: "none",
  },
});

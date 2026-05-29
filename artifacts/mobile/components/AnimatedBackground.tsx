import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export function AnimatedBackground({ children }: { children: React.ReactNode }) {
  const glow1 = useRef(new Animated.Value(0.3)).current;
  const glow2 = useRef(new Animated.Value(0.15)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow1, {
          toValue: 0.65,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(glow1, {
          toValue: 0.3,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow2, {
          toValue: 0.45,
          duration: 6500,
          useNativeDriver: true,
        }),
        Animated.timing(glow2, {
          toValue: 0.15,
          duration: 6500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#080000", "#140303", "#0c0101"]}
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
    top: -100,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(220, 38, 38, 0.14)",
    pointerEvents: "none",
  },
  glow2: {
    position: "absolute",
    bottom: 120,
    left: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(220, 38, 38, 0.09)",
    pointerEvents: "none",
  },
});

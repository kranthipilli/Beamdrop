import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated, Easing } from "react-native";
import Colors from "@/constants/colors";

interface NfcRippleProps {
  size?: number;
  color?: string;
  rings?: number;
}

function RippleRing({ index, size, color, rings }: { index: number; size: number; color: string; rings: number }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const delay = index * 550;
    const duration = rings * 550;
    const timer = setTimeout(() => {
      Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        })
      ).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] });
  const opacity = progress.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.5, 0.35, 0] });

  return (
    <Animated.View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
          borderWidth: 1.5,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
}

export function NfcRipple({ size = 280, color = Colors.primary, rings = 4 }: NfcRippleProps) {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {Array.from({ length: rings }).map((_, i) => (
        <RippleRing key={i} index={i} size={size} color={color} rings={rings} />
      ))}
      <View
        style={[
          styles.centerDot,
          {
            width: size * 0.18,
            height: size * 0.18,
            borderRadius: size * 0.09,
            backgroundColor: Colors.primaryContainer,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
  },
  centerDot: {
    position: "absolute",
  },
});

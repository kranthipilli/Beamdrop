import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
  interpolate,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { GlowButton } from "@/components/GlowButton";

function Particle({ index }: { index: number }) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  const angle = (index / 8) * Math.PI * 2;
  const distance = 80 + Math.random() * 60;

  useEffect(() => {
    const delay = index * 80;
    opacity.value = withDelay(delay, withSequence(
      withTiming(1, { duration: 300 }),
      withDelay(600, withTiming(0, { duration: 500 }))
    ));
    x.value = withDelay(delay, withTiming(Math.cos(angle) * distance, { duration: 800, easing: Easing.out(Easing.ease) }));
    y.value = withDelay(delay, withTiming(Math.sin(angle) * distance, { duration: 800, easing: Easing.out(Easing.ease) }));
    scale.value = withDelay(delay, withSequence(
      withSpring(1, { damping: 8 }),
      withDelay(400, withTiming(0, { duration: 400 }))
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: scale.value },
    ],
  }));

  const colors = [Colors.primary, Colors.accent, Colors.success, Colors.warning];
  const color = colors[index % colors.length];
  const size = 6 + Math.random() * 6;

  return (
    <Animated.View
      style={[
        styles.particle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        style,
      ]}
    />
  );
}

export default function SuccessScreen() {
  const insets = useSafeAreaInsets();
  const checkScale = useSharedValue(0);
  const ringScale = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const contentOpacity = useSharedValue(0);

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    ringScale.value = withDelay(200, withSpring(1, { damping: 10, stiffness: 100 }));
    checkScale.value = withDelay(500, withSpring(1, { damping: 8, stiffness: 120 }));
    titleOpacity.value = withDelay(800, withTiming(1, { duration: 400 }));
    contentOpacity.value = withDelay(1000, withTiming(1, { duration: 400 }));
  }, []);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: interpolate(ringScale.value, [0, 0.5, 1], [0, 0.8, 1]),
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: interpolate(titleOpacity.value, [0, 1], [20, 0]) }],
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const handleDone = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.dismissAll();
    router.replace("/");
  };

  return (
    <LinearGradient
      colors={[Colors.gradient.start, "#0B1128", Colors.gradient.end]}
      style={styles.container}
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 24,
            paddingBottom: insets.bottom + webBottomInset + 24,
          },
        ]}
      >
        <View style={styles.center}>
          <View style={styles.checkContainer}>
            {Array.from({ length: 12 }).map((_, i) => (
              <Particle key={i} index={i} />
            ))}
            <Animated.View style={[styles.checkRing, ringStyle]}>
              <LinearGradient
                colors={[Colors.primary, Colors.success]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.checkRingGradient}
              />
            </Animated.View>
            <Animated.View style={[styles.checkIcon, checkStyle]}>
              <Ionicons name="checkmark" size={56} color={Colors.text} />
            </Animated.View>
          </View>

          <Animated.View style={titleStyle}>
            <Text style={styles.title}>Transfer Complete</Text>
            <Text style={styles.subtitle}>Files saved successfully</Text>
          </Animated.View>
        </View>

        <Animated.View style={[styles.bottom, contentStyle]}>
          <GlowButton
            title="Done"
            onPress={handleDone}
            icon={<Ionicons name="home" size={20} color={Colors.background} />}
          />
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 40,
  },
  checkContainer: {
    width: 140,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  checkRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    position: "absolute",
  },
  checkRingGradient: {
    flex: 1,
    borderRadius: 60,
  },
  checkIcon: {
    position: "absolute",
  },
  particle: {
    position: "absolute",
  },
  title: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 28,
    color: Colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
  bottom: {
    paddingBottom: 12,
  },
});

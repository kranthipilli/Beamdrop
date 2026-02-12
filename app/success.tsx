import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Animated,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { GlowButton } from "@/components/GlowButton";

function Particle({ index }: { index: number }) {
  const posX = useRef(new Animated.Value(0)).current;
  const posY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;

  const angle = (index / 10) * Math.PI * 2;
  const distance = 70 + Math.random() * 50;

  useEffect(() => {
    const delay = index * 60;
    setTimeout(() => {
      Animated.parallel([
        Animated.sequence([
          Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: false }),
          Animated.delay(500),
          Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: false }),
        ]),
        Animated.timing(posX, { toValue: Math.cos(angle) * distance, duration: 700, useNativeDriver: false }),
        Animated.timing(posY, { toValue: Math.sin(angle) * distance, duration: 700, useNativeDriver: false }),
        Animated.sequence([
          Animated.spring(scale, { toValue: 1, damping: 8, useNativeDriver: false }),
          Animated.delay(300),
          Animated.timing(scale, { toValue: 0, duration: 350, useNativeDriver: false }),
        ]),
      ]).start();
    }, delay);
  }, []);

  const palettes = [Colors.primary, Colors.tertiary, Colors.success, Colors.secondary];
  const color = palettes[index % palettes.length];
  const sz = 5 + Math.random() * 5;

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: sz,
          height: sz,
          borderRadius: sz / 2,
          backgroundColor: color,
          opacity,
          transform: [{ translateX: posX }, { translateY: posY }, { scale }],
        },
      ]}
    />
  );
}

export default function SuccessScreen() {
  const insets = useSafeAreaInsets();

  const ringScale = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    Animated.sequence([
      Animated.delay(200),
      Animated.spring(ringScale, { toValue: 1, damping: 10, stiffness: 100, useNativeDriver: false }),
    ]).start();

    Animated.sequence([
      Animated.delay(450),
      Animated.spring(checkScale, { toValue: 1, damping: 8, stiffness: 120, useNativeDriver: false }),
    ]).start();

    Animated.sequence([
      Animated.delay(700),
      Animated.timing(titleOpacity, { toValue: 1, duration: 350, useNativeDriver: false }),
    ]).start();

    Animated.sequence([
      Animated.delay(900),
      Animated.timing(contentOpacity, { toValue: 1, duration: 350, useNativeDriver: false }),
    ]).start();
  }, []);

  const titleTranslateY = titleOpacity.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  const handleDone = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.dismissAll();
    router.replace("/");
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.surfaceDim }]}>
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
            {Array.from({ length: 10 }).map((_, i) => (
              <Particle key={i} index={i} />
            ))}
            <Animated.View style={[styles.checkRing, { transform: [{ scale: ringScale }] }]} />
            <Animated.View style={[styles.checkIcon, { transform: [{ scale: checkScale }] }]}>
              <Ionicons name="checkmark" size={52} color={Colors.onPrimary} />
            </Animated.View>
          </View>

          <Animated.View style={[styles.textWrap, { opacity: titleOpacity, transform: [{ translateY: titleTranslateY }] }]}>
            <Text style={styles.title}>Transfer Complete</Text>
            <Text style={styles.subtitle}>All files saved successfully</Text>
          </Animated.View>
        </View>

        <Animated.View style={[styles.bottom, { opacity: contentOpacity }]}>
          <GlowButton
            title="Back to Home"
            onPress={handleDone}
            variant="filled"
            icon={<Ionicons name="home" size={20} color={Colors.onPrimary} />}
          />
        </Animated.View>
      </View>
    </View>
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
    gap: 36,
  },
  checkContainer: {
    width: 130,
    height: 130,
    alignItems: "center",
    justifyContent: "center",
  },
  checkRing: {
    width: 110,
    height: 110,
    borderRadius: 38,
    backgroundColor: Colors.primaryContainer,
    position: "absolute",
  },
  checkIcon: {
    position: "absolute",
  },
  particle: {
    position: "absolute",
  },
  textWrap: {
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 26,
    color: Colors.onSurface,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 15,
    color: Colors.onSurfaceVariant,
    textAlign: "center",
  },
  bottom: {
    paddingBottom: 8,
  },
});

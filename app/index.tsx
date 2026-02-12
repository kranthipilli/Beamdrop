import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  interpolate,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { NfcRipple } from "@/components/NfcRipple";
import { useTransfer } from "@/context/TransferContext";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { transferHistory } = useTransfer();
  const breathe = useSharedValue(0);
  const textPulse = useSharedValue(0);

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    textPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breathe.value, [0, 1], [0.15, 0.35]),
    transform: [{ scale: interpolate(breathe.value, [0, 1], [0.95, 1.05]) }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: interpolate(textPulse.value, [0, 1], [0.5, 0.9]),
  }));

  const handleSend = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/select");
  };

  const handleReceive = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/discovery");
  };

  return (
    <LinearGradient
      colors={[Colors.gradient.start, Colors.gradient.mid, Colors.gradient.end]}
      style={styles.container}
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 16,
            paddingBottom: insets.bottom + webBottomInset + 16,
          },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>BeamDrop</Text>
            <Text style={styles.subtitle}>Instant file sharing</Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/history");
            }}
            style={({ pressed }) => [
              styles.historyButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
            hitSlop={12}
          >
            <Ionicons name="time-outline" size={24} color={Colors.textSecondary} />
            {transferHistory.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{transferHistory.length}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.center}>
          <Animated.View style={[styles.glowCircle, glowStyle]} />
          <NfcRipple size={260} />
          <View style={styles.nfcIcon}>
            <Ionicons name="wifi" size={40} color={Colors.primary} />
          </View>
        </View>

        <View style={styles.bottom}>
          <Animated.Text style={[styles.instruction, textStyle]}>
            Share files instantly
          </Animated.Text>
          <Text style={styles.instructionSub}>
            Select files to send or start receiving
          </Text>

          <View style={styles.actions}>
            <Pressable
              onPress={handleSend}
              style={({ pressed }) => [
                styles.actionButton,
                styles.sendButton,
                { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <View style={styles.actionIcon}>
                <Ionicons name="arrow-up" size={24} color={Colors.background} />
              </View>
              <Text style={styles.actionLabel}>Send</Text>
              <Text style={styles.actionDesc}>Choose files</Text>
            </Pressable>

            <Pressable
              onPress={handleReceive}
              style={({ pressed }) => [
                styles.actionButton,
                styles.receiveButton,
                { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <View style={[styles.actionIcon, { backgroundColor: Colors.accent }]}>
                <Ionicons name="arrow-down" size={24} color={Colors.text} />
              </View>
              <Text style={styles.actionLabel}>Receive</Text>
              <Text style={styles.actionDesc}>Ready to accept</Text>
            </Pressable>
          </View>
        </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 28,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  historyButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 2,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 10,
    color: Colors.background,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  glowCircle: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: Colors.nfcGlow,
  },
  nfcIcon: {
    position: "absolute",
    transform: [{ rotate: "45deg" }],
  },
  bottom: {
    alignItems: "center",
    paddingBottom: 12,
  },
  instruction: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 20,
    color: Colors.text,
    textAlign: "center",
  },
  instructionSub: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
  },
  actions: {
    flexDirection: "row",
    gap: 14,
    width: "100%",
  },
  actionButton: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  sendButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  receiveButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  actionLabel: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 18,
    color: Colors.text,
    marginBottom: 2,
  },
  actionDesc: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
  },
});

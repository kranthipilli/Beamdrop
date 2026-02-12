import React, { useEffect, useState, useRef } from "react";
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
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  interpolate,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { DeviceAvatar } from "@/components/DeviceAvatar";
import { NfcRipple } from "@/components/NfcRipple";
import { GlowButton } from "@/components/GlowButton";
import { useTransfer } from "@/context/TransferContext";
import { formatFileSize, getRandomDeviceName } from "@/lib/utils";

type Phase = "scanning" | "detected" | "preview";

export default function DiscoveryScreen() {
  const insets = useSafeAreaInsets();
  const { selectedFiles, setConnectedDevice, connectedDevice } = useTransfer();
  const [phase, setPhase] = useState<Phase>("scanning");
  const [deviceName] = useState(getRandomDeviceName());
  const scanTimer = useRef<ReturnType<typeof setTimeout>>();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const leftAvatar = useSharedValue(-120);
  const rightAvatar = useSharedValue(120);
  const connectionGlow = useSharedValue(0);
  const cardScale = useSharedValue(0.8);
  const cardOpacity = useSharedValue(0);
  const scanPulse = useSharedValue(0);

  useEffect(() => {
    scanPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    scanTimer.current = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPhase("detected");
      setConnectedDevice(deviceName);

      leftAvatar.value = withTiming(0, { duration: 800, easing: Easing.out(Easing.back(1.2)) });
      rightAvatar.value = withTiming(0, { duration: 800, easing: Easing.out(Easing.back(1.2)) });
      connectionGlow.value = withDelay(
        600,
        withTiming(1, { duration: 500 })
      );

      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setPhase("preview");
        cardScale.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.back(1.3)) });
        cardOpacity.value = withTiming(1, { duration: 300 });
      }, 1500);
    }, 2500 + Math.random() * 1500);

    return () => {
      if (scanTimer.current) clearTimeout(scanTimer.current);
    };
  }, []);

  const leftStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: leftAvatar.value }],
  }));

  const rightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rightAvatar.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: connectionGlow.value,
    transform: [{ scale: interpolate(connectionGlow.value, [0, 1], [0.5, 1]) }],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  const scanStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scanPulse.value, [0, 1], [0.5, 1]),
  }));

  const totalSize = selectedFiles.reduce((sum, f) => sum + f.size, 0);
  const isSending = selectedFiles.length > 0;

  const handleAccept = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.replace("/transfer");
  };

  const handleCancel = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConnectedDevice(null);
    router.back();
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
            paddingTop: insets.top + webTopInset + 8,
            paddingBottom: insets.bottom + webBottomInset + 24,
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={handleCancel}
            hitSlop={12}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name="close" size={26} color={Colors.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.center}>
          {phase === "scanning" && (
            <View style={styles.scanContainer}>
              <NfcRipple size={300} color={Colors.primary} rings={5} />
              <View style={styles.scanCenter}>
                <Ionicons name="wifi" size={36} color={Colors.primary} style={{ transform: [{ rotate: "45deg" }] }} />
              </View>
              <Animated.Text style={[styles.scanText, scanStyle]}>
                Searching for nearby devices...
              </Animated.Text>
              <Text style={styles.scanHint}>
                Keep phones close together
              </Text>
            </View>
          )}

          {(phase === "detected" || phase === "preview") && (
            <View style={styles.detectedContainer}>
              <View style={styles.avatarRow}>
                <Animated.View style={[styles.avatarWrapper, leftStyle]}>
                  <DeviceAvatar size={72} isLocal />
                  <Text style={styles.deviceLabel}>You</Text>
                </Animated.View>

                <Animated.View style={[styles.connectionLine, glowStyle]}>
                  <View style={styles.line} />
                  <Ionicons name="flash" size={20} color={Colors.primary} />
                  <View style={styles.line} />
                </Animated.View>

                <Animated.View style={[styles.avatarWrapper, rightStyle]}>
                  <DeviceAvatar size={72} />
                  <Text style={styles.deviceLabel}>{deviceName}</Text>
                </Animated.View>
              </View>

              {phase === "detected" && (
                <Text style={styles.connectingText}>Connected!</Text>
              )}

              {phase === "preview" && (
                <Animated.View style={[styles.previewCard, cardStyle]}>
                  <Text style={styles.previewTitle}>
                    {isSending ? "Ready to Send" : "Incoming Files"}
                  </Text>

                  <View style={styles.previewInfo}>
                    <View style={styles.previewRow}>
                      <Ionicons name="document" size={18} color={Colors.primary} />
                      <Text style={styles.previewText}>
                        {isSending
                          ? `${selectedFiles.length} file${selectedFiles.length !== 1 ? "s" : ""}`
                          : `${Math.floor(Math.random() * 5) + 1} files`}
                      </Text>
                    </View>
                    <View style={styles.previewRow}>
                      <Ionicons name="resize" size={18} color={Colors.primary} />
                      <Text style={styles.previewText}>
                        {isSending
                          ? formatFileSize(totalSize)
                          : formatFileSize(Math.floor(Math.random() * 50000000) + 1000000)}
                      </Text>
                    </View>
                    <View style={styles.previewRow}>
                      <Ionicons name="shield-checkmark" size={18} color={Colors.success} />
                      <Text style={[styles.previewText, { color: Colors.success }]}>
                        AES-256 Encrypted
                      </Text>
                    </View>
                  </View>

                  <View style={styles.previewActions}>
                    <GlowButton
                      title="Accept"
                      onPress={handleAccept}
                      icon={<Ionicons name="checkmark" size={20} color={Colors.background} />}
                      style={{ flex: 1 }}
                    />
                    <GlowButton
                      title="Decline"
                      onPress={handleCancel}
                      variant="secondary"
                      style={{ flex: 1 }}
                    />
                  </View>
                </Animated.View>
              )}
            </View>
          )}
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
    justifyContent: "flex-end",
    paddingVertical: 8,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scanContainer: {
    alignItems: "center",
    gap: 24,
  },
  scanCenter: {
    position: "absolute",
    top: 130,
  },
  scanText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 16,
    color: Colors.text,
    marginTop: 20,
  },
  scanHint: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  detectedContainer: {
    alignItems: "center",
    width: "100%",
    gap: 32,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 8,
  },
  avatarWrapper: {
    alignItems: "center",
    gap: 8,
  },
  deviceLabel: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  connectionLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  line: {
    width: 20,
    height: 2,
    backgroundColor: Colors.primary,
    borderRadius: 1,
  },
  connectingText: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 20,
    color: Colors.primary,
  },
  previewCard: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  previewTitle: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 20,
    color: Colors.text,
    textAlign: "center",
    marginBottom: 20,
  },
  previewInfo: {
    gap: 14,
    marginBottom: 24,
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.surfaceLight,
    padding: 14,
    borderRadius: 12,
  },
  previewText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 14,
    color: Colors.text,
  },
  previewActions: {
    flexDirection: "row",
    gap: 12,
  },
});

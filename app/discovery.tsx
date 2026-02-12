import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Animated,
  Easing,
} from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  const { selectedFiles, setConnectedDevice } = useTransfer();
  const [phase, setPhase] = useState<Phase>("scanning");
  const [deviceName] = useState(getRandomDeviceName());
  const scanTimer = useRef<ReturnType<typeof setTimeout>>();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const leftPos = useRef(new Animated.Value(-100)).current;
  const rightPos = useRef(new Animated.Value(100)).current;
  const connGlow = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const scanPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanPulse, { toValue: 1, duration: 1300, useNativeDriver: false }),
        Animated.timing(scanPulse, { toValue: 0, duration: 1300, useNativeDriver: false }),
      ])
    ).start();

    scanTimer.current = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPhase("detected");
      setConnectedDevice(deviceName);

      Animated.parallel([
        Animated.spring(leftPos, { toValue: 0, useNativeDriver: false, damping: 12 }),
        Animated.spring(rightPos, { toValue: 0, useNativeDriver: false, damping: 12 }),
      ]).start();

      setTimeout(() => {
        Animated.timing(connGlow, { toValue: 1, duration: 400, useNativeDriver: false }).start();
      }, 400);

      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setPhase("preview");
        Animated.spring(cardAnim, { toValue: 1, useNativeDriver: false, damping: 10 }).start();
      }, 1400);
    }, 2500 + Math.random() * 1500);

    return () => {
      if (scanTimer.current) clearTimeout(scanTimer.current);
    };
  }, []);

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

  const cardScale = cardAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const scanOpacity = scanPulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });

  return (
    <View style={[styles.container, { backgroundColor: Colors.surfaceDim }]}>
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 4,
            paddingBottom: insets.bottom + webBottomInset + 24,
          },
        ]}
      >
        <View style={styles.topBar}>
          <View style={{ width: 40 }} />
          <Text style={styles.headerTitle}>
            {phase === "scanning" ? "Discovering" : "Connected"}
          </Text>
          <Pressable
            onPress={handleCancel}
            hitSlop={12}
            style={({ pressed }) => [styles.closeBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name="close" size={22} color={Colors.onSurfaceVariant} />
          </Pressable>
        </View>

        <View style={styles.center}>
          {phase === "scanning" && (
            <View style={styles.scanContainer}>
              <NfcRipple size={280} color={Colors.primary} rings={5} />
              <View style={styles.scanIcon}>
                <MaterialCommunityIcons name="nfc-search-variant" size={34} color={Colors.onPrimaryContainer} />
              </View>
              <Animated.Text style={[styles.scanText, { opacity: scanOpacity }]}>
                Looking for nearby devices...
              </Animated.Text>
              <Text style={styles.scanHint}>
                Keep phones close together
              </Text>
            </View>
          )}

          {(phase === "detected" || phase === "preview") && (
            <View style={styles.detectedContainer}>
              <View style={styles.avatarRow}>
                <Animated.View style={[styles.avatarWrap, { transform: [{ translateX: leftPos }] }]}>
                  <DeviceAvatar size={68} isLocal />
                  <Text style={styles.deviceLabel}>You</Text>
                </Animated.View>

                <Animated.View style={[styles.connectionDots, { opacity: connGlow }]}>
                  <View style={styles.dot} />
                  <View style={[styles.dot, { backgroundColor: Colors.primary, width: 8, height: 8 }]} />
                  <View style={styles.dot} />
                </Animated.View>

                <Animated.View style={[styles.avatarWrap, { transform: [{ translateX: rightPos }] }]}>
                  <DeviceAvatar size={68} />
                  <Text style={styles.deviceLabel}>{deviceName}</Text>
                </Animated.View>
              </View>

              {phase === "detected" && (
                <View style={styles.connectedChip}>
                  <Ionicons name="flash" size={16} color={Colors.onPrimaryContainer} />
                  <Text style={styles.connectedText}>Connected</Text>
                </View>
              )}

              {phase === "preview" && (
                <Animated.View style={[styles.previewCard, { opacity: cardAnim, transform: [{ scale: cardScale }] }]}>
                  <View style={styles.previewHeader}>
                    <MaterialCommunityIcons name="transfer" size={22} color={Colors.primary} />
                    <Text style={styles.previewTitle}>
                      {isSending ? "Ready to Send" : "Incoming Files"}
                    </Text>
                  </View>

                  <View style={styles.previewDetails}>
                    <View style={styles.detailChip}>
                      <Ionicons name="document" size={16} color={Colors.onSurfaceVariant} />
                      <Text style={styles.detailText}>
                        {isSending
                          ? `${selectedFiles.length} file${selectedFiles.length !== 1 ? "s" : ""}`
                          : `${Math.floor(Math.random() * 5) + 1} files`}
                      </Text>
                    </View>
                    <View style={styles.detailChip}>
                      <Ionicons name="resize" size={16} color={Colors.onSurfaceVariant} />
                      <Text style={styles.detailText}>
                        {isSending
                          ? formatFileSize(totalSize)
                          : formatFileSize(Math.floor(Math.random() * 50000000) + 1000000)}
                      </Text>
                    </View>
                    <View style={[styles.detailChip, { backgroundColor: Colors.successContainer }]}>
                      <Ionicons name="shield-checkmark" size={16} color={Colors.success} />
                      <Text style={[styles.detailText, { color: Colors.success }]}>
                        AES-256
                      </Text>
                    </View>
                  </View>

                  <View style={styles.previewActions}>
                    <GlowButton
                      title="Accept"
                      onPress={handleAccept}
                      variant="filled"
                      icon={<Ionicons name="checkmark" size={20} color={Colors.onPrimary} />}
                      style={{ flex: 1 }}
                    />
                    <GlowButton
                      title="Decline"
                      onPress={handleCancel}
                      variant="outlined"
                      style={{ flex: 1 }}
                    />
                  </View>
                </Animated.View>
              )}
            </View>
          )}
        </View>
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
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  headerTitle: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 18,
    color: Colors.onSurface,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scanContainer: {
    alignItems: "center",
    gap: 20,
  },
  scanIcon: {
    position: "absolute",
    top: 121,
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: Colors.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  scanText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 16,
    color: Colors.onSurface,
    marginTop: 16,
  },
  scanHint: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 13,
    color: Colors.outline,
  },
  detectedContainer: {
    alignItems: "center",
    width: "100%",
    gap: 28,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  avatarWrap: {
    alignItems: "center",
    gap: 8,
  },
  deviceLabel: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  connectionDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.outline,
  },
  connectedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primaryContainer,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  connectedText: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 14,
    color: Colors.onPrimaryContainer,
  },
  previewCard: {
    width: "100%",
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 28,
    padding: 24,
    gap: 20,
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  previewTitle: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 19,
    color: Colors.onSurface,
  },
  previewDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  detailChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.surfaceContainerHigh,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  detailText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  previewActions: {
    flexDirection: "row",
    gap: 12,
  },
});

import React, { useEffect, useRef, useState } from "react";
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
  withRepeat,
  withSequence,
  Easing,
  interpolate,
  runOnJS,
  cancelAnimation,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { ProgressRing } from "@/components/ProgressRing";
import { useTransfer } from "@/context/TransferContext";
import { formatFileSize, generateId } from "@/lib/utils";

export default function TransferScreen() {
  const insets = useSafeAreaInsets();
  const { selectedFiles, connectedDevice, addTransferRecord, clearFiles, setConnectedDevice } = useTransfer();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const progress = useSharedValue(0);
  const [percent, setPercent] = useState(0);
  const [speed, setSpeed] = useState("0 MB/s");
  const [timeLeft, setTimeLeft] = useState("Calculating...");
  const startTime = useRef(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const pulseAnim = useSharedValue(0);

  const totalSize = selectedFiles.length > 0
    ? selectedFiles.reduce((sum, f) => sum + f.size, 0)
    : Math.floor(Math.random() * 50000000) + 5000000;

  const isSending = selectedFiles.length > 0;

  useEffect(() => {
    pulseAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    const duration = 4000 + Math.random() * 3000;
    progress.value = withTiming(1, {
      duration,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime.current;
      const currentProgress = Math.min(elapsed / duration, 1);
      const pct = Math.floor(currentProgress * 100);
      setPercent(pct);

      const transferred = totalSize * currentProgress;
      const speedVal = transferred / (elapsed / 1000);
      setSpeed(formatFileSize(speedVal) + "/s");

      const remaining = elapsed / currentProgress - elapsed;
      if (currentProgress > 0.05) {
        const secs = Math.max(0, Math.ceil(remaining / 1000));
        setTimeLeft(secs > 0 ? `${secs}s remaining` : "Almost done...");
      }

      if (currentProgress >= 1) {
        clearInterval(intervalRef.current);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const record = {
          id: generateId(),
          deviceName: connectedDevice || "Unknown Device",
          files: selectedFiles.length > 0
            ? selectedFiles.map((f) => ({ name: f.name, size: f.size, type: f.type }))
            : [{ name: "received_files.zip", size: totalSize, type: "application/zip" }],
          totalSize,
          timestamp: Date.now(),
          direction: (isSending ? "sent" : "received") as "sent" | "received",
          duration: elapsed,
        };
        addTransferRecord(record);
        clearFiles();

        setTimeout(() => {
          router.replace("/success");
        }, 500);
      }
    }, 50);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      cancelAnimation(pulseAnim);
    };
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulseAnim.value, [0, 1], [0.08, 0.2]),
    transform: [{ scale: interpolate(pulseAnim.value, [0, 1], [0.9, 1.1]) }],
  }));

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
        <Text style={styles.headerText}>
          {isSending ? "Sending" : "Receiving"}
        </Text>
        <Text style={styles.deviceText}>
          {connectedDevice || "Nearby Device"}
        </Text>

        <View style={styles.center}>
          <Animated.View style={[styles.glowBg, pulseStyle]} />

          <ProgressRing progress={progress} size={220} strokeWidth={8}>
            <Text style={styles.percentText}>{percent}%</Text>
            <Text style={styles.speedText}>{speed}</Text>
          </ProgressRing>
        </View>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Ionicons name="speedometer-outline" size={20} color={Colors.primary} />
            <View>
              <Text style={styles.statLabel}>Speed</Text>
              <Text style={styles.statValue}>{speed}</Text>
            </View>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={20} color={Colors.primary} />
            <View>
              <Text style={styles.statLabel}>Time Left</Text>
              <Text style={styles.statValue}>{timeLeft}</Text>
            </View>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Ionicons name="document-outline" size={20} color={Colors.primary} />
            <View>
              <Text style={styles.statLabel}>Size</Text>
              <Text style={styles.statValue}>{formatFileSize(totalSize)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.securityBadge}>
          <Ionicons name="lock-closed" size={14} color={Colors.success} />
          <Text style={styles.securityText}>End-to-end encrypted transfer</Text>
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
    alignItems: "center",
  },
  headerText: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  deviceText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 22,
    color: Colors.text,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  glowBg: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.primary,
  },
  percentText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 48,
    color: Colors.text,
  },
  speedText: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  stats: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  statLabel: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  statValue: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 13,
    color: Colors.text,
  },
  securityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0, 230, 118, 0.1)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  securityText: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: Colors.success,
  },
});

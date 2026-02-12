import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Animated,
  Easing,
} from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { ProgressRing } from "@/components/ProgressRing";
import { useTransfer } from "@/context/TransferContext";
import { formatFileSize, generateId } from "@/lib/utils";
import { useSharedValue, withTiming, Easing as REasing } from "react-native-reanimated";

export default function TransferScreen() {
  const insets = useSafeAreaInsets();
  const { selectedFiles, connectedDevice, addTransferRecord, clearFiles } = useTransfer();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const progress = useSharedValue(0);
  const [percent, setPercent] = useState(0);
  const [speed, setSpeed] = useState("0 MB/s");
  const [timeLeft, setTimeLeft] = useState("Calculating...");
  const startTime = useRef(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const pulseAnim = useRef(new Animated.Value(0)).current;

  const totalSize = selectedFiles.length > 0
    ? selectedFiles.reduce((sum, f) => sum + f.size, 0)
    : Math.floor(Math.random() * 50000000) + 5000000;

  const isSending = selectedFiles.length > 0;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1100, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1100, useNativeDriver: false }),
      ])
    ).start();

    const duration = 4000 + Math.random() * 3000;
    progress.value = withTiming(1, {
      duration,
      easing: REasing.bezier(0.25, 0.1, 0.25, 1),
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
        setTimeLeft(secs > 0 ? `${secs}s left` : "Almost done...");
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
        }, 400);
      }
    }, 50);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const pulseOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.12] });
  const pulseScale = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.12] });

  return (
    <View style={[styles.container, { backgroundColor: Colors.surfaceDim }]}>
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 20,
            paddingBottom: insets.bottom + webBottomInset + 24,
          },
        ]}
      >
        <View style={styles.headerChip}>
          <MaterialCommunityIcons
            name={isSending ? "arrow-up-circle" : "arrow-down-circle"}
            size={20}
            color={Colors.primary}
          />
          <Text style={styles.headerLabel}>{isSending ? "Sending to" : "Receiving from"}</Text>
        </View>
        <Text style={styles.deviceText}>{connectedDevice || "Nearby Device"}</Text>

        <View style={styles.center}>
          <Animated.View
            style={[
              styles.glowBg,
              { opacity: pulseOpacity, transform: [{ scale: pulseScale }] },
            ]}
          />

          <ProgressRing progress={progress} size={230} strokeWidth={10} color={Colors.primary}>
            <Text style={styles.percentText}>{percent}%</Text>
            <Text style={styles.speedLabel}>{speed}</Text>
          </ProgressRing>
        </View>

        <View style={styles.statsCard}>
          <View style={styles.statCol}>
            <Ionicons name="speedometer-outline" size={20} color={Colors.primary} />
            <Text style={styles.statValue}>{speed}</Text>
            <Text style={styles.statLabel}>Speed</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statCol}>
            <Ionicons name="hourglass-outline" size={20} color={Colors.primary} />
            <Text style={styles.statValue}>{timeLeft}</Text>
            <Text style={styles.statLabel}>Remaining</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statCol}>
            <Ionicons name="document-outline" size={20} color={Colors.primary} />
            <Text style={styles.statValue}>{formatFileSize(totalSize)}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        <View style={styles.securityChip}>
          <Ionicons name="lock-closed" size={14} color={Colors.success} />
          <Text style={styles.securityText}>End-to-end encrypted</Text>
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
    paddingHorizontal: 24,
    alignItems: "center",
  },
  headerChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.surfaceContainerHigh,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  headerLabel: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 14,
    color: Colors.onSurfaceVariant,
  },
  deviceText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 22,
    color: Colors.onSurface,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  glowBg: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: Colors.primaryContainer,
  },
  percentText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 48,
    color: Colors.onSurface,
  },
  speedLabel: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 14,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  statsCard: {
    flexDirection: "row",
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 12,
    width: "100%",
    alignItems: "center",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  statCol: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.outlineVariant,
  },
  statValue: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 13,
    color: Colors.onSurface,
    textAlign: "center",
  },
  statLabel: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 11,
    color: Colors.outline,
  },
  securityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.successContainer,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  securityText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 12,
    color: Colors.success,
  },
});

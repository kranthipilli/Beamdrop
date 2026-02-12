import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Animated as RNAnimated,
} from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { NfcRipple } from "@/components/NfcRipple";
import { useTransfer } from "@/context/TransferContext";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { transferHistory } = useTransfer();

  const breatheAnim = useRef(new RNAnimated.Value(0)).current;
  const textAnim = useRef(new RNAnimated.Value(0)).current;

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  useEffect(() => {
    RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(breatheAnim, { toValue: 1, duration: 2200, useNativeDriver: false }),
        RNAnimated.timing(breatheAnim, { toValue: 0, duration: 2200, useNativeDriver: false }),
      ])
    ).start();
    RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(textAnim, { toValue: 1, duration: 1600, useNativeDriver: false }),
        RNAnimated.timing(textAnim, { toValue: 0, duration: 1600, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const glowStyle = {
    opacity: breatheAnim.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.18] }),
    transform: [{ scale: breatheAnim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] }) }],
  };

  const textStyle = {
    opacity: textAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.95] }),
  };

  const handleSend = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/select");
  };

  const handleReceive = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/discovery");
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.surfaceDim }]}>
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 12,
            paddingBottom: insets.bottom + webBottomInset + 20,
          },
        ]}
      >
        <View style={styles.topBar}>
          <View style={styles.titleRow}>
            <MaterialCommunityIcons name="nfc" size={28} color={Colors.primary} />
            <Text style={styles.logo}>BeamDrop</Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/history");
            }}
            style={({ pressed }) => [
              styles.iconBtn,
              { backgroundColor: Colors.surfaceContainerHigh, opacity: pressed ? 0.7 : 1 },
            ]}
            hitSlop={8}
          >
            <Ionicons name="time-outline" size={22} color={Colors.onSurfaceVariant} />
            {transferHistory.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{Math.min(transferHistory.length, 99)}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.center}>
          <RNAnimated.View style={[styles.glowCircle, glowStyle]} />
          <NfcRipple size={250} color={Colors.primary} rings={4} />
          <View style={styles.nfcCenter}>
            <MaterialCommunityIcons name="nfc-variant" size={38} color={Colors.onPrimaryContainer} />
          </View>
        </View>

        <View style={styles.bottom}>
          <RNAnimated.Text style={[styles.instruction, textStyle]}>
            Tap to share
          </RNAnimated.Text>
          <Text style={styles.instructionSub}>
            Select files to send, or start receiving nearby
          </Text>

          <View style={styles.actions}>
            <Pressable
              onPress={handleSend}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: Colors.primaryContainer, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <View style={styles.actionIconWrap}>
                <Ionicons name="arrow-up" size={22} color={Colors.onPrimary} />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={[styles.actionLabel, { color: Colors.onPrimaryContainer }]}>Send</Text>
                <Text style={[styles.actionDesc, { color: Colors.onPrimaryContainer, opacity: 0.7 }]}>Choose files</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleReceive}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: Colors.tertiaryContainer, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: Colors.tertiary }]}>
                <Ionicons name="arrow-down" size={22} color={Colors.onTertiary} />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={[styles.actionLabel, { color: Colors.onTertiaryContainer }]}>Receive</Text>
                <Text style={[styles.actionDesc, { color: Colors.onTertiaryContainer, opacity: 0.7 }]}>Ready to accept</Text>
              </View>
            </Pressable>
          </View>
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
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 24,
    color: Colors.onSurface,
    letterSpacing: -0.3,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: Colors.tertiary,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 9,
    color: Colors.onTertiary,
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
    backgroundColor: Colors.primaryContainer,
  },
  nfcCenter: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: Colors.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  bottom: {
    alignItems: "center",
    paddingBottom: 8,
  },
  instruction: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 22,
    color: Colors.onSurface,
    textAlign: "center",
  },
  instructionSub: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 14,
    color: Colors.onSurfaceVariant,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 24,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  actionCard: {
    flex: 1,
    borderRadius: 28,
    padding: 20,
    alignItems: "flex-start",
    gap: 14,
  },
  actionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextWrap: {
    gap: 2,
  },
  actionLabel: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 17,
  },
  actionDesc: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
  },
});

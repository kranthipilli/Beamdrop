import React from "react";
import { Text, StyleSheet, Pressable, ViewStyle, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

interface GlowButtonProps {
  title: string;
  onPress: () => void;
  variant?: "filled" | "tonal" | "outlined" | "text" | "elevated";
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
  compact?: boolean;
}

export function GlowButton({
  title,
  onPress,
  variant = "filled",
  disabled = false,
  loading = false,
  style,
  icon,
  compact = false,
}: GlowButtonProps) {
  const handlePress = () => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const getColors = () => {
    switch (variant) {
      case "filled":
        return { bg: Colors.primary, text: Colors.onPrimary, border: "transparent" };
      case "tonal":
        return { bg: Colors.secondaryContainer, text: Colors.onSecondaryContainer, border: "transparent" };
      case "outlined":
        return { bg: "transparent", text: Colors.primary, border: Colors.outline };
      case "elevated":
        return { bg: Colors.surfaceContainerHigh, text: Colors.primary, border: "transparent" };
      case "text":
        return { bg: "transparent", text: Colors.primary, border: "transparent" };
      default:
        return { bg: Colors.primary, text: Colors.onPrimary, border: "transparent" };
    }
  };

  const colors = getColors();

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compact,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          borderWidth: variant === "outlined" ? 1.5 : 0,
          opacity: disabled ? 0.38 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
        variant === "elevated" && styles.elevated,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} size="small" />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, { color: colors.text, marginLeft: icon ? 8 : 0 }]}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 28,
    minHeight: 56,
  },
  compact: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    minHeight: 40,
    borderRadius: 20,
  },
  elevated: {
    shadowColor: Colors.scrim,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  text: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 15,
    letterSpacing: 0.2,
  },
});

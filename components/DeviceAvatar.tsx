import React from "react";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface DeviceAvatarProps {
  size?: number;
  isLocal?: boolean;
}

export function DeviceAvatar({ size = 64, isLocal = false }: DeviceAvatarProps) {
  const iconSize = size * 0.45;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size * 0.35,
          backgroundColor: isLocal ? Colors.primaryContainer : Colors.tertiaryContainer,
        },
      ]}
    >
      <Ionicons
        name="phone-portrait"
        size={iconSize}
        color={isLocal ? Colors.onPrimaryContainer : Colors.onTertiaryContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});

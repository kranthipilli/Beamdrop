import React from "react";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface DeviceAvatarProps {
  size?: number;
  isLocal?: boolean;
}

export function DeviceAvatar({ size = 64, isLocal = false }: DeviceAvatarProps) {
  const iconSize = size * 0.5;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: isLocal ? Colors.primary : Colors.accent,
        },
      ]}
    >
      <Ionicons
        name="phone-portrait"
        size={iconSize}
        color={Colors.text}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
});

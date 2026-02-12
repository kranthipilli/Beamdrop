import React from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { formatFileSize, getFileIcon } from "@/lib/utils";
import { SelectedFile } from "@/context/TransferContext";

interface FileCardProps {
  file: SelectedFile;
  onRemove?: () => void;
  showRemove?: boolean;
}

export function FileCard({ file, onRemove, showRemove = true }: FileCardProps) {
  const isImage = file.type?.startsWith("image");

  return (
    <View style={styles.container}>
      {isImage ? (
        <Image source={{ uri: file.uri }} style={styles.thumbnail} />
      ) : (
        <View style={styles.iconContainer}>
          <Ionicons
            name={getFileIcon(file.type || "") as any}
            size={22}
            color={Colors.onPrimaryContainer}
          />
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {file.name}
        </Text>
        <Text style={styles.size}>{formatFileSize(file.size)}</Text>
      </View>
      {showRemove && onRemove && (
        <Pressable
          onPress={onRemove}
          hitSlop={12}
          style={({ pressed }) => [styles.removeBtn, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Ionicons name="close" size={18} color={Colors.onSurfaceVariant} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 20,
    padding: 12,
    marginBottom: 8,
  },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.surfaceContainerHighest,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 14,
    color: Colors.onSurface,
    marginBottom: 2,
  },
  size: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
});

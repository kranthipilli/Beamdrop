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
            size={24}
            color={Colors.primary}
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
        <Pressable onPress={onRemove} hitSlop={12}>
          <Ionicons name="close-circle" size={22} color={Colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.surfaceLight,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.surfaceLight,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 2,
  },
  size: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
});

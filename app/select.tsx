import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Platform,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { FileCard } from "@/components/FileCard";
import { GlowButton } from "@/components/GlowButton";
import { useTransfer, SelectedFile } from "@/context/TransferContext";
import { formatFileSize } from "@/lib/utils";

export default function SelectScreen() {
  const insets = useSafeAreaInsets();
  const { selectedFiles, addFiles, removeFile, clearFiles } = useTransfer();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const totalSize = selectedFiles.reduce((sum, f) => sum + f.size, 0);

  const handlePickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        allowsMultipleSelection: true,
        quality: 1,
      });

      if (!result.canceled && result.assets) {
        const files: SelectedFile[] = result.assets.map((asset) => ({
          uri: asset.uri,
          name: asset.fileName || `file_${Date.now()}`,
          size: asset.fileSize || 0,
          type: asset.type === "video" ? "video/mp4" : "image/jpeg",
          mimeType: asset.mimeType,
        }));
        addFiles(files);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      Alert.alert("Error", "Could not access media library");
    }
  };

  const handlePickDocuments = async () => {
    const fakeDoc: SelectedFile = {
      uri: `doc_${Date.now()}`,
      name: `Document_${Date.now().toString().slice(-4)}.pdf`,
      size: Math.floor(Math.random() * 5000000) + 100000,
      type: "application/pdf",
    };
    addFiles([fakeDoc]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleContinue = () => {
    if (selectedFiles.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/discovery");
  };

  return (
    <LinearGradient
      colors={[Colors.gradient.start, Colors.gradient.mid, Colors.gradient.end]}
      style={styles.container}
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 8,
            paddingBottom: insets.bottom + webBottomInset + 16,
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              clearFiles();
              router.back();
            }}
            hitSlop={12}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.title}>Select Files</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.pickRow}>
          <Pressable
            onPress={handlePickImages}
            style={({ pressed }) => [
              styles.pickButton,
              { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <View style={[styles.pickIcon, { backgroundColor: "rgba(0, 229, 255, 0.15)" }]}>
              <Ionicons name="images" size={26} color={Colors.primary} />
            </View>
            <Text style={styles.pickLabel}>Photos & Videos</Text>
          </Pressable>

          <Pressable
            onPress={handlePickDocuments}
            style={({ pressed }) => [
              styles.pickButton,
              { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <View style={[styles.pickIcon, { backgroundColor: "rgba(124, 77, 255, 0.15)" }]}>
              <Ionicons name="document-text" size={26} color={Colors.accent} />
            </View>
            <Text style={styles.pickLabel}>Documents</Text>
          </Pressable>
        </View>

        {selectedFiles.length > 0 && (
          <View style={styles.summaryBar}>
            <Text style={styles.summaryText}>
              {selectedFiles.length} file{selectedFiles.length !== 1 ? "s" : ""} selected
            </Text>
            <Text style={styles.summarySize}>{formatFileSize(totalSize)}</Text>
          </View>
        )}

        <FlatList
          data={selectedFiles}
          keyExtractor={(item) => item.uri}
          renderItem={({ item }) => (
            <FileCard file={item} onRemove={() => removeFile(item.uri)} />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          scrollEnabled={selectedFiles.length > 0}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="cloud-upload-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No files selected</Text>
              <Text style={styles.emptyDesc}>
                Choose photos, videos, or documents to share
              </Text>
            </View>
          }
        />

        <GlowButton
          title="Continue"
          onPress={handleContinue}
          disabled={selectedFiles.length === 0}
          icon={<Ionicons name="arrow-forward" size={20} color={Colors.background} />}
        />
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
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  title: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 18,
    color: Colors.text,
  },
  pickRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    marginBottom: 20,
  },
  pickButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pickIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  pickLabel: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 13,
    color: Colors.text,
  },
  summaryBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  summaryText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 14,
    color: Colors.text,
  },
  summarySize: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 13,
    color: Colors.primary,
  },
  list: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 16,
    color: Colors.textSecondary,
  },
  emptyDesc: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: "center",
    maxWidth: 220,
  },
});

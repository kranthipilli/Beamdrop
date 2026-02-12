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
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
    <View style={[styles.container, { backgroundColor: Colors.surfaceDim }]}>
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 4,
            paddingBottom: insets.bottom + webBottomInset + 16,
          },
        ]}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              clearFiles();
              router.back();
            }}
            hitSlop={12}
            style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.onSurface} />
          </Pressable>
          <Text style={styles.title}>Select Files</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.pickRow}>
          <Pressable
            onPress={handlePickImages}
            style={({ pressed }) => [
              styles.pickCard,
              { backgroundColor: Colors.primaryContainer, opacity: pressed ? 0.82 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <View style={[styles.pickIconWrap, { backgroundColor: Colors.primary }]}>
              <Ionicons name="images" size={24} color={Colors.onPrimary} />
            </View>
            <Text style={[styles.pickLabel, { color: Colors.onPrimaryContainer }]}>Photos & Videos</Text>
          </Pressable>

          <Pressable
            onPress={handlePickDocuments}
            style={({ pressed }) => [
              styles.pickCard,
              { backgroundColor: Colors.secondaryContainer, opacity: pressed ? 0.82 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <View style={[styles.pickIconWrap, { backgroundColor: Colors.secondary }]}>
              <MaterialCommunityIcons name="file-document-outline" size={24} color={Colors.onSecondary} />
            </View>
            <Text style={[styles.pickLabel, { color: Colors.onSecondaryContainer }]}>Documents</Text>
          </Pressable>
        </View>

        {selectedFiles.length > 0 && (
          <View style={styles.chipRow}>
            <View style={styles.chip}>
              <Ionicons name="layers-outline" size={16} color={Colors.onSurfaceVariant} />
              <Text style={styles.chipText}>
                {selectedFiles.length} file{selectedFiles.length !== 1 ? "s" : ""}
              </Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="analytics-outline" size={16} color={Colors.primary} />
              <Text style={[styles.chipText, { color: Colors.primary }]}>{formatFileSize(totalSize)}</Text>
            </View>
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
              <View style={styles.emptyIconWrap}>
                <Ionicons name="cloud-upload-outline" size={40} color={Colors.onSurfaceVariant} />
              </View>
              <Text style={styles.emptyTitle}>No files selected</Text>
              <Text style={styles.emptyDesc}>
                Pick photos, videos, or documents to share
              </Text>
            </View>
          }
        />

        <GlowButton
          title="Continue"
          onPress={handleContinue}
          disabled={selectedFiles.length === 0}
          variant="filled"
          icon={<Ionicons name="arrow-forward" size={20} color={Colors.onPrimary} />}
        />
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
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 18,
    color: Colors.onSurface,
  },
  pickRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    marginBottom: 20,
  },
  pickCard: {
    flex: 1,
    borderRadius: 24,
    padding: 18,
    alignItems: "center",
    gap: 10,
  },
  pickIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  pickLabel: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 13,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.surfaceContainerHigh,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 13,
    color: Colors.onSurfaceVariant,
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
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 16,
    color: Colors.onSurfaceVariant,
  },
  emptyDesc: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 13,
    color: Colors.outline,
    textAlign: "center",
    maxWidth: 220,
  },
});

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTransfer, TransferRecord } from "@/context/TransferContext";
import { formatFileSize, formatDuration, getTimeAgo } from "@/lib/utils";

function HistoryItem({ item }: { item: TransferRecord }) {
  const isSent = item.direction === "sent";

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View
          style={[
            styles.dirIcon,
            { backgroundColor: isSent ? Colors.primaryContainer : Colors.tertiaryContainer },
          ]}
        >
          <Ionicons
            name={isSent ? "arrow-up" : "arrow-down"}
            size={18}
            color={isSent ? Colors.onPrimaryContainer : Colors.onTertiaryContainer}
          />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardDevice}>{item.deviceName}</Text>
          <Text style={styles.cardTime}>{getTimeAgo(item.timestamp)}</Text>
        </View>
        <View
          style={[
            styles.dirChip,
            { backgroundColor: isSent ? Colors.primaryContainer : Colors.tertiaryContainer },
          ]}
        >
          <Text
            style={[
              styles.dirChipText,
              { color: isSent ? Colors.onPrimaryContainer : Colors.onTertiaryContainer },
            ]}
          >
            {isSent ? "Sent" : "Received"}
          </Text>
        </View>
      </View>

      <View style={styles.cardMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="document-outline" size={14} color={Colors.outline} />
          <Text style={styles.metaText}>
            {item.files.length} file{item.files.length !== 1 ? "s" : ""}
          </Text>
        </View>
        <View style={styles.metaDot} />
        <View style={styles.metaItem}>
          <Ionicons name="resize-outline" size={14} color={Colors.outline} />
          <Text style={styles.metaText}>{formatFileSize(item.totalSize)}</Text>
        </View>
        <View style={styles.metaDot} />
        <View style={styles.metaItem}>
          <Ionicons name="timer-outline" size={14} color={Colors.outline} />
          <Text style={styles.metaText}>{formatDuration(item.duration)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { transferHistory, clearHistory } = useTransfer();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const handleClear = () => {
    Alert.alert(
      "Clear History",
      "Remove all transfer records? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            clearHistory();
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.surfaceDim }]}>
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 4,
            paddingBottom: insets.bottom + webBottomInset,
          },
        ]}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.onSurface} />
          </Pressable>
          <Text style={styles.title}>History</Text>
          {transferHistory.length > 0 ? (
            <Pressable
              onPress={handleClear}
              hitSlop={12}
              style={({ pressed }) => [styles.clearBtn, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Ionicons name="trash-outline" size={20} color={Colors.error} />
            </Pressable>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        <FlatList
          data={transferHistory}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <HistoryItem item={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          scrollEnabled={transferHistory.length > 0}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons name="transfer" size={36} color={Colors.onSurfaceVariant} />
              </View>
              <Text style={styles.emptyTitle}>No transfers yet</Text>
              <Text style={styles.emptyDesc}>
                Your file sharing activity will show up here
              </Text>
            </View>
          }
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
    marginBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.errorContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 18,
    color: Colors.onSurface,
  },
  list: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 20,
    padding: 16,
    marginBottom: 10,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  dirIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cardDevice: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 15,
    color: Colors.onSurface,
  },
  cardTime: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: Colors.outline,
    marginTop: 2,
  },
  dirChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  dirChipText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 11,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.outline,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 120,
    gap: 10,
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
    maxWidth: 240,
  },
});

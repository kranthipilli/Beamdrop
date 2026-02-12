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
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTransfer, TransferRecord } from "@/context/TransferContext";
import { formatFileSize, formatDuration, getTimeAgo } from "@/lib/utils";

function HistoryItem({ item }: { item: TransferRecord }) {
  const isSent = item.direction === "sent";

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.directionIcon, { backgroundColor: isSent ? "rgba(0, 229, 255, 0.12)" : "rgba(124, 77, 255, 0.12)" }]}>
          <Ionicons
            name={isSent ? "arrow-up" : "arrow-down"}
            size={18}
            color={isSent ? Colors.primary : Colors.accent}
          />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardDevice}>{item.deviceName}</Text>
          <Text style={styles.cardTime}>{getTimeAgo(item.timestamp)}</Text>
        </View>
        <View style={styles.cardBadge}>
          <Text style={[styles.badgeText2, { color: isSent ? Colors.primary : Colors.accent }]}>
            {isSent ? "Sent" : "Received"}
          </Text>
        </View>
      </View>

      <View style={styles.cardDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="document-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.detailText}>
            {item.files.length} file{item.files.length !== 1 ? "s" : ""}
          </Text>
        </View>
        <View style={styles.detailDot} />
        <View style={styles.detailItem}>
          <Ionicons name="resize-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.detailText}>{formatFileSize(item.totalSize)}</Text>
        </View>
        <View style={styles.detailDot} />
        <View style={styles.detailItem}>
          <Ionicons name="timer-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.detailText}>{formatDuration(item.duration)}</Text>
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
      "Are you sure you want to clear all transfer history?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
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
    <LinearGradient
      colors={[Colors.gradient.start, Colors.gradient.mid, Colors.gradient.end]}
      style={styles.container}
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + webTopInset + 8,
            paddingBottom: insets.bottom + webBottomInset,
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.title}>History</Text>
          {transferHistory.length > 0 ? (
            <Pressable
              onPress={handleClear}
              hitSlop={12}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Ionicons name="trash-outline" size={22} color={Colors.error} />
            </Pressable>
          ) : (
            <View style={{ width: 24 }} />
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
              <Ionicons name="swap-horizontal-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No transfers yet</Text>
              <Text style={styles.emptyDesc}>
                Your file transfer history will appear here
              </Text>
            </View>
          }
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
    marginBottom: 8,
  },
  title: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 18,
    color: Colors.text,
  },
  list: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  directionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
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
    color: Colors.text,
  },
  cardTime: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  cardBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.surfaceLight,
  },
  badgeText2: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 11,
  },
  cardDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontFamily: "SpaceGrotesk_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  detailDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textMuted,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 120,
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
    maxWidth: 240,
  },
});

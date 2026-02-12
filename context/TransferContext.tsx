import React, { createContext, useContext, useState, useMemo, ReactNode, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface SelectedFile {
  uri: string;
  name: string;
  size: number;
  type: string;
  mimeType?: string;
}

export interface TransferRecord {
  id: string;
  deviceName: string;
  files: { name: string; size: number; type: string }[];
  totalSize: number;
  timestamp: number;
  direction: "sent" | "received";
  duration: number;
}

interface TransferContextValue {
  selectedFiles: SelectedFile[];
  setSelectedFiles: (files: SelectedFile[]) => void;
  addFiles: (files: SelectedFile[]) => void;
  removeFile: (uri: string) => void;
  clearFiles: () => void;
  transferHistory: TransferRecord[];
  addTransferRecord: (record: TransferRecord) => void;
  clearHistory: () => void;
  connectedDevice: string | null;
  setConnectedDevice: (name: string | null) => void;
}

const TransferContext = createContext<TransferContextValue | null>(null);

const HISTORY_KEY = "@beamdrop_history";

export function TransferProvider({ children }: { children: ReactNode }) {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [transferHistory, setTransferHistory] = useState<TransferRecord[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY).then((data) => {
      if (data) {
        try {
          setTransferHistory(JSON.parse(data));
        } catch {}
      }
    });
  }, []);

  const addFiles = useCallback((files: SelectedFile[]) => {
    setSelectedFiles((prev) => [...prev, ...files]);
  }, []);

  const removeFile = useCallback((uri: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.uri !== uri));
  }, []);

  const clearFiles = useCallback(() => {
    setSelectedFiles([]);
  }, []);

  const addTransferRecord = useCallback((record: TransferRecord) => {
    setTransferHistory((prev) => {
      const updated = [record, ...prev].slice(0, 50);
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setTransferHistory([]);
    AsyncStorage.removeItem(HISTORY_KEY);
  }, []);

  const value = useMemo(
    () => ({
      selectedFiles,
      setSelectedFiles,
      addFiles,
      removeFile,
      clearFiles,
      transferHistory,
      addTransferRecord,
      clearHistory,
      connectedDevice,
      setConnectedDevice,
    }),
    [selectedFiles, transferHistory, connectedDevice, addFiles, removeFile, clearFiles, addTransferRecord, clearHistory]
  );

  return (
    <TransferContext.Provider value={value}>{children}</TransferContext.Provider>
  );
}

export function useTransfer() {
  const context = useContext(TransferContext);
  if (!context) {
    throw new Error("useTransfer must be used within a TransferProvider");
  }
  return context;
}

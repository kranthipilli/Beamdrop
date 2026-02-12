export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}m ${remaining}s`;
}

export function getFileIcon(type: string): string {
  if (type.startsWith("image")) return "image";
  if (type.startsWith("video")) return "videocam";
  if (type.includes("pdf")) return "document-text";
  if (type.includes("apk") || type.includes("android")) return "phone-portrait";
  return "document";
}

export function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function getTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

const DEVICE_NAMES = [
  "Galaxy S24",
  "Pixel 8 Pro",
  "OnePlus 12",
  "Samsung A54",
  "Xiaomi 14",
  "Nothing Phone 2",
  "Motorola Edge",
  "Sony Xperia 1",
];

export function getRandomDeviceName(): string {
  return DEVICE_NAMES[Math.floor(Math.random() * DEVICE_NAMES.length)];
}

/**
 * Frontend utility functions
 */

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return Math.round(value * 100) / 100 + " " + sizes[i];
};

export const getFileIcon = (mimeType: string): string => {
  if (mimeType.startsWith("image/")) return "🖼️";
  if (mimeType.startsWith("video/")) return "🎥";
  if (mimeType.startsWith("audio/")) return "🎵";
  if (mimeType.startsWith("application/pdf")) return "📕";
  if (
    mimeType.includes("document") ||
    mimeType.includes("word") ||
    mimeType.includes("text/plain")
  ) {
    return "📄";
  }
  if (
    mimeType.includes("sheet") ||
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel")
  ) {
    return "📊";
  }
  if (
    mimeType.includes("presentation") ||
    mimeType.includes("powerpoint") ||
    mimeType.includes("slides")
  ) {
    return "📽️";
  }
  if (
    mimeType.includes("text") ||
    mimeType.includes("json") ||
    mimeType.includes("xml")
  ) {
    return "📝";
  }
  if (
    mimeType.includes("javascript") ||
    mimeType.includes("typescript") ||
    mimeType.includes("python") ||
    mimeType.includes("java") ||
    mimeType.includes("code") ||
    mimeType.includes("script")
  ) {
    return "💻";
  }
  if (
    mimeType.includes("archive") ||
    mimeType.includes("zip") ||
    mimeType.includes("tar") ||
    mimeType.includes("7z") ||
    mimeType.includes("rar")
  ) {
    return "📦";
  }
  return "📎";
};

export const truncateString = (
  str: string,
  maxLength: number = 30
): string => {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + "...";
};

export const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 300
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn(...args);
    }, delay);
  };
};

export const formatDate = (date: Date | string): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const isMobileDevice = (): boolean => {
  if (typeof window === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

import { useState } from "react";
import { config } from "../config";
import type { ThemeIndex } from "../lib/theme";

export function today() {
  return new Intl.DateTimeFormat("sv", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}
export function daily(themes: ThemeIndex[], date = today()) {
  const available = themes.filter((t) => t.date <= date);
  return (
    available.find((t) => t.date === date) ??
    available[Math.floor(Date.parse(date) / 86400000) % available.length]
  );
}

export function read<T>(key: string, fallback: T): T {
  try {
    const value = JSON.parse(
      localStorage.getItem("ap:" + key) ?? "null",
    ) as T | null;
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem("ap:" + key, JSON.stringify(value));
  } catch {
    window.dispatchEvent(new Event("ap-storage-error"));
  }
}
export function useStored<T>(key: string, initial: T): [T, (next: T) => void] {
  const [data, set] = useState(() => read(key, initial));
  return [
    data,
    (next) => {
      save(key, next);
      set(next);
    },
  ];
}

export type Attempt = {
  id: string;
  date: string;
  title: string;
  score: number;
  total: number;
  seconds: number;
  answers?: number[];
  notes?: string;
};
export function historyLog() {
  return read<Attempt[]>("history", []);
}
export function activity() {
  let previous: string[] = [];
  try {
    const dates: unknown = JSON.parse(
      localStorage.getItem("archpull-activity") ?? "[]",
    );
    if (Array.isArray(dates))
      previous = dates.filter((d): d is string => typeof d === "string");
  } catch {
    previous = [];
  }
  return Array.from(
    new Set([...previous, ...historyLog().map((r) => r.date)]),
  ).sort();
}
export function record(attempt: Attempt) {
  try {
    localStorage.setItem(
      "archpull-activity",
      JSON.stringify(Array.from(new Set([...activity(), attempt.date]))),
    );
  } catch {
    window.dispatchEvent(new Event("ap-storage-error"));
  }
  save("history", [attempt, ...historyLog()].slice(0, config.historyLimit));
}
export function download(file: string, content: string, type = "text/plain") {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = file;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function time(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

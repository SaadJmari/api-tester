"use client";

import { useEffect } from "react";

const STORAGE_KEY = "api-tester-theme";

export default function ThemeToggle() {
  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    const shouldUseDark = savedTheme
      ? savedTheme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", shouldUseDark);
  }, []);

  const toggleTheme = () => {
    const shouldUseDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", shouldUseDark);
    localStorage.setItem(STORAGE_KEY, shouldUseDark ? "dark" : "light");
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-zinc-600 shadow-sm transition hover:border-zinc-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
    >
      <span aria-hidden="true" className="text-sm">◐</span>
      <span>Theme</span>
    </button>
  );
}

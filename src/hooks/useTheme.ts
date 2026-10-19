import { useState, useEffect } from "react";

export type Theme = "light" | "dark";

export function useTheme(): {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
} {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem("ecoquest_theme");
    if (saved === "light" || saved === "dark") return saved;
    // Default to dark mode for rich eco aesthetic
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("ecoquest_theme", theme);
  }, [theme]);

  const toggleTheme = (): void => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const setTheme = (newTheme: Theme): void => {
    setThemeState(newTheme);
  };

  return { theme, toggleTheme, setTheme };
}

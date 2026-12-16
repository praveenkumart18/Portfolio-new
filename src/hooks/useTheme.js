import { useEffect, useState } from "react";

const STORAGE_KEY = "portfolio-theme-frontier";

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const storedTheme = localStorage.getItem(STORAGE_KEY);
      if (storedTheme === "light" || storedTheme === "dark") return storedTheme;
    } catch {
      // Ignore storage access errors
    }
    return "light";
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  };

  return { theme, toggleTheme };
}

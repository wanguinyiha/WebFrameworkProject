import { useEffect, useState } from "react";

const KEY = "ceh_theme";

// Dark mode: the chosen theme is stored in localStorage so it survives
// a page refresh, and applied to <html data-theme="...">.
export default function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem(KEY) || "light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(KEY, theme);
  }, [theme]);

  const toggle = () => setTheme((current) => (current === "light" ? "dark" : "light"));

  return { theme, toggle };
}

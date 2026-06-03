import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

function readInitial(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem("carify-theme") as Theme | null;
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = readInitial();
    setTheme(t);
    applyTheme(t);
    setMounted(true);
  }, []);

  const update = (t: Theme) => {
    setTheme(t);
    applyTheme(t);
    try { window.localStorage.setItem("carify-theme", t); } catch {}
  };
  const toggle = () => update(theme === "dark" ? "light" : "dark");

  return { theme, setTheme: update, toggle, mounted };
}

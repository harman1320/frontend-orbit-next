import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { flushSync } from "react-dom";

const STORAGE_KEY = "orbit-theme";
const ThemeContext = createContext({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.setAttribute("data-bs-theme", theme);
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }) {
  // "dark" on the server; the real value is read from <html> after mount
  // (the inline script in _document.js has already set it before paint).
  const [theme, setThemeState] = useState("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setThemeState(current === "light" ? "light" : "dark");

    // Follow the OS setting until the person picks a theme themselves.
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (event) => {
      let saved = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch (e) {}
      if (saved) return;
      const next = event.matches ? "light" : "dark";
      applyTheme(next);
      setThemeState(next);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const setTheme = useCallback((next, origin) => {
    const root = document.documentElement;
    if (root.getAttribute("data-theme") === next) return;

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {}

    const commit = () => {
      flushSync(() => {
        applyTheme(next);
        setThemeState(next);
      });
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Preferred: circular reveal that grows from the toggle button.
    if (document.startViewTransition && !reduceMotion) {
      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 0;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = document.startViewTransition(commit);

      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 650,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          );
        })
        .catch(() => {});
      return;
    }

    // Fallback: cross-fade colors on every element.
    if (!reduceMotion) root.classList.add("theme-switching");
    commit();
    window.setTimeout(() => root.classList.remove("theme-switching"), 500);
  }, []);

  const toggleTheme = useCallback(
    (origin) => {
      const current = document.documentElement.getAttribute("data-theme");
      setTheme(current === "light" ? "dark" : "light", origin);
    },
    [setTheme],
  );

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

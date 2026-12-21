import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const STORAGE_KEY = "portfolio-theme-frontier";
const THEME_COLORS = {
  light: "#E6E5DA",
  dark: "#0A1230",
};
const TRANSITION_DURATION_MS = 500;
const TRANSITION_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

function getInitialTheme() {
  if (typeof document !== "undefined") {
    const preset = document.documentElement.dataset.theme;
    if (preset === "light" || preset === "dark") return preset;
  }

  try {
    const storedTheme = localStorage.getItem(STORAGE_KEY);
    if (storedTheme === "light" || storedTheme === "dark") return storedTheme;
  } catch {
    // Ignore storage access errors
  }

  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  return "light";
}

function syncThemeColorMeta(theme) {
  if (typeof document === "undefined") return;
  let meta = document.getElementById("theme-color-meta");
  if (!meta) {
    meta = document.querySelector('meta[name="theme-color"]');
  }
  if (!meta) {
    meta = document.createElement("meta");
    meta.id = "theme-color-meta";
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", theme === "dark" ? THEME_COLORS.dark : THEME_COLORS.light);
}

function getToggleOrigin(event) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rect = event?.currentTarget?.getBoundingClientRect?.();

  if (rect && (rect.width > 0 || rect.height > 0)) {
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }

  if (typeof event?.clientX === "number" && typeof event?.clientY === "number") {
    if (event.clientX > 0 || event.clientY > 0) {
      return { x: event.clientX, y: event.clientY };
    }
  }

  return { x: vw / 2, y: vh / 2 };
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);
  const themeRef = useRef(theme);
  const isTransitioningRef = useRef(false);
  const fallbackTimerRef = useRef(null);

  useEffect(() => {
    themeRef.current = theme;
    document.documentElement.dataset.theme = theme;
    syncThemeColorMeta(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
      document.documentElement.classList.remove("theme-transition", "vt-switching");
    };
  }, []);

  const applyTheme = useCallback((next) => {
    themeRef.current = next;
    document.documentElement.dataset.theme = next;
    syncThemeColorMeta(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
    flushSync(() => {
      setTheme(next);
    });
  }, []);

  const runFallbackTransition = useCallback(
    (next) => {
      const root = document.documentElement;
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
      root.classList.add("theme-transition");

      window.requestAnimationFrame(() => {
        applyTheme(next);
      });

      fallbackTimerRef.current = window.setTimeout(() => {
        root.classList.remove("theme-transition");
        isTransitioningRef.current = false;
        fallbackTimerRef.current = null;
      }, TRANSITION_DURATION_MS);
    },
    [applyTheme],
  );

  const toggleTheme = useCallback(
    (event) => {
      if (isTransitioningRef.current) return;

      const current = themeRef.current;
      const next = current === "light" ? "dark" : "light";
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        applyTheme(next);
        return;
      }

      isTransitioningRef.current = true;

      if (typeof document.startViewTransition === "function") {
        const root = document.documentElement;
        const { x, y } = getToggleOrigin(event);
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );

        let cleanedUp = false;
        let safetyTimer = null;
        const cleanup = () => {
          if (cleanedUp) return;
          cleanedUp = true;
          if (safetyTimer !== null) {
            window.clearTimeout(safetyTimer);
            safetyTimer = null;
          }
          root.classList.remove("vt-switching");
          isTransitioningRef.current = false;
        };

        try {
          root.classList.add("vt-switching");
          const transition = document.startViewTransition(() => {
            applyTheme(next);
          });

          safetyTimer = window.setTimeout(cleanup, TRANSITION_DURATION_MS + 250);

          transition.ready
            .then(() => {
              root.animate(
                {
                  clipPath: [
                    `circle(0px at ${x}px ${y}px)`,
                    `circle(${endRadius}px at ${x}px ${y}px)`,
                  ],
                },
                {
                  duration: TRANSITION_DURATION_MS,
                  easing: TRANSITION_EASING,
                  pseudoElement: "::view-transition-new(root)",
                },
              );

              try {
                root.animate(
                  {
                    transform: [
                      next === "dark" ? "rotate(-180deg) scale(0.75)" : "rotate(180deg) scale(0.75)",
                      "rotate(0deg) scale(1)",
                    ],
                  },
                  {
                    duration: 320,
                    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                    pseudoElement: "::view-transition-new(theme-toggle-icon)",
                  },
                );
              } catch {
                // Ignore if toggle icon pseudo-element is unavailable
              }
            })
            .catch(() => {
              // Ignore aborted transition errors
            });

          transition.finished.finally(cleanup);
        } catch {
          cleanup();
          isTransitioningRef.current = true;
          runFallbackTransition(next);
        }
        return;
      }

      runFallbackTransition(next);
    },
    [applyTheme, runFallbackTransition],
  );

  return { theme, toggleTheme };
}

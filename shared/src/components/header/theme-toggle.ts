type ThemeMode = "system" | "light" | "dark";

const THEME_CYCLE: readonly ThemeMode[] = ["system", "light", "dark"];

const MODE_LABELS: Record<ThemeMode, string> = {
  system: "System",
  light: "Hell",
  dark: "Dunkel",
};

function getStoredMode(): ThemeMode {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Ignore storage errors in restricted private-browsing contexts
  }
  return "system";
}

function saveMode(mode: ThemeMode) {
  try {
    if (mode === "system") {
      localStorage.removeItem("theme");
    } else {
      localStorage.setItem("theme", mode);
    }
  } catch {
    // Ignore storage errors in restricted private-browsing contexts
  }
}

function getNextMode(current: ThemeMode): ThemeMode {
  const index = THEME_CYCLE.indexOf(current);
  return THEME_CYCLE[(index + 1) % THEME_CYCLE.length] ?? "system";
}

function setupThemeToggle() {
  const btn = document.querySelector<HTMLButtonElement>("#theme-toggle-btn");
  const statusEl = document.querySelector<HTMLElement>("#theme-status");
  if (!btn) return;

  const root = document.documentElement;
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const applyMode = (mode: ThemeMode, announce = false) => {
    const isDark = mode === "dark" || (mode === "system" && mediaQuery.matches);
    root.dataset.themeMode = mode;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";

    const currentLabel = MODE_LABELS[mode];
    const nextLabel = MODE_LABELS[getNextMode(mode)];
    btn.setAttribute("aria-label", `Farbschema: ${currentLabel} (wechseln zu ${nextLabel})`);
    btn.setAttribute("title", `Farbschema: ${currentLabel} – Klicken für ${nextLabel}`);

    if (announce && statusEl) {
      statusEl.textContent = `Farbschema auf ${currentLabel} umgestellt.`;
    }
  };

  applyMode(getStoredMode());

  btn.addEventListener("click", () => {
    const current = getStoredMode();
    const next = getNextMode(current);
    saveMode(next);
    applyMode(next, true);
  });

  const handleSystemChange = () => {
    if (getStoredMode() === "system") {
      applyMode("system");
    }
  };

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleSystemChange);
  } else {
    mediaQuery.addListener(handleSystemChange);
  }
}

setupThemeToggle();

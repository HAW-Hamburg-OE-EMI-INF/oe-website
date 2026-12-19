type ThemeMode = "system" | "light" | "dark";

const NEXT_MODE: Record<ThemeMode, ThemeMode> = { system: "light", light: "dark", dark: "system" };
const MODE_LABELS: Record<ThemeMode, string> = { system: "System", light: "Hell", dark: "Dunkel" };

function setupThemeToggle() {
  const btn = document.querySelector<HTMLButtonElement>("#theme-toggle-btn");
  const statusEl = document.querySelector<HTMLElement>("#theme-status");
  if (!btn) return;

  // The DOM holds the current mode, so the toggle also works if storage is blocked
  const getMode = () => (document.documentElement.dataset.theme ?? "system") as ThemeMode;

  const updateLabels = () => {
    const current = MODE_LABELS[getMode()];
    const next = MODE_LABELS[NEXT_MODE[getMode()]];
    btn.setAttribute("aria-label", `Farbschema: ${current} (wechseln zu ${next})`);
    btn.title = `Farbschema: ${current} – Klicken für ${next}`;
  };

  btn.addEventListener("click", () => {
    const mode = NEXT_MODE[getMode()];
    try {
      if (mode === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", mode);
    } catch {
      // Storage is blocked: the choice only lasts for this page view
    }
    window.applyTheme(mode);
    updateLabels();
    if (statusEl) statusEl.textContent = `Farbschema auf ${MODE_LABELS[mode]} umgestellt.`;
  });

  window.addEventListener("pageshow", updateLabels);
  updateLabels();
}

setupThemeToggle();

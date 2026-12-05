function setupMobileMenu() {
  const btn = document.querySelector<HTMLButtonElement>("#mobile-menu-btn");
  const menu = document.querySelector<HTMLElement>("#mobile-menu");
  if (!btn || !menu) return;

  const isOpen = () => btn.getAttribute("aria-expanded") === "true";

  const setMenuState = (open: boolean) => {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    menu.setAttribute("data-open", open ? "true" : "false");
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    menu.toggleAttribute("inert", !open);
  };

  btn.addEventListener("click", () => {
    setMenuState(!isOpen());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    setMenuState(false);
    btn.focus();
  });
}

setupMobileMenu();

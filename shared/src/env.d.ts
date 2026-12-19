/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_MAINTENANCE_MODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  /** Defined by the inline script in `layouts/Layout.astro`. */
  applyTheme: (mode: string | null) => void;
}

import sitemap from "@astrojs/sitemap";
import { faculties } from "@oe/shared/data/faculty.js";
import { minifySvgAssets, sharedSvgOptimizer } from "@oe/shared/svg-optimizer";
import { sharedWorkspaceViteConfig } from "@oe/shared/vite-shared";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: faculties.INF.website,
  output: "static",
  experimental: {
    svgOptimizer: sharedSvgOptimizer,
  },
  integrations: [sitemap(), minifySvgAssets()],
  vite: {
    ...sharedWorkspaceViteConfig,
    plugins: [tailwindcss(), ...sharedWorkspaceViteConfig.plugins],
  },
});

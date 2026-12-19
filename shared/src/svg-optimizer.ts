import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { AstroIntegration } from "astro";
import { svgoOptimizer } from "astro/config";

/**
 * Shared SVGO optimizer for both inline SVG components (`experimental.svgOptimizer`)
 * and emitted static `.svg` files in the build output.
 *
 * Disables `inlineStyles` so `<style>` blocks with `@media (prefers-color-scheme: dark)`
 * rules remain intact.
 */
export const sharedSvgOptimizer = svgoOptimizer({
  multipass: true,
  plugins: [
    {
      name: "preset-default",
      params: {
        overrides: {
          inlineStyles: false,
        },
      },
    },
  ],
});

async function findSvgFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return findSvgFiles(fullPath);
      }
      return entry.isFile() && entry.name.endsWith(".svg") ? [fullPath] : [];
    }),
  );
  return files.flat();
}

/**
 * Astro integration that minifies all `.svg` files emitted into the build output
 * using `sharedSvgOptimizer`, keeping source SVGs pretty-printed in the repository.
 */
export function minifySvgAssets(): AstroIntegration {
  return {
    name: "minify-svg-assets",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const svgFiles = await findSvgFiles(outDir);

        await Promise.all(
          svgFiles.map(async (filePath) => {
            const source = await fs.readFile(filePath, "utf8");
            const optimized = await sharedSvgOptimizer.optimize(source, filePath);
            await fs.writeFile(filePath, optimized, "utf8");
          }),
        );

        logger.info(`Minified ${svgFiles.length} SVG asset(s) in build output.`);
      },
    },
  };
}

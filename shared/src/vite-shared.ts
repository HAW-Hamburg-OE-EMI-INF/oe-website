import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sharedSrcDir = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)));

// Bundle `@material/material-color-utilities` via Vite so its extensionless
// relative ESM imports resolve cleanly in SSR/build (upstream issue #195).
const ssrNoExternalPackages = ["@oe/shared", "@material/material-color-utilities"];

/**
 * Watches the real `@oe/shared/src` directory in Vite's dev server so edits to
 * shared files trigger HMR without going through `node_modules`.
 */
function watchSharedWorkspacePlugin() {
  return {
    name: "watch-shared-workspace",
    configureServer(server: { watcher: { add: (paths: string) => void } }) {
      server.watcher.add(sharedSrcDir);
    },
  };
}

/**
 * Mirrors `ssr.noExternal` into Astro 7's dedicated `prerender` environment
 * so static route generation bundles the same packages as SSR.
 */
function prerenderNoExternalPlugin() {
  return {
    name: "prerender-no-external",
    configEnvironment(environmentName: string) {
      if (environmentName === "prerender") {
        return {
          resolve: {
            noExternal: ssrNoExternalPackages,
          },
        };
      }
      return undefined;
    },
  };
}

/**
 * Shared Vite configuration for Astro workspace apps consuming `@oe/shared`.
 */
export const sharedWorkspaceViteConfig = {
  plugins: [watchSharedWorkspacePlugin(), prerenderNoExternalPlugin()],
  resolve: {
    alias: [
      {
        find: /^@oe\/shared\/types$/,
        replacement: path.join(sharedSrcDir, "types/types.ts"),
      },
      {
        find: /^@oe\/shared\/(.*)$/,
        replacement: `${sharedSrcDir}/$1`,
      },
    ],
  },
  optimizeDeps: {
    exclude: ["@oe/shared"],
  },
  ssr: {
    noExternal: ssrNoExternalPackages,
  },
};

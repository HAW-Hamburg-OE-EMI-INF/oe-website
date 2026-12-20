import {
  argbFromHex,
  type DynamicColor,
  DynamicScheme,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  TonalPalette,
  Variant,
} from "@material/material-color-utilities";
import plugin from "tailwindcss/plugin";

/** Default HAW Hamburg OE blue seed color for Material Design 3 theme generation. */
export const DEFAULT_THEME_SEED_COLOR = "#003180";

export interface M3ThemePluginOptions {
  /** Seed color in hex format (e.g. `#003180`). */
  seed?: string;
  /** Material contrast level between `-1.0` and `1.0` (default `0.0`). */
  contrast?: number;
}

const dynamicColors = new MaterialDynamicColors();

const colorRoles: readonly DynamicColor[] = [
  ...dynamicColors.allColors,
  dynamicColors.surfaceVariant(),
  dynamicColors.shadow(),
  dynamicColors.scrim(),
];

function roleName(role: DynamicColor): string {
  return role.name.replaceAll("_", "-");
}

function buildM3ColorVariables(
  seedHex: string = DEFAULT_THEME_SEED_COLOR,
  contrastLevel = 0.0,
): Record<string, string> {
  const sourceColor = Hct.fromInt(argbFromHex(seedHex));
  const primaryPalette = TonalPalette.fromHueAndChroma(sourceColor.hue, sourceColor.chroma);

  const lightScheme = new DynamicScheme({
    sourceColorHct: sourceColor,
    variant: Variant.TONAL_SPOT,
    contrastLevel,
    isDark: false,
    primaryPalette,
  });
  const darkScheme = new DynamicScheme({
    sourceColorHct: sourceColor,
    variant: Variant.TONAL_SPOT,
    contrastLevel,
    isDark: true,
    primaryPalette,
  });

  const vars: Record<string, string> = {};
  for (const role of colorRoles) {
    const lightHex = hexFromArgb(role.getArgb(lightScheme));
    const darkHex = hexFromArgb(role.getArgb(darkScheme));
    vars[`--md-sys-color-${roleName(role)}`] =
      lightHex === darkHex ? lightHex : `light-dark(${lightHex}, ${darkHex})`;
  }
  return vars;
}

const tailwindColors: Record<string, string> = Object.fromEntries(
  colorRoles.map((role) => {
    const name = roleName(role);
    return [name, `var(--md-sys-color-${name})`];
  }),
);

/**
 * Tailwind CSS v4 plugin generating Material Design 3 `--md-sys-color-*`
 * tokens (using CSS `light-dark()`) and registering them as Tailwind colors.
 * Uses the neutral surfaces of `TONAL_SPOT` while preserving the seed color's
 * chroma for the primary palette.
 */
export default plugin.withOptions<M3ThemePluginOptions>(
  (options) =>
    ({ addBase }) => {
      const seed = options?.seed ?? DEFAULT_THEME_SEED_COLOR;
      const contrast = options?.contrast ?? 0.0;

      addBase({
        ":root": {
          colorScheme: "light dark",
          ...buildM3ColorVariables(seed, contrast),
        },
        ".light": {
          colorScheme: "light",
        },
        ".dark": {
          colorScheme: "dark",
        },
      });
    },
  () => ({
    theme: {
      extend: {
        colors: tailwindColors,
      },
    },
  }),
);

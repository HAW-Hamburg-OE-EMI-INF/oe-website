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

/** Default HAW Hamburg OE blue seed color for Material Design 3 theme generation. */
export const DEFAULT_THEME_SEED_COLOR = "#003180";

const dynamicColors = new MaterialDynamicColors();

const colorRoles: Record<string, DynamicColor> = {
  // Primary
  primary: dynamicColors.primary(),
  "on-primary": dynamicColors.onPrimary(),
  "primary-container": dynamicColors.primaryContainer(),
  "on-primary-container": dynamicColors.onPrimaryContainer(),
  "inverse-primary": dynamicColors.inversePrimary(),
  "primary-fixed": dynamicColors.primaryFixed(),
  "primary-fixed-dim": dynamicColors.primaryFixedDim(),
  "on-primary-fixed": dynamicColors.onPrimaryFixed(),
  "on-primary-fixed-variant": dynamicColors.onPrimaryFixedVariant(),

  // Secondary
  secondary: dynamicColors.secondary(),
  "on-secondary": dynamicColors.onSecondary(),
  "secondary-container": dynamicColors.secondaryContainer(),
  "on-secondary-container": dynamicColors.onSecondaryContainer(),
  "secondary-fixed": dynamicColors.secondaryFixed(),
  "secondary-fixed-dim": dynamicColors.secondaryFixedDim(),
  "on-secondary-fixed": dynamicColors.onSecondaryFixed(),
  "on-secondary-fixed-variant": dynamicColors.onSecondaryFixedVariant(),

  // Tertiary
  tertiary: dynamicColors.tertiary(),
  "on-tertiary": dynamicColors.onTertiary(),
  "tertiary-container": dynamicColors.tertiaryContainer(),
  "on-tertiary-container": dynamicColors.onTertiaryContainer(),
  "tertiary-fixed": dynamicColors.tertiaryFixed(),
  "tertiary-fixed-dim": dynamicColors.tertiaryFixedDim(),
  "on-tertiary-fixed": dynamicColors.onTertiaryFixed(),
  "on-tertiary-fixed-variant": dynamicColors.onTertiaryFixedVariant(),

  // Error
  error: dynamicColors.error(),
  "on-error": dynamicColors.onError(),
  "error-container": dynamicColors.errorContainer(),
  "on-error-container": dynamicColors.onErrorContainer(),

  // Surface / Background
  background: dynamicColors.background(),
  "on-background": dynamicColors.onBackground(),
  surface: dynamicColors.surface(),
  "on-surface": dynamicColors.onSurface(),
  "surface-dim": dynamicColors.surfaceDim(),
  "surface-bright": dynamicColors.surfaceBright(),
  "surface-variant": dynamicColors.surfaceVariant(),
  "on-surface-variant": dynamicColors.onSurfaceVariant(),
  "surface-container-lowest": dynamicColors.surfaceContainerLowest(),
  "surface-container-low": dynamicColors.surfaceContainerLow(),
  "surface-container": dynamicColors.surfaceContainer(),
  "surface-container-high": dynamicColors.surfaceContainerHigh(),
  "surface-container-highest": dynamicColors.surfaceContainerHighest(),
  "inverse-surface": dynamicColors.inverseSurface(),
  "inverse-on-surface": dynamicColors.inverseOnSurface(),

  // Outline / Utility
  outline: dynamicColors.outline(),
  "outline-variant": dynamicColors.outlineVariant(),
  shadow: dynamicColors.shadow(),
  scrim: dynamicColors.scrim(),
};

function schemeToVars(scheme: DynamicScheme): string {
  return Object.entries(colorRoles)
    .map(([name, token]) => `  --md-${name}: ${hexFromArgb(token.getArgb(scheme))};`)
    .join("\n");
}

/**
 * Generates Material Design 3 CSS custom properties for light and dark schemes
 * from a single seed hex color. Uses the neutral surfaces of `TONAL_SPOT`
 * while preserving the seed color's chroma for the primary palette.
 */
export function generateM3ThemeCss(
  seedHex: string = DEFAULT_THEME_SEED_COLOR,
  contrastLevel = 0.0,
): string {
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

  return `
:root {
  color-scheme: light;
${schemeToVars(lightScheme)}
}

.dark {
  color-scheme: dark;
${schemeToVars(darkScheme)}
}

@media (prefers-color-scheme: dark) {
  :root:not(.light) {
    color-scheme: dark;
${schemeToVars(darkScheme)}
  }
}
`.trim();
}

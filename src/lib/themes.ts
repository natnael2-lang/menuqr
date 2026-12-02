import type { CSSProperties } from "react";

/**
 * Colour presets a restaurant can choose for its public menu and printed QR card.
 * Each one sets the same few colours, so every preset works with the same layout:
 *   ink      main text (and the outline colour)      paper   page background
 *   card     dish cards                              mist    photo placeholder and lines
 *   muted    secondary text                          accent  buttons, active filter, highlights
 *   onAccent text that sits on the accent colour
 * The green "vegetarian" and cream "fasting" tag colours stay the same in every theme,
 * so their meaning never changes.
 */
export const THEME_IDS = ["green", "sunny", "spice", "gold", "night", "berry", "ocean"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export interface Theme {
  id: ThemeId;
  dark: boolean;
  ink: string;
  paper: string;
  card: string;
  mist: string;
  muted: string;
  accent: string;
  onAccent: string;
  /** Lighter red for dark backgrounds, so "Spicy" and "Sold out" stay readable. */
  chili?: string;
}

export const THEMES: readonly Theme[] = [
  // Fresh green: the default look of MenuQR.
  { id: "green", dark: false, ink: "#12261e", paper: "#f3f6f1", card: "#ffffff", mist: "#dfe7dd", muted: "#566a5f", accent: "#f2b230", onAccent: "#12261e" },
  // Sunny yellow: bright and clean, warm grey page, yellow buttons.
  { id: "sunny", dark: false, ink: "#1b1815", paper: "#f1efea", card: "#ffffff", mist: "#e4e0d8", muted: "#6b655c", accent: "#f5b921", onAccent: "#1b1815" },
  // Spice orange: warm cream page with a deep orange accent.
  { id: "spice", dark: false, ink: "#2a1a12", paper: "#fbf3ea", card: "#ffffff", mist: "#eddccb", muted: "#7a6454", accent: "#c2410c", onAccent: "#ffffff" },
  // Dark gold: rich brown with a gold accent, for steak houses and cafes.
  { id: "gold", dark: true, ink: "#f6ece0", paper: "#1c130d", card: "#2a1c13", mist: "#4a3424", muted: "#c9b49f", accent: "#e8a33d", onAccent: "#1c130d", chili: "#ff7a66" },
  // Black and orange: bold fast-food look.
  { id: "night", dark: true, ink: "#f5f5f5", paper: "#121212", card: "#1d1d1d", mist: "#333333", muted: "#b5b5b5", accent: "#ff8a00", onAccent: "#121212", chili: "#ff7a66" },
  // Berry pink: bakeries, juice bars and desserts.
  { id: "berry", dark: false, ink: "#2a1020", paper: "#fbf1f5", card: "#ffffff", mist: "#efd7e1", muted: "#7a5a69", accent: "#c2255c", onAccent: "#ffffff" },
  // Ocean blue: seafood and fresh, light menus.
  { id: "ocean", dark: false, ink: "#0f2233", paper: "#eef5fa", card: "#ffffff", mist: "#d3e3ee", muted: "#526a7d", accent: "#1971c2", onAccent: "#ffffff" },
];

export const DEFAULT_THEME: ThemeId = "green";

/** Unknown or missing ids fall back to the default, so old restaurants keep working. */
export function getTheme(id?: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** CSS variables that re-colour everything inside the element they are put on. */
export function themeStyle(theme: Theme): CSSProperties {
  return {
    "--color-ink": theme.ink,
    "--color-paper": theme.paper,
    "--color-card": theme.card,
    "--color-mist": theme.mist,
    "--color-muted": theme.muted,
    "--color-turmeric": theme.accent,
    "--color-onaccent": theme.onAccent,
    ...(theme.chili ? { "--color-chili": theme.chili } : {}),
    colorScheme: theme.dark ? "dark" : "light",
  } as CSSProperties;
}

/** QR code squares must be dark on a white background to scan well, whatever the theme. */
export function qrColor(theme: Theme): string {
  return theme.dark ? "#14110f" : theme.ink;
}

import type { CardPatternId, CardThemeId } from "@/types/qr";

export interface CardThemePalette {
  id: CardThemeId;
  label: string;
  background: string;
  text: string;
  patternAccents: readonly [string, string];
}

export interface CardPatternDefinition {
  id: CardPatternId;
  label: string;
}

export const CARD_THEMES: Record<CardThemeId, CardThemePalette> = {
  crimson: {
    id: "crimson",
    label: "Crimson",
    background: "#EF4437",
    text: "#FFFFFF",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  tangerine: {
    id: "tangerine",
    label: "Tangerine",
    background: "#FF6B2B",
    text: "#0A0A0A",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  marigold: {
    id: "marigold",
    label: "Marigold",
    background: "#FFD147",
    text: "#0A0A0A",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  volt: {
    id: "volt",
    label: "Volt",
    background: "#D2FF00",
    text: "#0A0A0A",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    background: "#22B573",
    text: "#0A0A0A",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  sky: {
    id: "sky",
    label: "Sky",
    background: "#2CC5F8",
    text: "#0A0A0A",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  cobalt: {
    id: "cobalt",
    label: "Cobalt",
    background: "#2663FF",
    text: "#FFFFFF",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  iris: {
    id: "iris",
    label: "Iris",
    background: "#A78BFA",
    text: "#0A0A0A",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  rose: {
    id: "rose",
    label: "Rose",
    background: "#F472B6",
    text: "#0A0A0A",
    patternAccents: ["#FFFFFF", "#0A0A0A"],
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    background: "#141414",
    text: "#FFFFFF",
    patternAccents: ["#D2FF00", "#FFFFFF"],
  },
};

export const CARD_PATTERNS: Record<CardPatternId, CardPatternDefinition> = {
  signal: { id: "signal", label: "Signal" },
  corner: { id: "corner", label: "Corner" },
  moons: { id: "moons", label: "Moons" },
  ring: { id: "ring", label: "Ring" },
  prism: { id: "prism", label: "Prism" },
  petals: { id: "petals", label: "Petals" },
  arch: { id: "arch", label: "Arch" },
  astroid: { id: "astroid", label: "Astroid" },
  orbit: { id: "orbit", label: "Orbit" },
  cross: { id: "cross", label: "Cross" },
};

/**
 * Returns the color palette for a card theme ID.
 *
 * @param themeId - Card theme identifier.
 * @returns Matching `CardThemePalette`.
 */
export function getCardTheme(themeId: CardThemeId): CardThemePalette {
  return CARD_THEMES[themeId];
}

/**
 * Returns the metadata definition for a Bauhaus card pattern ID.
 *
 * @param patternId - Card pattern identifier.
 * @returns Matching `CardPatternDefinition`.
 */
export function getCardPattern(
  patternId: CardPatternId,
): CardPatternDefinition {
  return CARD_PATTERNS[patternId];
}

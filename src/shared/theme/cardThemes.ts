import type {
  CardPatternId,
  CardThemeId,
  EmptyCardPatternId,
  EmptyCardThemeId,
  ResolvedCardPatternId,
  ResolvedCardThemeId,
} from "@/types/qr";

export interface CardThemePalette<
  TId extends ResolvedCardThemeId = CardThemeId,
> {
  id: TId;
  label: string;
  background: string;
  deep: string;
  accent: string;
  highlight: string;
  text: string;
  subtext: string;
}

export interface CardPatternDefinition<
  TId extends ResolvedCardPatternId = CardPatternId,
> {
  id: TId;
  label: string;
}

export const CARD_THEMES: Record<CardThemeId, CardThemePalette> = {
  crimson: {
    id: "crimson",
    label: "Crimson",
    background: "#F04438",
    deep: "#A61812",
    accent: "#FF8A80",
    highlight: "#FFE4E2",
    text: "#FFFFFF",
    subtext: "#FFE4E6",
  },
  tangerine: {
    id: "tangerine",
    label: "Tangerine",
    background: "#FF6B2C",
    deep: "#B83B0B",
    accent: "#FFB37C",
    highlight: "#FFF0E2",
    text: "#0A0A0A",
    subtext: "#521C05",
  },
  marigold: {
    id: "marigold",
    label: "Marigold",
    background: "#FFD84D",
    deep: "#C48208",
    accent: "#FFE98A",
    highlight: "#FFFBE0",
    text: "#0A0A0A",
    subtext: "#543504",
  },
  volt: {
    id: "volt",
    label: "Volt",
    background: "#D2FF00",
    deep: "#5C8000",
    accent: "#E7FF75",
    highlight: "#F7FFE0",
    text: "#0A0A0A",
    subtext: "#364A00",
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    background: "#28B886",
    deep: "#0D6A49",
    accent: "#6EE7B7",
    highlight: "#E6FDF5",
    text: "#0A0A0A",
    subtext: "#0B3D2C",
  },
  sky: {
    id: "sky",
    label: "Sky",
    background: "#38BDF8",
    deep: "#0B6E9E",
    accent: "#7DD3FC",
    highlight: "#E6F7FF",
    text: "#0A0A0A",
    subtext: "#0B3A54",
  },
  cobalt: {
    id: "cobalt",
    label: "Cobalt",
    background: "#2D6BFF",
    deep: "#0D35A8",
    accent: "#6EA8FF",
    highlight: "#E6F0FF",
    text: "#FFFFFF",
    subtext: "#DBEAFE",
  },
  iris: {
    id: "iris",
    label: "Iris",
    background: "#A78BFA",
    deep: "#5C35B8",
    accent: "#D0C0FF",
    highlight: "#F3EEFF",
    text: "#0A0A0A",
    subtext: "#2E1A5C",
  },
  rose: {
    id: "rose",
    label: "Rose",
    background: "#F472B6",
    deep: "#A62666",
    accent: "#FBB3D8",
    highlight: "#FFEAF5",
    text: "#0A0A0A",
    subtext: "#521432",
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    background: "#18181B",
    deep: "#32353D",
    accent: "#D2FF00",
    highlight: "#F4FFE0",
    text: "#FFFFFF",
    subtext: "#A1A6B3",
  },
};

export const EMPTY_CARD_THEME: CardThemePalette<EmptyCardThemeId> = {
  id: "neutral",
  label: "Neutral",
  background: "#E6E5DF",
  deep: "#B4B2A8",
  accent: "#CECDC5",
  highlight: "#F8F7F4",
  text: "#0A0A0A",
  subtext: "#5A5A56",
};

export const CARD_PATTERNS: Record<CardPatternId, CardPatternDefinition> = {
  mosaic: { id: "mosaic", label: "Mosaic" },
  prism: { id: "prism", label: "Prism" },
  cross: { id: "cross", label: "Cross" },
  hourglass: { id: "hourglass", label: "Hourglass" },
  portal: { id: "portal", label: "Portal" },
  wave: { id: "wave", label: "Wave" },
  pinwheel: { id: "pinwheel", label: "Pinwheel" },
  target: { id: "target", label: "Target" },
  starburst: { id: "starburst", label: "Starburst" },
  stack: { id: "stack", label: "Stack" },
};

export const EMPTY_CARD_PATTERN: CardPatternDefinition<EmptyCardPatternId> = {
  id: "origami",
  label: "Origami",
};

/**
 * Returns the color palette for a card theme ID, including the neutral empty-recipient fallback.
 *
 * @param themeId - Selectable card theme ID or `"neutral"`.
 * @returns Matching `CardThemePalette`.
 */
export function getCardTheme(
  themeId: ResolvedCardThemeId,
): CardThemePalette<ResolvedCardThemeId> {
  if (themeId === "neutral") {
    return EMPTY_CARD_THEME;
  }
  return CARD_THEMES[themeId];
}

/**
 * Returns the metadata definition for a card pattern ID, including the origami empty-recipient fallback.
 *
 * @param patternId - Selectable card pattern ID or `"origami"`.
 * @returns Matching `CardPatternDefinition`.
 */
export function getCardPattern(
  patternId: ResolvedCardPatternId,
): CardPatternDefinition<ResolvedCardPatternId> {
  if (patternId === "origami") {
    return EMPTY_CARD_PATTERN;
  }
  return CARD_PATTERNS[patternId];
}

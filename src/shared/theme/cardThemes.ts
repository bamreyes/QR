import { COLORS } from "@/shared/theme/tokens";
import type {
  CardPatternId,
  CardThemeId,
  EmptyCardPatternId,
  EmptyCardThemeId,
  ResolvedCardPatternId,
  ResolvedCardThemeId,
} from "@/types/qr";

export interface QrThemeInkColors {
  dataInk: string;
  eyeOuter: string;
  eyeInner: string;
  cropMark: string;
}

const MARIGOLD_EYE_INNER = "#CC7A00";
const MARIGOLD_CROP_MARK = "#995B00";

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
    deep: "#AD2116",
    accent: "#FFD147",
    highlight: "#FFFFFF",
    text: "#FFFFFF",
    subtext: "#FFE4E6",
  },
  tangerine: {
    id: "tangerine",
    label: "Tangerine",
    background: "#FF6B2C",
    deep: "#C4420B",
    accent: "#FFD147",
    highlight: "#FFFFFF",
    text: "#0A0A0A",
    subtext: "#521C05",
  },
  marigold: {
    id: "marigold",
    label: "Marigold",
    background: "#FFD84D",
    deep: "#CC9600",
    accent: "#FF6B2B",
    highlight: "#FFFFFF",
    text: "#0A0A0A",
    subtext: "#543504",
  },
  volt: {
    id: "volt",
    label: "Volt",
    background: "#D2FF00",
    deep: "#8EB000",
    accent: "#22B573",
    highlight: "#0A0A0A",
    text: "#0A0A0A",
    subtext: "#364A00",
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    background: "#28B886",
    deep: "#117548",
    accent: "#C5F542",
    highlight: "#FFFFFF",
    text: "#0A0A0A",
    subtext: "#0B3D2C",
  },
  sky: {
    id: "sky",
    label: "Sky",
    background: "#38BDF8",
    deep: "#0C6B9E",
    accent: "#7DD3FC",
    highlight: "#E8F7FF",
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
    deep: "#6B47D6",
    accent: "#F472B6",
    highlight: "#FFFFFF",
    text: "#0A0A0A",
    subtext: "#2E1A5C",
  },
  rose: {
    id: "rose",
    label: "Rose",
    background: "#F472B6",
    deep: "#BD387D",
    accent: "#FFD147",
    highlight: "#FFFFFF",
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
  accent: "#E6E5DF",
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

/**
 * Resolves the Color Eyes ink palette and Swiss crop mark color for a given card theme
 * on a pure `#FFFFFF` quiet-zone plaque.
 *
 * Data modules always render in crisp ink (`#0A0A0A`) for universal scanner contrast,
 * while the three Bauhaus finder eyes carry the active card theme's deep outer frame and
 * vibrant inner core (with darkened fallbacks on `volt` and `marigold`).
 *
 * @param themeId - Active card theme ID (or `"neutral"`).
 * @returns Resolved `{ dataInk, eyeOuter, eyeInner, cropMark }` hex strings.
 */
export function getQrThemeInk(
  themeId: ResolvedCardThemeId,
): QrThemeInkColors {
  const palette = getCardTheme(themeId);
  const classicInk = COLORS.surface.ink;
  const voltInk = COLORS.primary[800];

  const eyeOuter =
    themeId === "obsidian" || themeId === "neutral"
      ? classicInk
      : palette.deep;

  const eyeInner =
    themeId === "volt"
      ? voltInk
      : themeId === "marigold"
        ? MARIGOLD_EYE_INNER
        : themeId === "neutral"
          ? classicInk
          : palette.background;

  const cropMark =
    themeId === "volt"
      ? voltInk
      : themeId === "marigold"
        ? MARIGOLD_CROP_MARK
        : palette.deep;

  return {
    dataInk: classicInk,
    eyeOuter,
    eyeInner,
    cropMark,
  };
}

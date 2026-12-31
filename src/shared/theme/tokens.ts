export const COLORS = {
  primary: {
    50: "#FBFFE6",
    100: "#F1FFB0",
    200: "#EAFF8A",
    300: "#E1FF54",
    400: "#DBFF33",
    500: "#D2FF00",
    600: "#BFE800",
    700: "#95B500",
    800: "#748C00",
    900: "#586B00",
  },
  neutral: {
    50: "#FAFAFA",
    100: "#F5F5F5",
    200: "#E5E5E5",
    300: "#D4D4D4",
    400: "#A1A1A1",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0A0A0A",
  },
  surface: {
    canvas: "#F5F4F0",
    card: "#FFFFFF",
    muted: "#ECEBE6",
    subtle: "#F2F1EC",
    border: "#DDDCD6",
    ink: "#0A0A0A",
  },
  text: {
    primary: "#0A0A0A",
    secondary: "#6E6D68",
    tertiary: "#9A9993",
    inverse: "#FFFFFF",
    onVolt: "#0A0A0A",
    onVoltMuted: "#3D4A00",
  },
  cardAccent: {
    cobaltTint: "#DCE6FF",
    irisTint: "#C4B5FD",
    emeraldDeep: "#0A4430",
    skyDeep: "#08425C",
    marigoldDeep: "#574600",
    coralAlert: "#FF5D3A",
  },
  status: {
    danger: "#E53935",
  },
  base: {
    black: "#000000",
    white: "#FFFFFF",
    transparent: "transparent",
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
} as const;

export const FONT_FAMILIES = {
  sansRegular: "FamiljenGrotesk_400Regular",
  sansMedium: "FamiljenGrotesk_500Medium",
  sansSemiBold: "FamiljenGrotesk_600SemiBold",
  sansBold: "FamiljenGrotesk_700Bold",
  monoRegular: "GeistMono_400Regular",
  monoMedium: "GeistMono_500Medium",
  monoSemiBold: "GeistMono_600SemiBold",
  monoBold: "GeistMono_700Bold",
} as const;

export const TACTILE_SHADOWS = {
  buttonVolt:
    "inset 1px 1.5px 2.5px rgba(255, 255, 255, 0.42), inset -1px -2px 3px rgba(38, 54, 0, 0.2)",
  buttonDark:
    "inset 1px 1.5px 2.5px rgba(255, 255, 255, 0.08), inset -1px -2px 3px rgba(0, 0, 0, 0.42)",
  buttonSurface:
    "inset 1px 1.5px 2px rgba(255, 255, 255, 0.95), inset -1px -2px 2.5px rgba(20, 20, 26, 0.08)",
  buttonDanger:
    "inset 1px 1.5px 2.5px rgba(255, 255, 255, 0.32), inset -1px -2px 3px rgba(89, 10, 8, 0.24)",
  cardMatte3d:
    "inset 1px 1px 1.5px rgba(255, 255, 255, 0.32), inset -1px -1.5px 2px rgba(10, 13, 18, 0.18)",
  tileMatte3d:
    "inset 1px 1px 1.5px rgba(255, 255, 255, 0.22), inset -1.5px -2.5px 3px rgba(10, 13, 18, 0.22)",
  iconMatte3d:
    "inset 0.75px 0.75px 1px rgba(255, 255, 255, 0.35), inset -0.75px -1.25px 1.25px rgba(10, 13, 18, 0.2)",
  switcherActive:
    "inset 1px 1.5px 2px rgba(255, 255, 255, 0.38), inset -1px -2px 2.5px rgba(10, 13, 20, 0.18)",
  switcherInactive:
    "inset 1px 1.5px 2px rgba(255, 255, 255, 0.95), inset -1px -1.5px 2.5px rgba(20, 20, 26, 0.07)",
  logoVolt:
    "inset 0.8px 1.6px 1.2px rgba(255, 255, 255, 0.62), inset -0.8px -2.88px 1.92px rgba(46, 66, 0, 0.34)",
  logoDark:
    "inset 0.8px 1.6px 1.2px rgba(255, 255, 255, 0.28), inset -0.8px -2.88px 1.92px rgba(0, 0, 0, 0.65)",
  logoChalk:
    "inset 0.8px 1.6px 1.2px rgba(255, 255, 255, 0.98), inset -0.8px -2.88px 1.92px rgba(31, 33, 41, 0.22)",
} as const;

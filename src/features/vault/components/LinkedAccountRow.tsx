import { ChevronRight } from "lucide-react-native";
import { memo } from "react";
import { Pressable, View, useColorScheme } from "react-native";

import { AppText } from "@/shared/components/AppText";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { COLORS } from "@/shared/theme/tokens";
import type { ResolvedCardPatternId, ResolvedCardThemeId } from "@/types/qr";

export interface LinkedAccountRowProps {
  label: string;
  subtitle: string;
  themeId: ResolvedCardThemeId;
  patternId: ResolvedCardPatternId;
  showTopBorder?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export const LinkedAccountRow = memo(function LinkedAccountRow({
  label,
  subtitle,
  themeId,
  patternId,
  showTopBorder = true,
  onPress,
  accessibilityLabel,
}: LinkedAccountRowProps) {
  const isDark = useColorScheme() === "dark";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      className={[
        "flex-row items-center gap-3 py-3 active:opacity-70",
        showTopBorder
          ? "border-t border-surface-border/60 dark:border-neutral-800"
          : "",
      ].join(" ")}
    >
      <PatternIcon themeId={themeId} patternId={patternId} size={40} />
      <View className="flex-1 gap-0.5">
        <AppText
          variant="labelLarge"
          numberOfLines={1}
          className="text-text-primary dark:text-text-inverse"
        >
          {label}
        </AppText>
        <AppText
          variant="monoSmall"
          numberOfLines={1}
          className="text-text-secondary dark:text-neutral-400"
        >
          {subtitle}
        </AppText>
      </View>
      <ChevronRight
        size={18}
        color={isDark ? COLORS.text.secondary : COLORS.text.tertiary}
        strokeWidth={2}
      />
    </Pressable>
  );
});

import { ChevronLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { View, useColorScheme } from "react-native";

import { AppText } from "@/shared/components/AppText";
import { IconButton } from "@/shared/components/IconButton";
import { COLORS } from "@/shared/theme/tokens";

export type ScreenHeaderVariant = "subscreen" | "tab";

export interface ScreenHeaderProps {
  title: string;
  variant?: ScreenHeaderVariant;
  onBack?: () => void;
  backAccessibilityLabel?: string;
  leftAction?: ReactNode;
  rightAction?: ReactNode;
  tone?: "auto" | "dark";
  className?: string;
}

/**
 * Shared screen header supporting both tab roots (`variant="tab"`, left-aligned `h1` title)
 * and stacked sub-screens (`variant="subscreen"`, symmetrical 3-slot layout with centered `h4` title).
 *
 * @param props - Title, layout variant, back handler, optional left/right slots, and surface tone.
 */
export function ScreenHeader({
  title,
  variant = "subscreen",
  onBack,
  backAccessibilityLabel = "Go back",
  leftAction,
  rightAction,
  tone = "auto",
  className = "",
}: ScreenHeaderProps) {
  const isDark = useColorScheme() === "dark";
  const isDarkSurface = tone === "dark";

  if (variant === "tab") {
    return (
      <View
        className={[
          "flex-row items-center justify-between",
          className,
        ].join(" ")}
      >
        <View className="flex-1 flex-row items-center gap-2 pr-3">
          {leftAction ? (
            <View className="flex-row items-center gap-2">{leftAction}</View>
          ) : null}
          <AppText
            variant="h1"
            numberOfLines={1}
            className={
              isDarkSurface
                ? "flex-1 text-text-inverse"
                : "flex-1 text-text-primary dark:text-text-inverse"
            }
          >
            {title}
          </AppText>
        </View>

        {rightAction ? (
          <View className="flex-row items-center gap-2">{rightAction}</View>
        ) : null}
      </View>
    );
  }

  const chevronColor =
    isDarkSurface || isDark ? COLORS.text.inverse : COLORS.text.primary;

  const resolvedLeft =
    leftAction ??
    (onBack ? (
      <IconButton
        variant={isDarkSurface ? "dark" : "surface"}
        accessibilityLabel={backAccessibilityLabel}
        icon={
          <ChevronLeft size={18} color={chevronColor} strokeWidth={2.25} />
        }
        onPress={onBack}
      />
    ) : null);

  return (
    <View
      className={[
        "flex-row items-center justify-between pb-1",
        className,
      ].join(" ")}
    >
      <View className="min-w-[38px] flex-row items-center justify-start gap-2">
        {resolvedLeft}
      </View>

      <AppText
        variant="h4"
        numberOfLines={1}
        className={
          isDarkSurface
            ? "mx-2 flex-1 text-center text-text-inverse"
            : "mx-2 flex-1 text-center text-text-primary dark:text-text-inverse"
        }
      >
        {title}
      </AppText>

      <View className="min-w-[38px] flex-row items-center justify-end gap-2">
        {rightAction ?? null}
      </View>
    </View>
  );
}

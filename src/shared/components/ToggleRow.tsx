import { memo } from "react";
import { Pressable, View } from "react-native";

import { AppText } from "@/shared/components/AppText";
import { ToggleSwitch } from "@/shared/components/ToggleSwitch";

export interface ToggleRowProps {
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (nextValue: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  className?: string;
}

/**
 * Reusable card row pairing a title and optional description on the left with a
 * tactile toggle switch on the right.
 */
export const ToggleRow = memo(function ToggleRow({
  title,
  description,
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  className = "",
}: ToggleRowProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={accessibilityLabel ?? title}
      className={[
        "flex-row items-center justify-between rounded-[12px] bg-surface-card px-4 py-3.5 active:opacity-90 dark:bg-neutral-900",
        disabled ? "opacity-50" : "",
        className,
      ].join(" ")}
    >
      <View className="min-w-0 flex-1 gap-0.5 pr-3">
        <AppText
          variant="bodyLargeEmphasis"
          numberOfLines={1}
          className="text-text-primary dark:text-text-inverse"
        >
          {title}
        </AppText>
        {description ? (
          <AppText
            variant="monoSmall"
            numberOfLines={2}
            className="text-text-secondary dark:text-neutral-400"
          >
            {description}
          </AppText>
        ) : null}
      </View>

      <ToggleSwitch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        accessibilityLabel={accessibilityLabel ?? title}
      />
    </Pressable>
  );
});

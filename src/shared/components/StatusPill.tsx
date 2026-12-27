import { View } from "react-native";

import { AppText } from "@/shared/components/AppText";

export type StatusPillVariant = "guest" | "synced" | "warning";

export interface StatusPillProps {
  variant: StatusPillVariant;
  label?: string;
}

const DEFAULT_LABELS: Record<StatusPillVariant, string> = {
  guest: "GUEST",
  synced: "SYNCED",
  warning: "EXPIRING",
};

/**
 * Compact `Mono/Overline` status pill for guest mode, sync status, and warning states.
 *
 * @param props - Visual status variant and optional label override.
 */
export function StatusPill({ variant, label }: StatusPillProps) {
  const text = label ?? DEFAULT_LABELS[variant];

  const containerClass =
    variant === "synced"
      ? "bg-volt"
      : variant === "warning"
        ? "bg-[#FFD84D]"
        : "bg-surface-muted dark:bg-neutral-800";

  const textClass =
    variant === "guest"
      ? "text-text-secondary dark:text-neutral-400"
      : "text-text-on-volt";

  return (
    <View
      className={[
        "flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5",
        containerClass,
      ].join(" ")}
    >
      {variant !== "guest" ? (
        <View className="h-1.5 w-1.5 rounded-full bg-ink" />
      ) : null}
      <AppText variant="monoOverline" className={textClass}>
        {text}
      </AppText>
    </View>
  );
}

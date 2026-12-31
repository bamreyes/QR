import { View } from "react-native";

import { Skeleton } from "@/shared/components/Skeleton";

/**
 * Animated skeleton layout mirroring the My QRs bento grid while data or imports load.
 */
export function ReceiveSkeleton() {
  return (
    <View className="gap-2.5" accessibilityLabel="Loading My QRs">
      {/* Account header placeholder */}
      <View className="flex-row items-center gap-3 rounded-[20px] bg-surface-card p-3.5 dark:bg-neutral-900">
        <Skeleton width={42} height={42} radius={12} />
        <View className="flex-1 gap-2">
          <Skeleton width="62%" height={16} radius={8} />
          <Skeleton width="46%" height={12} radius={6} />
        </View>
        <Skeleton width={28} height={28} radius={10} />
      </View>

      {/* Bento row 1: QR card + switcher rail */}
      <View className="flex-row items-stretch gap-2.5">
        <View className="flex-1 items-center justify-center rounded-[18px] bg-surface-card p-3.5 dark:bg-neutral-900">
          <Skeleton width={196} height={196} radius={14} />
        </View>

        <View className="w-[116px] gap-2">
          <Skeleton height={58} radius={16} />
          <Skeleton height={58} radius={16} />
          <Skeleton height={58} radius={16} />
          <Skeleton height={58} radius={16} />
        </View>
      </View>

      {/* Bento row 2: Add Amount + Share */}
      <View className="flex-row items-center gap-2.5">
        <View className="flex-1">
          <Skeleton height={52} radius={16} />
        </View>
        <View className="w-[116px]">
          <Skeleton height={52} radius={16} />
        </View>
      </View>

      {/* Recent section placeholder */}
      <View className="gap-2 pt-1">
        <Skeleton width={56} height={14} radius={6} />
        <View className="gap-3 rounded-[22px] bg-surface-card p-4 dark:bg-neutral-900">
          <View className="flex-row items-center gap-2.5">
            <Skeleton width={38} height={38} radius={10} />
            <View className="flex-1 gap-1.5">
              <Skeleton width="52%" height={15} radius={7} />
              <Skeleton width="40%" height={12} radius={6} />
            </View>
          </View>
          <View className="flex-row items-center gap-2.5">
            <Skeleton width={38} height={38} radius={10} />
            <View className="flex-1 gap-1.5">
              <Skeleton width="48%" height={15} radius={7} />
              <Skeleton width="36%" height={12} radius={6} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

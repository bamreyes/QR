import { Camera } from "lucide-react-native";
import { View } from "react-native";

import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { COLORS } from "@/shared/theme/tokens";

export interface CameraPermissionViewProps {
  status: "denied" | "blocked";
  onRequestPermission: () => void;
  onOpenSettings: () => void;
}

/**
 * Fallback view rendered inside the scanner viewport when camera permission is
 * denied or permanently blocked, while keeping the gallery import dock accessible.
 *
 * @param props - Current non-granted permission status and permission/settings handlers.
 */
export function CameraPermissionView({
  status,
  onRequestPermission,
  onOpenSettings,
}: CameraPermissionViewProps) {
  const isBlocked = status === "blocked";

  return (
    <View className="flex-1 items-center justify-center gap-5 px-8">
      <View className="h-16 w-16 items-center justify-center rounded-[20px] bg-neutral-900">
        <Camera size={26} color={COLORS.primary[500]} strokeWidth={2} />
      </View>

      <View className="items-center gap-1.5">
        <AppText variant="h3" className="text-center text-text-inverse">
          Camera access needed
        </AppText>
        <AppText
          variant="bodyMedium"
          className="text-center text-neutral-400"
        >
          {isBlocked
            ? "Enable camera permission in Settings to scan QR codes, or upload an image from your gallery below."
            : "Allow camera access to scan QRPh and InstaPay QR codes."}
        </AppText>
      </View>

      <Button
        label={isBlocked ? "Open Settings" : "Allow Camera"}
        variant="volt"
        fullWidth={false}
        onPress={isBlocked ? onOpenSettings : onRequestPermission}
      />
    </View>
  );
}

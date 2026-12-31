import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { boostBrightness, restoreBrightness } from "@/services/brightness";

export function useBrightnessBoost() {
  const [isBrightnessBoosted, setIsBrightnessBoosted] =
    useState<boolean>(false);

  const previousBrightnessRef = useRef<number | null>(null);
  const isBoostActiveRef = useRef(false);

  const enableBrightnessBoost = useCallback(async () => {
    if (isBoostActiveRef.current) return;
    isBoostActiveRef.current = true;

    const previousBrightness = await boostBrightness();
    if (!isBoostActiveRef.current) {
      await restoreBrightness(previousBrightness);
      return;
    }

    previousBrightnessRef.current = previousBrightness;
    setIsBrightnessBoosted(true);
  }, []);

  const disableBrightnessBoost = useCallback(async () => {
    if (!isBoostActiveRef.current) return;
    isBoostActiveRef.current = false;

    const previousBrightness = previousBrightnessRef.current;
    previousBrightnessRef.current = null;
    setIsBrightnessBoosted(false);

    await restoreBrightness(previousBrightness);
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState !== "active") {
        void disableBrightnessBoost();
      }
    });

    return () => {
      subscription.remove();
      void disableBrightnessBoost();
    };
  }, [disableBrightnessBoost]);

  return {
    isBrightnessBoosted,
    enableBrightnessBoost,
    disableBrightnessBoost,
  };
}

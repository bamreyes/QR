import { runMigrations } from "@/db/client";
import { sweepExpiredStagedAssets } from "@/features/staging/hooks/stagedCleanup";
import { useCallback, useEffect, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";

/**
 * Runs local SQLite migrations on app startup and sweeps expired staged gallery assets
 * once ready and whenever the app returns to the foreground.
 *
 * @returns Bootstrap readiness state and retry action for the root layout.
 */
export function useAppBootstrap() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        await runMigrations();
        if (!active) return;

        setError(null);
        setIsReady(true);
        void sweepExpiredStagedAssets();
      } catch {
        if (!active) return;

        setError("Failed to initialize local database. Please try again.");
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(() => {
    if (!isReady) return;

    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState === "active") {
          void sweepExpiredStagedAssets();
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [isReady]);

  const retry = useCallback(() => {
    if (isReady) return;
    setError(null);
    setAttempt((prev) => prev + 1);
  }, [isReady]);

  return {
    state: {
      isReady,
      error,
    },
    derived: {},
    actions: {
      retry,
    },
  };
}

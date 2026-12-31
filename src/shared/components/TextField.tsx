import { AlertCircle } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  TextInput,
  type TextInputProps,
  View,
  useColorScheme,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";

import { AppText } from "@/shared/components/AppText";
import { createShakeSequence } from "@/shared/theme/motion";
import { COLORS } from "@/shared/theme/tokens";
import { TEXT_STYLES } from "@/shared/theme/typography";

export interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  required?: boolean;
  error?: string | null;
  containerClassName?: string;
}

/**
 * Labeled text input supporting default, focused, filled, and validation error states,
 * with a tappable shake micro-interaction on the error indicator.
 *
 * @param props - Field label, required marker, error message, and standard `TextInputProps`.
 */
export function TextField({
  label,
  required = false,
  error = null,
  containerClassName = "",
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const isDark = useColorScheme() === "dark";
  const reducedMotion = useReducedMotion();
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(error && error.trim().length > 0);

  const prevHasErrorRef = useRef(hasError);
  const shakeX = useSharedValue(0);

  const triggerShake = useCallback(() => {
    if (reducedMotion) return;
    shakeX.set(createShakeSequence(4));
  }, [reducedMotion, shakeX]);

  useEffect(() => {
    if (hasError && !prevHasErrorRef.current) {
      triggerShake();
    }
    prevHasErrorRef.current = hasError;
  }, [hasError, triggerShake]);

  const errorIconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shakeX.value },
      { rotate: `${interpolate(shakeX.value, [-4, 4], [-10, 10])}deg` },
    ],
  }));

  const errorMessageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const surfaceStateClass = hasError
    ? "border-danger bg-[#FFF5F5] dark:bg-[#2A1215]"
    : isFocused
      ? "border-ink bg-surface-card dark:border-volt dark:bg-neutral-900"
      : "border-transparent bg-surface-card dark:bg-neutral-900";

  return (
    <View className={["w-full gap-1.5", containerClassName].join(" ")}>
      <View
        className={[
          "min-h-[64px] flex-row items-center rounded-[12px] border-[1.5px] px-4 pt-2.5",
          surfaceStateClass,
        ].join(" ")}
      >
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-1">
            <AppText
              variant="monoOverline"
              className={
                hasError
                  ? "text-danger"
                  : "text-text-tertiary dark:text-neutral-400"
              }
            >
              {label}
            </AppText>
            {required ? (
              <AppText
                variant="monoOverline"
                className={hasError ? "text-danger" : "text-volt-600"}
              >
                *
              </AppText>
            ) : null}
          </View>

          <TextInput
            maxFontSizeMultiplier={1.35}
            placeholderTextColor={
              isDark ? COLORS.neutral[500] : COLORS.text.tertiary
            }
            cursorColor={
              hasError
                ? COLORS.status.danger
                : isDark
                  ? COLORS.primary[500]
                  : COLORS.surface.ink
            }
            selectionHandleColor={
              hasError
                ? COLORS.status.danger
                : isDark
                  ? COLORS.primary[500]
                  : COLORS.surface.ink
            }
            selectionColor={
              hasError
                ? "rgba(240, 68, 56, 0.24)"
                : isDark
                  ? "rgba(210, 255, 0, 0.3)"
                  : "rgba(210, 255, 0, 0.45)"
            }
            underlineColorAndroid="transparent"
            onFocus={(event) => {
              setIsFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            className="m-0 p-0 pb-2.5 text-text-primary dark:text-text-inverse"
            style={[
              TEXT_STYLES.bodyLargeEmphasis,
              {
                lineHeight: 22,
                includeFontPadding: false,
                textAlignVertical: "center",
              },
            ]}
            {...rest}
          />
        </View>

        {hasError ? (
          <Pressable
            onPress={triggerShake}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={error ?? "Validation error"}
            className="ml-2 pb-2.5"
          >
            <Animated.View style={errorIconAnimatedStyle}>
              <AlertCircle
                size={20}
                color={COLORS.status.danger}
                strokeWidth={2}
              />
            </Animated.View>
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <Animated.View style={errorMessageAnimatedStyle}>
          <AppText variant="bodySmallEmphasis" className="px-1 text-danger">
            {error}
          </AppText>
        </Animated.View>
      ) : null}
    </View>
  );
}

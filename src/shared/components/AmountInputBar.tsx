import { X } from "lucide-react-native";
import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  addAmountPreset,
  formatAmountLiveParts,
  sanitizeAmountInput,
} from "@/lib/qr/amountKeypad";
import { AppText } from "@/shared/components/AppText";
import { MOTION } from "@/shared/theme/motion";
import { COLORS, TACTILE_SHADOWS } from "@/shared/theme/tokens";

export interface AmountInputBarProps {
  value: string;
  onChangeText: (nextValue: string) => void;
  onClear?: () => void;
  onSubmit?: () => void;
  label?: string;
  presets?: readonly number[];
  error?: string | null;
  autoFocus?: boolean;
  className?: string;
}

const DEFAULT_PRESETS: readonly number[] = [50, 100, 500, 1000];
const TABULAR_NUMS_STYLE = { fontVariant: ["tabular-nums"] as const };

const PresetButton = memo(function PresetButton({
  amount,
  isDark,
  onAdd,
}: {
  amount: number;
  isDark: boolean;
  onAdd: (amount: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  const pressProgress = useSharedValue(0);

  const restBg = isDark ? COLORS.neutral[900] : COLORS.surface.card;
  const pressedBg = isDark ? COLORS.neutral[800] : COLORS.surface.muted;

  const handlePress = useCallback(() => {
    onAdd(amount);
  }, [amount, onAdd]);

  const handlePressIn = useCallback(() => {
    pressProgress.set(withTiming(1, MOTION.pressInTiming));
  }, [pressProgress]);

  const handlePressOut = useCallback(() => {
    pressProgress.set(
      reducedMotion
        ? withTiming(0, MOTION.pressInTiming)
        : withSpring(0, MOTION.pressOutSpring),
    );
  }, [pressProgress, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      pressProgress.value,
      [0, 1],
      [restBg, pressedBg],
    );

    if (reducedMotion) {
      return { backgroundColor };
    }

    return {
      backgroundColor,
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.94]) },
        { translateY: interpolate(pressProgress.value, [0, 1], [0, 1]) },
      ],
    };
  });

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`Add ${amount} pesos`}
      className="flex-1"
    >
      <Animated.View
        style={[{ boxShadow: TACTILE_SHADOWS.buttonSurface }, animatedStyle]}
        className="h-11 items-center justify-center rounded-2xl"
      >
        <AppText
          variant="monoMedium"
          className="text-text-primary dark:text-text-inverse"
        >
          +{amount.toLocaleString("en-US")}
        </AppText>
      </Animated.View>
    </Pressable>
  );
});

/**
 * Centered peso amount input backed by the native decimal keyboard.
 * Formats whole pesos with live comma grouping and steady tabular numerals.
 *
 * @param props - Raw numeric string value, change/clear/submit handlers, label, presets, and error state.
 */
export function AmountInputBar({
  value,
  onChangeText,
  onClear,
  onSubmit,
  label = "AMOUNT TO REQUEST",
  presets = DEFAULT_PRESETS,
  error = null,
  autoFocus = false,
  className = "",
}: AmountInputBarProps) {
  const isDark = useColorScheme() === "dark";
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const refocusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const valueRef = useRef(value);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      inputRef.current?.blur();
      setIsFocused(false);
    });

    return () => {
      hideSub.remove();
      if (refocusTimerRef.current) {
        clearTimeout(refocusTimerRef.current);
      }
    };
  }, []);

  const parts = formatAmountLiveParts(value);
  const hasError = Boolean(error && error.trim().length > 0);
  const hasAmount = !parts.isEmpty;

  const cardStateClass = hasError
    ? "border-danger bg-[#FFF5F5] dark:bg-[#2A1215]"
    : isFocused
      ? "border-ink bg-surface-card dark:border-volt dark:bg-neutral-900"
      : "border-transparent bg-surface-card dark:bg-neutral-900";

  const handleChangeText = useCallback(
    (nextRaw: string) => {
      onChangeText(sanitizeAmountInput(nextRaw));
    },
    [onChangeText],
  );

  const handleAddPreset = useCallback(
    (delta: number) => {
      onChangeText(addAmountPreset(valueRef.current, delta));
    },
    [onChangeText],
  );

  const handleClear = useCallback(() => {
    if (onClear) {
      onClear();
    } else {
      onChangeText("");
    }
  }, [onChangeText, onClear]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    if (valueRef.current.endsWith(".")) {
      onChangeText(valueRef.current.slice(0, -1));
    }
  }, [onChangeText]);

  const handleSubmitEditing = useCallback(() => {
    Keyboard.dismiss();
    onSubmit?.();
  }, [onSubmit]);

  const focusInput = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;

    if (refocusTimerRef.current) {
      clearTimeout(refocusTimerRef.current);
      refocusTimerRef.current = null;
    }

    if (input.isFocused()) {
      // Android ignores focus() when already focused after IME dismissal; cycle blur -> focus.
      input.blur();
      refocusTimerRef.current = setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return;
    }

    input.focus();
  }, []);

  return (
    <View className={["w-full gap-2.5", className].join(" ")}>
      {/* Centered display card backed by an offscreen native decimal TextInput */}
      <View className="relative w-full">
        <Pressable
          onPress={focusInput}
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${hasAmount ? `${parts.whole}${parts.typedFraction || parts.ghostFraction} pesos` : "empty"}`}
          accessibilityHint="Tap to enter an amount"
          className={[
            "relative w-full items-center justify-center rounded-[24px] border-[1.5px] px-5 py-7",
            cardStateClass,
          ].join(" ")}
        >
          <AppText
            variant="monoOverline"
            className={[
              "mb-2 text-center",
              hasError
                ? "text-danger"
                : "text-text-tertiary dark:text-neutral-400",
            ].join(" ")}
          >
            {label}
          </AppText>

          <View className="flex-row items-center justify-center">
            <AppText
              variant="h1"
              className="mr-1.5 text-text-tertiary dark:text-neutral-500"
            >
              ₱
            </AppText>

            <AppText
              variant="displayLarge"
              style={TABULAR_NUMS_STYLE}
              className={
                hasAmount
                  ? "text-text-primary dark:text-text-inverse"
                  : "text-text-tertiary dark:text-neutral-500"
              }
            >
              {parts.whole}
            </AppText>

            {/* Single text run with tabular numerals prevents horizontal shift while typing cents */}
            <AppText
              variant="displaySmall"
              style={TABULAR_NUMS_STYLE}
              className="text-text-tertiary dark:text-neutral-500"
            >
              {parts.typedFraction.length > 0 ? (
                <Text className="text-text-primary dark:text-text-inverse">
                  {parts.typedFraction}
                </Text>
              ) : null}
              {parts.ghostFraction}
            </AppText>
          </View>

          {/* Offscreen native TextInput preserves system decimal keyboard without cursor-jump on commas */}
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={handleChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            onSubmitEditing={handleSubmitEditing}
            autoFocus={autoFocus}
            showSoftInputOnFocus
            keyboardType="decimal-pad"
            inputMode="decimal"
            returnKeyType="done"
            caretHidden
            importantForAccessibility="no-hide-descendants"
            className="absolute h-px w-px opacity-0"
          />
        </Pressable>

        {hasAmount ? (
          <Pressable
            onPress={handleClear}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear amount"
            className="absolute right-3.5 top-3.5 z-[2] h-7 w-7 items-center justify-center rounded-full bg-surface-subtle active:opacity-70 dark:bg-neutral-800"
          >
            <X
              size={14}
              color={isDark ? COLORS.neutral[300] : COLORS.text.secondary}
              strokeWidth={2.25}
            />
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <AppText
          variant="bodySmallEmphasis"
          className="px-1 text-center text-danger"
        >
          {error}
        </AppText>
      ) : null}

      {presets.length > 0 ? (
        <View className="flex-row gap-2">
          {presets.map((preset) => (
            <PresetButton
              key={preset}
              amount={preset}
              isDark={isDark}
              onAdd={handleAddPreset}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

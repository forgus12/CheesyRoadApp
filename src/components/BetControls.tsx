import { useEffect, useRef, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

type BetControlsProps = {
  bet: number;
  onBetChange?: (value: number) => void;
  onDecrease: () => void;
  onIncrease: () => void;
  onDecreaseHold?: () => void;
  onIncreaseHold?: () => void;
  disabled?: boolean;
};

/** Подложка под PNG панели ставки (согласована с маской поля суммы). */
const BET_CONTROLS_IMAGE_UNDERLAY = '#1B78C8';

export function BetControls({
  bet,
  onBetChange,
  onDecrease,
  onIncrease,
  onDecreaseHold,
  onIncreaseHold,
  disabled = false,
}: BetControlsProps) {
  const decreaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const decreaseIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const increaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const increaseIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const suppressNextDecreasePressRef = useRef(false);
  const suppressNextIncreasePressRef = useRef(false);
  const inputRef = useRef<TextInput>(null);
  const [betInput, setBetInput] = useState(bet.toFixed(2));

  const clearTimers = (
    timeoutRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>,
    intervalRef: React.MutableRefObject<ReturnType<typeof setInterval> | null>,
  ) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const getHoldBurstCount = (holdMs: number) => {
    if (holdMs >= 2600) {
      return 6;
    }
    if (holdMs >= 1900) {
      return 4;
    }
    if (holdMs >= 1200) {
      return 3;
    }
    if (holdMs >= 700) {
      return 2;
    }
    return 1;
  };

  const startAutoRepeat = (
    initialStepFn: () => void,
    repeatedStepFn: () => void,
    timeoutRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>,
    intervalRef: React.MutableRefObject<ReturnType<typeof setInterval> | null>,
    holdDelayMs = 260,
    repeatEveryMs = 90,
    resolveBurstCount: (holdMs: number) => number = () => 1,
  ) => {
    // На всякий случай — не допускаем дублирующихся таймеров
    clearTimers(timeoutRef, intervalRef);

    // Сразу делаем один шаг (как обычное нажатие)
    initialStepFn();

    // Затем запускаем автоповтор после небольшой задержки удержания.
    // Со временем удержания увеличиваем "burst" (сколько шагов делаем за тик),
    // чтобы ставка ускорялась все сильнее.
    timeoutRef.current = setTimeout(() => {
      const repeatStartedAt = Date.now();
      intervalRef.current = setInterval(() => {
        const holdMs = Date.now() - repeatStartedAt;
        const burstCount = resolveBurstCount(holdMs);
        for (let i = 0; i < burstCount; i += 1) {
          repeatedStepFn();
        }
      }, repeatEveryMs);
    }, holdDelayMs);
  };

  useEffect(() => {
    return () => {
      clearTimers(decreaseTimeoutRef, decreaseIntervalRef);
      clearTimers(increaseTimeoutRef, increaseIntervalRef);
    };
  }, []);

  useEffect(() => {
    if (disabled) {
      clearTimers(decreaseTimeoutRef, decreaseIntervalRef);
      clearTimers(increaseTimeoutRef, increaseIntervalRef);
    }
  }, [disabled]);

  useEffect(() => {
    setBetInput(bet.toFixed(2));
  }, [bet]);

  const emitBetChange = (rawValue: string) => {
    if (!onBetChange) {
      return;
    }
    const normalizedValue = rawValue.replace(',', '.').replace(/[^0-9.]/g, '');
    const parsedValue = Number(normalizedValue);
    if (!Number.isNaN(parsedValue)) {
      onBetChange(parsedValue);
    }
  };

  const keyboardType: TextInputProps['keyboardType'] = 'decimal-pad';

  return (
    <View style={styles.wrapper}>
      <ImageBackground
        source={require('../../assets/images/bet-controls-panel.png')}
        style={[styles.background]}
        resizeMode="contain"
      >
        <View pointerEvents="none" style={styles.valueMask} />
        <Pressable
          style={[styles.sideButton, styles.leftButton]}
          onPress={() => {
            if (suppressNextDecreasePressRef.current) {
              suppressNextDecreasePressRef.current = false;
              return;
            }
            onDecrease();
          }}
          onPressIn={() => {
            suppressNextDecreasePressRef.current = true;
            startAutoRepeat(
              onDecrease,
              onDecreaseHold ?? onDecrease,
              decreaseTimeoutRef,
              decreaseIntervalRef,
              160,
              45,
              () => 1,
            );
          }}
          onPressOut={() => {
            clearTimers(decreaseTimeoutRef, decreaseIntervalRef);
            suppressNextDecreasePressRef.current = false;
          }}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Уменьшить ставку"
        />
        <Pressable
          style={styles.betInputPressArea}
          onPress={() => inputRef.current?.focus()}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Изменить ставку"
        >
          <TextInput
            ref={inputRef}
            style={styles.betText}
            value={betInput}
            onChangeText={nextValue => {
              const sanitizedValue = nextValue
                .replace(',', '.')
                .replace(/[^0-9.]/g, '')
                .replace(/(\..*?)\..*/g, '$1');
              setBetInput(sanitizedValue);
            }}
            onBlur={() => {
              emitBetChange(betInput);
              setBetInput(bet.toFixed(2));
            }}
            keyboardType={keyboardType}
            editable={!disabled}
            maxLength={6}
            selectTextOnFocus
            textAlign="center"
            returnKeyType="done"
          />
        </Pressable>
        <Pressable
          style={[styles.sideButton, styles.rightButton]}
          onPress={() => {
            if (suppressNextIncreasePressRef.current) {
              suppressNextIncreasePressRef.current = false;
              return;
            }
            onIncrease();
          }}
          onPressIn={() => {
            suppressNextIncreasePressRef.current = true;
            startAutoRepeat(
              onIncrease,
              onIncreaseHold ?? onIncrease,
              increaseTimeoutRef,
              increaseIntervalRef,
              160,
              45,
              getHoldBurstCount,
            );
          }}
          onPressOut={() => {
            clearTimers(increaseTimeoutRef, increaseIntervalRef);
            suppressNextIncreasePressRef.current = false;
          }}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Увеличить ставку"
        />
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 8,
    width: '100%',
    alignItems: 'center',
  },
  background: {
    width: 226,
    height: 66,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sideButton: {
    position: 'absolute',
    top: 5,
    width: 56,
    height: 50,
    borderRadius: 25,
  },
  leftButton: {
    left: 7,
  },
  rightButton: {
    right: 7,
  },
  betText: {
    marginTop: -8,
    color: '#D7F3FF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 30,
    lineHeight: 34,
    textAlign: 'center',
    textShadowColor: 'rgba(45, 10, 119, 0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
    minWidth: 76,
    paddingHorizontal: 4,
  },
  betInputPressArea: {
    zIndex: 1,
  },
  valueMask: {
    position: 'absolute',
    top: 15,
    width: 74,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#1B78C8',
  },
});

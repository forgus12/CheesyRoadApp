import { useEffect, useRef } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';

type BetControlsProps = {
  bet: number;
  onDecrease: () => void;
  onIncrease: () => void;
  disabled?: boolean;
};

export function BetControls({
  bet,
  onDecrease,
  onIncrease,
  disabled = false,
}: BetControlsProps) {
  const decreaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const decreaseIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const increaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const increaseIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  const startAutoRepeat = (
    stepFn: () => void,
    timeoutRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>,
    intervalRef: React.MutableRefObject<ReturnType<typeof setInterval> | null>,
  ) => {
    // На всякий случай — не допускаем дублирующихся таймеров
    clearTimers(timeoutRef, intervalRef);

    // Сразу делаем один шаг (как обычное нажатие)
    stepFn();

    // Затем запускаем автоповтор после небольшой задержки удержания
    timeoutRef.current = setTimeout(() => {
      intervalRef.current = setInterval(() => {
        stepFn();
      }, 90);
    }, 260);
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

  return (
    <View style={styles.wrapper}>
      <ImageBackground
        source={require('../../assets/images/bet-controls-no-value.png')}
        style={styles.background}
        resizeMode="contain"
      >
        <View pointerEvents="none" style={styles.valueMask} />
        <Pressable
          style={[styles.sideButton, styles.leftButton]}
          onPress={() => {
            // оставляем обычный onPress рабочим (например, для клика мышью/эмулятора)
            onDecrease();
          }}
          onPressIn={() => startAutoRepeat(onDecrease, decreaseTimeoutRef, decreaseIntervalRef)}
          onPressOut={() => clearTimers(decreaseTimeoutRef, decreaseIntervalRef)}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Уменьшить ставку"
        />
        <Text style={styles.betText}>{bet.toFixed(2)}</Text>
        <Pressable
          style={[styles.sideButton, styles.rightButton]}
          onPress={() => {
            onIncrease();
          }}
          onPressIn={() => startAutoRepeat(onIncrease, increaseTimeoutRef, increaseIntervalRef)}
          onPressOut={() => clearTimers(increaseTimeoutRef, increaseIntervalRef)}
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
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  background: {
    width: 260,
    height: 76,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sideButton: {
    position: 'absolute',
    top: 6,
    width: 66,
    height: 58,
    borderRadius: 29,
  },
  leftButton: {
    left: 8,
  },
  rightButton: {
    right: 8,
  },
  betText: {
    marginTop: -10,
    color: '#D7F3FF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 34,
    lineHeight: 38,
    textAlign: 'center',
    textShadowColor: 'rgba(45, 10, 119, 0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  valueMask: {
    position: 'absolute',
    top: 18,
    width: 86,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#1B78C8',
  },
});

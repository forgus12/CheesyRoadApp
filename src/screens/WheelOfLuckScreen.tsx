import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageBackground, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ModalScreenHeader } from '../components/ModalScreenHeader';
import { splashUnderlayForTheme } from '../constants/splashSurface';
import { wheelOfLuckScreenStyles as styles } from '../styles/wheelOfLuckScreenStyles';
import { androidRasterImageProps } from '../utils/androidImageQuality';
import { gameAudio } from '../services/gameAudio';

const COOLDOWN_MS = 12 * 60 * 60 * 1000;
const SEGMENTS = 12;
// Визуальная калибровка: кончик указателя в PNG чуть левее математического "12 часов".
const POINTER_ANGLE = -4;
const WHEEL_REWARDS = [
  '100 coins',
  'FAIL',
  '500 coins',
  '1,000 coins',
  '200 coins',
  '3 FREE SPINS',
  '300 coins',
  'FAIL',
  '5,000 coins',
  '150 coins',
  '800 coins',
  'MEGA WIN! 10,000 coins',
] as const;

type WheelOfLuckScreenProps = {
  visible: boolean;
  onClose: () => void;
  onReward: (coins: number) => void;
  isDarkMode?: boolean;
};

const parseRewardCoins = (rewardLabel: string): number => {
  const matchedAmount = rewardLabel.match(/([\d,]+)\s*coins/i);
  if (!matchedAmount) {
    return 0;
  }
  const numericReward = Number(matchedAmount[1].replace(/,/g, ''));
  return Number.isFinite(numericReward) ? numericReward : 0;
};

export function WheelOfLuckScreen({ visible, onClose, onReward, isDarkMode = false }: WheelOfLuckScreenProps) {
  const wheelRotate = useRef(new Animated.Value(0)).current;
  const accumulatedRotation = useRef(0);
  const spinFailSafeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [cooldownEndsAt, setCooldownEndsAt] = useState(0);
  const [lastResult, setLastResult] = useState<string>('');

  useEffect(
    () => () => {
      if (spinFailSafeTimer.current) {
        clearTimeout(spinFailSafeTimer.current);
      }
      wheelRotate.stopAnimation();
      gameAudio.stopWheelSpin();
    },
    [wheelRotate],
  );

  useEffect(() => {
    if (!visible) {
      gameAudio.stopWheelSpin();
    }
  }, [visible]);

  useEffect(() => {
    if (cooldownEndsAt <= 0) {
      setCooldownLeft(0);
      return;
    }

    const updateCooldown = () => {
      const nextLeftSeconds = Math.max(0, Math.ceil((cooldownEndsAt - Date.now()) / 1000));
      setCooldownLeft(nextLeftSeconds);
      if (nextLeftSeconds <= 0) {
        setCooldownEndsAt(0);
      }
    };

    updateCooldown();
    const timer = setInterval(updateCooldown, 1000);

    return () => clearInterval(timer);
  }, [cooldownEndsAt]);

  const spinButtonLabel = 'Spin';
  const isSpinDisabled = isSpinning || cooldownLeft > 0;

  const formattedCooldown = useMemo(() => {
    const hours = Math.floor(cooldownLeft / 3600)
      .toString()
      .padStart(2, '0');
    const remainingMinutes = (Math.floor(cooldownLeft / 60) % 60)
      .toString()
      .padStart(2, '0');
    const seconds = (cooldownLeft % 60).toString().padStart(2, '0');
    return `${hours}:${remainingMinutes}:${seconds}`;
  }, [cooldownLeft]);

  const rotate = wheelRotate.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
    extrapolate: 'extend',
  });

  const spinWheel = () => {
    if (isSpinDisabled) {
      return;
    }

    gameAudio.playUiClick();
    setIsSpinning(true);
    gameAudio.startWheelSpin();
    const targetSegment = Math.floor(Math.random() * SEGMENTS);
    const segmentAngle = 360 / SEGMENTS;
    // В PNG-колесе сверху находится граница сегментов, поэтому целимся в центр сектора (+0.5 сегмента).
    const targetSegmentCenter = targetSegment * segmentAngle + segmentAngle / 2;
    const currentNormalized = ((accumulatedRotation.current % 360) + 360) % 360;
    const targetNormalized = ((POINTER_ANGLE - targetSegmentCenter) % 360 + 360) % 360;
    const finalAngle = ((targetNormalized - currentNormalized) % 360 + 360) % 360;
    const extraTurns = 6 * 360;
    const nextRotation = accumulatedRotation.current + extraTurns + finalAngle;
    const spinDuration = 4300;

    if (spinFailSafeTimer.current) {
      clearTimeout(spinFailSafeTimer.current);
    }
    spinFailSafeTimer.current = setTimeout(() => {
      setIsSpinning(false);
      gameAudio.stopWheelSpin();
    }, spinDuration + 700);

    Animated.timing(wheelRotate, {
      toValue: nextRotation,
      duration: spinDuration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (spinFailSafeTimer.current) {
        clearTimeout(spinFailSafeTimer.current);
        spinFailSafeTimer.current = null;
      }
      gameAudio.stopWheelSpin();
      setIsSpinning(false);
      if (!finished) {
        return;
      }
      const normalized = ((nextRotation % 360) + 360) % 360;
      accumulatedRotation.current = normalized;
      wheelRotate.setValue(normalized);

      const rewardLabel = WHEEL_REWARDS[targetSegment] ?? 'Unknown reward';
      const coinsReward = parseRewardCoins(rewardLabel);
      if (coinsReward > 0) {
        onReward(coinsReward);
        setLastResult(`You won: ${rewardLabel}`);
      } else {
        setLastResult('No win this time');
      }
      setCooldownEndsAt(Date.now() + COOLDOWN_MS);
    });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <ImageBackground
        source={
          isDarkMode
            ? require('../../assets/images/splash-bg-dark.png')
            : require('../../assets/images/splash-bg-light.png')
        }
        style={[styles.background, { backgroundColor: splashUnderlayForTheme(Boolean(isDarkMode)) }]}
        resizeMode="cover"
        {...androidRasterImageProps}
      >
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
          <ModalScreenHeader
            title="WHEEL OF LUCK"
            onBack={() => {
              gameAudio.playUiClick();
              gameAudio.stopWheelSpin();
              onClose();
            }}
            backAccessibilityLabel="Back"
          />

          <View style={styles.body}>
            <View style={styles.wheelArea}>
              <Animated.Image
                source={require('../../assets/images/wheel-of-fortune.png')}
                style={[
                  styles.wheelImage,
                  {
                    transform: [{ rotate }],
                  },
                ]}
                resizeMode="contain"
              />
              <Image
                source={require('../../assets/images/wheel-pointer-cheese.png')}
                style={styles.pointerImage}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </View>

            {lastResult ? <Text style={styles.resultText}>{lastResult}</Text> : null}
            <Text style={styles.cooldownText}>{cooldownLeft > 0 ? formattedCooldown : ' '}</Text>

            <Pressable
              style={[styles.spinButton, isSpinDisabled && styles.disabledSpinButton]}
              onPress={spinWheel}
              disabled={isSpinDisabled}
              accessibilityRole="button"
              accessibilityLabel={spinButtonLabel}
            >
              <Text style={[styles.spinButtonText, isSpinDisabled && styles.disabledSpinButtonText]}>
                {isSpinning ? 'Spinning...' : spinButtonLabel}
              </Text>
            </Pressable>
            <Text style={styles.hintText}>
              {cooldownLeft > 0 ? 'Next spin in' : 'Tap Spin to play'}
            </Text>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </Modal>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Image, ImageBackground, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BetControls } from '../components/BetControls';
import { GameHeader } from '../components/GameHeader';
import type { HeaderButtonKey } from '../components/GameHeader';
import { GameRoad } from '../components/GameRoad';
import { SettingsModal, type GameSettings } from '../components/SettingsModal';
import { multiplierTrack as baseMultiplierTrack } from '../constants/game';
import { splashUnderlayForTheme } from '../constants/splashSurface';
import { ExchangeFeedbackModal } from '../components/ExchangeFeedbackModal';
import { AddPayoutMethodScreen } from './AddPayoutMethodScreen';
import { ExchangeScreen } from './ExchangeScreen';
import { LeaderboardScreen } from './LeaderboardScreen';
import { ShopScreen, type ShopPack } from './ShopScreen';
import { WheelOfLuckScreen } from './WheelOfLuckScreen';
import { gameScreenStyles as styles } from '../styles/gameScreenStyles';
import { gameAudio } from '../services/gameAudio';
import { purchaseProduct, showPurchaseError } from '../services/iapService';
import { reportEvent } from '../services/analyticsService';
import { androidRasterImageProps } from '../utils/androidImageQuality';

const DIFFICULTY_OPTIONS = [
  { id: 'hard', label: 'HARD', multiplier: 2 },
  { id: 'medium', label: 'MEDIUM', multiplier: 1.5 },
  { id: 'easy', label: 'EASY', multiplier: 1 },
] as const;

const STEP_OPTIONS = [
  { id: '15', label: '15', value: 15 },
  { id: '10', label: '10', value: 10 },
  { id: '5', label: '5', value: 5 },
  { id: 'default', label: 'DEFAULT', value: baseMultiplierTrack.length - 1 },
] as const;

const LOSE_CHANCE_BY_DIFFICULTY: Record<string, { base: number; perStep: number }> = {
  easy: { base: 2, perStep: 1.4 },
  medium: { base: 5, perStep: 2.2 },
  hard: { base: 9, perStep: 3.2 },
};

const MAX_LOSE_CHANCE_PERCENT = 85;
const NORMAL_RUN_INTERVAL_MS = 820;
const LOSE_RESULT_AUTO_CLOSE_MS = 1800;
const WIN_RESULT_AUTO_CLOSE_MS = 1000;
const MIN_BET = 0.1;
const MAX_BET_BALANCE_SHARE = 0.9;
/** Ниже этого баланса начисляется разовый бонус, пока снова не станет ≥ порога. */
const LOW_BALANCE_BONUS_THRESHOLD = 10;
const LOW_BALANCE_BONUS_AMOUNT = 100;
const LOW_BALANCE_BONUS_TOAST_MS = 1000;
const BET_STEP = 0.1;
const BET_HOLD_INCREASE_STEP = 1;
const INITIAL_SETTINGS: GameSettings = {
  sound: 0.7,
  music: 0.55,
  vibration: true,
  notifications: false,
};

type DifficultyId = (typeof DIFFICULTY_OPTIONS)[number]['id'];
type StepOptionId = (typeof STEP_OPTIONS)[number]['id'];
type RoundResult =
  | {
      type: 'win';
      amount: number;
      multiplier: number;
    }
  | {
      type: 'lose';
    };

const LOSE_ALERT_IMAGE =
  require('../../assets/images/generated/lose-6df18d9c-cdd3-4af6-8cdb-25e0816d2c4e.png');
const WIN_ALERT_IMAGE =
  require('../../assets/images/generated/ChatGPT_Image_23____._2026__.__15_42_04__1__1-9073b0b2-bf9e-4da8-839a-6f07ea149ff8.png');

type GameScreenProps = {
  initialBalance?: number;
};

export function GameScreen({ initialBalance = 0 }: GameScreenProps) {
  const insets = useSafeAreaInsets();
  const [isRunActive, setIsRunActive] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [bet, setBet] = useState(MIN_BET);
  const [isLose, setIsLose] = useState(false);
  const [roundResult, setRoundResult] = useState<RoundResult | null>(null);
  const [roadLayoutY, setRoadLayoutY] = useState(0);
  const [roadLayoutHeight, setRoadLayoutHeight] = useState(0);
  const [resultCardHeight, setResultCardHeight] = useState(0);
  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isExchangeOpen, setIsExchangeOpen] = useState(false);
  const [isAddPayoutOpen, setIsAddPayoutOpen] = useState(false);
  const [exchangeFeedback, setExchangeFeedback] = useState<{ title: string; message: string } | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(INITIAL_SETTINGS);
  const [difficultyId, setDifficultyId] = useState<DifficultyId>('easy');
  const [stepOptionId, setStepOptionId] = useState<StepOptionId>('default');
  const [isDifficultyOpen, setIsDifficultyOpen] = useState(false);
  const [isStepsOpen, setIsStepsOpen] = useState(false);
  const [balance, setBalance] = useState(initialBalance);
  /** Накопленный долларовый баланс из обменов 10 000 монет → $5. Переживает закрытие экрана Exchange. */
  const [usdBalance, setUsdBalance] = useState(0);
  const [lowBalanceBonusToastVisible, setLowBalanceBonusToastVisible] = useState(false);
  const [mouseShowJumpSprite, setMouseShowJumpSprite] = useState(false);
  const mouseProgress = useRef(new Animated.Value(0)).current;
  const mouseBounce = useRef(new Animated.Value(0)).current;
  const mouseSquash = useRef(new Animated.Value(1)).current;
  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultAutoCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Пока true — при следующем провале ниже порога начислится бонус; после выдачи false до возврата баланса ≥ порога. */
  const lowBalanceBonusArmedRef = useRef(true);
  const lowBalanceBonusToastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedDifficulty = DIFFICULTY_OPTIONS.find(option => option.id === difficultyId)!;
  const selectedStepOption = STEP_OPTIONS.find(option => option.id === stepOptionId)!;
  const runMaxStep = selectedStepOption.value;
  const multiplierTrack = Array.from({ length: runMaxStep + 1 }, (_, index) => {
    const mappedBaseIndex = Math.min(index, baseMultiplierTrack.length - 1);
    const baseValue = baseMultiplierTrack[mappedBaseIndex];
    const scaledValue = baseValue * selectedDifficulty.multiplier;
    return Number(scaledValue.toFixed(2));
  });

  const getMaxAllowedBet = (currentBalance: number) =>
    Number(Math.max(0, currentBalance * MAX_BET_BALANCE_SHARE).toFixed(2));

  const clampBetToLimits = (nextBet: number, currentBalance: number) => {
    const maxAllowedBet = getMaxAllowedBet(currentBalance);
    const minAllowedBet = Math.min(MIN_BET, maxAllowedBet);

    return Number(Math.min(maxAllowedBet, Math.max(minAllowedBet, nextBet)).toFixed(2));
  };

  useEffect(
    () => () => {
      if (runIntervalRef.current) {
        clearInterval(runIntervalRef.current);
      }
      if (finishTimeoutRef.current) {
        clearTimeout(finishTimeoutRef.current);
      }
      if (resultAutoCloseTimeoutRef.current) {
        clearTimeout(resultAutoCloseTimeoutRef.current);
      }
      if (lowBalanceBonusToastTimeoutRef.current) {
        clearTimeout(lowBalanceBonusToastTimeoutRef.current);
        lowBalanceBonusToastTimeoutRef.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    if (balance + 1e-9 >= LOW_BALANCE_BONUS_THRESHOLD) {
      lowBalanceBonusArmedRef.current = true;
      return;
    }
    if (!lowBalanceBonusArmedRef.current) {
      return;
    }
    lowBalanceBonusArmedRef.current = false;
    setBalance(previousBalance =>
      Number((previousBalance + LOW_BALANCE_BONUS_AMOUNT).toFixed(2)),
    );
    if (lowBalanceBonusToastTimeoutRef.current) {
      clearTimeout(lowBalanceBonusToastTimeoutRef.current);
    }
    setLowBalanceBonusToastVisible(true);
    lowBalanceBonusToastTimeoutRef.current = setTimeout(() => {
      lowBalanceBonusToastTimeoutRef.current = null;
      setLowBalanceBonusToastVisible(false);
    }, LOW_BALANCE_BONUS_TOAST_MS);
  }, [balance]);

  useEffect(() => {
    gameAudio.setMusicMode('game');
    gameAudio.setMusicVolume(INITIAL_SETTINGS.music);
    gameAudio.setEffectsVolume(INITIAL_SETTINGS.sound);
  }, []);

  useEffect(() => {
    gameAudio.setMusicVolume(settings.music);
  }, [settings.music]);

  useEffect(() => {
    gameAudio.setEffectsVolume(settings.sound);
  }, [settings.sound]);

  useEffect(() => {
    if (isRunActive) {
      return;
    }
    setBet(previousBet => {
      const clampedBet = clampBetToLimits(previousBet, balance);
      return previousBet === clampedBet ? previousBet : clampedBet;
    });
  }, [balance, isRunActive]);

  useEffect(() => {
    if (resultAutoCloseTimeoutRef.current) {
      clearTimeout(resultAutoCloseTimeoutRef.current);
      resultAutoCloseTimeoutRef.current = null;
    }

    if (roundResult?.type === 'lose') {
      resultAutoCloseTimeoutRef.current = setTimeout(() => {
        applyRoundReset();
      }, LOSE_RESULT_AUTO_CLOSE_MS);
    } else if (roundResult?.type === 'win') {
      resultAutoCloseTimeoutRef.current = setTimeout(() => {
        applyRoundReset();
      }, WIN_RESULT_AUTO_CLOSE_MS);
    }

    return () => {
      if (resultAutoCloseTimeoutRef.current) {
        clearTimeout(resultAutoCloseTimeoutRef.current);
        resultAutoCloseTimeoutRef.current = null;
      }
    };
  }, [roundResult]);

  const getStepAnimationTimings = (stepIntervalMs: number) => {
    const timingScale = stepIntervalMs / NORMAL_RUN_INTERVAL_MS;

    return {
      progress: Math.min(420, Math.max(150, stepIntervalMs - 40)),
      bounceUp: Math.max(70, Math.round(190 * timingScale)),
      bounceDown: Math.max(90, Math.round(230 * timingScale)),
    };
  };

  const animateMouseToStep = (step: number, stepIntervalMs: number) => {
    const animationTimings = getStepAnimationTimings(stepIntervalMs);
    mouseBounce.setValue(0);
    mouseSquash.setValue(1);
    setMouseShowJumpSprite(true);

    Animated.parallel([
      Animated.timing(mouseProgress, {
        toValue: step / (multiplierTrack.length - 1),
        duration: animationTimings.progress,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.parallel([
          Animated.timing(mouseBounce, {
            toValue: -26,
            duration: animationTimings.bounceUp,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(mouseSquash, {
            toValue: 1.1,
            duration: animationTimings.bounceUp,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(mouseBounce, {
            toValue: 0,
            duration: animationTimings.bounceDown,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(mouseSquash, {
            toValue: 1,
            duration: animationTimings.bounceDown,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start(({ finished }) => {
      if (finished) {
        setMouseShowJumpSprite(false);
      }
    });
  };

  const stopRun = () => {
    if (runIntervalRef.current) {
      clearInterval(runIntervalRef.current);
      runIntervalRef.current = null;
    }
    if (finishTimeoutRef.current) {
      clearTimeout(finishTimeoutRef.current);
      finishTimeoutRef.current = null;
    }

    mouseBounce.stopAnimation(() => {
      mouseBounce.setValue(0);
    });
    mouseSquash.stopAnimation(() => {
      mouseSquash.setValue(1);
    });
    setMouseShowJumpSprite(false);
    setIsRunActive(false);
  };

  const startRun = () => {
    gameAudio.playUiClick();
    if (finishTimeoutRef.current) {
      return;
    }

    let stepBeforeJump = currentStep;
    if (!isRunActive) {
      if (balance < bet) {
        Alert.alert('Not enough coins', 'Пополните баланс в магазине или уменьшите ставку.');
        return;
      }

      if (resultAutoCloseTimeoutRef.current) {
        clearTimeout(resultAutoCloseTimeoutRef.current);
        resultAutoCloseTimeoutRef.current = null;
      }

      setBalance(previousBalance => Number((previousBalance - bet).toFixed(2)));
      setIsLose(false);
      setRoundResult(null);
      setCurrentStep(0);
      mouseProgress.setValue(0);
      mouseBounce.setValue(0);
      mouseSquash.setValue(1);
      setIsRunActive(true);
      stepBeforeJump = 0;
    }

    const finishDelayMs = getStepAnimationTimings(NORMAL_RUN_INTERVAL_MS).progress + 10;
    const nextStep = Math.min(stepBeforeJump + 1, multiplierTrack.length - 1);

    if (nextStep === stepBeforeJump) {
      return;
    }

    setCurrentStep(nextStep);
    animateMouseToStep(nextStep, NORMAL_RUN_INTERVAL_MS);
    gameAudio.playStep();

    const difficultyLoseConfig = LOSE_CHANCE_BY_DIFFICULTY[difficultyId];
    const loseChancePercent = Math.min(
      MAX_LOSE_CHANCE_PERCENT,
      difficultyLoseConfig.base + nextStep * difficultyLoseConfig.perStep,
    );
    const isLoseStep =
      nextStep > 0 && nextStep < multiplierTrack.length - 1 && Math.random() * 100 < loseChancePercent;

    if (isLoseStep) {
      gameAudio.playLose();
      finishTimeoutRef.current = setTimeout(() => {
        setIsLose(true);
        stopRun();
        setRoundResult({ type: 'lose' });
      }, finishDelayMs);
      return;
    }

    if (nextStep >= multiplierTrack.length - 1) {
      finishTimeoutRef.current = setTimeout(() => {
        stopRun();
        const finalMultiplier = multiplierTrack[nextStep];
        const payout = Number((bet * finalMultiplier).toFixed(2));
        setBalance(previousBalance => Number((previousBalance + payout).toFixed(2)));
        gameAudio.playWin();
        setRoundResult({
          type: 'win',
          multiplier: finalMultiplier,
          amount: payout,
        });
      }, finishDelayMs);
    }
  };

  const collectWin = () => {
    if (!isRunActive) {
      return;
    }
    gameAudio.playWin();

    const currentStepProgress =
      multiplierTrack.length > 1 ? currentStep / (multiplierTrack.length - 1) : 0;
    const currentMultiplier = multiplierTrack[currentStep];
    const payout = Number((bet * currentMultiplier).toFixed(2));
    setBalance(previousBalance => Number((previousBalance + payout).toFixed(2)));
    setRoundResult({
      type: 'win',
      multiplier: currentMultiplier,
      amount: payout,
    });
    mouseProgress.stopAnimation(() => {
      mouseProgress.setValue(currentStepProgress);
    });

    stopRun();
  };

  const applyRoundReset = () => {
    stopRun();
    setIsLose(false);
    setRoundResult(null);
    setCurrentStep(0);
    mouseProgress.setValue(0);
    mouseBounce.setValue(0);
    mouseSquash.setValue(1);
  };

  const resetRunAndBet = () => {
    if (isRunActive) {
      return;
    }
    gameAudio.playUiClick();
    applyRoundReset();
    setBet(MIN_BET);
  };

  const closeResultOverlay = () => {
    gameAudio.playUiClick();
    if (resultAutoCloseTimeoutRef.current) {
      clearTimeout(resultAutoCloseTimeoutRef.current);
      resultAutoCloseTimeoutRef.current = null;
    }
    applyRoundReset();
  };

  const increaseBet = (step = BET_STEP) => {
    gameAudio.playUiClick();
    setBet(previousBet => clampBetToLimits(previousBet + step, balance));
  };

  const increaseBetOnHold = () => {
    setBet(previousBet => clampBetToLimits(previousBet + BET_HOLD_INCREASE_STEP, balance));
  };

  const decreaseBetOnHold = () => {
    setBet(previousBet => clampBetToLimits(previousBet - BET_HOLD_INCREASE_STEP, balance));
  };

  const decreaseBet = () => {
    gameAudio.playUiClick();
    setBet(previousBet => clampBetToLimits(previousBet - BET_STEP, balance));
  };

  const handleBetInputChange = (nextBet: number) => {
    if (isRunActive) {
      return;
    }
    setBet(clampBetToLimits(nextBet, balance));
  };

  const toggleTheme = () => {
    gameAudio.playUiClick();
    setIsDarkTheme(previousTheme => !previousTheme);
  };

  const selectDifficulty = (nextId: DifficultyId) => {
    if (isRunActive) {
      return;
    }
    gameAudio.playUiClick();
    stopRun();
    setDifficultyId(nextId);
    setCurrentStep(0);
    mouseProgress.setValue(0);
    mouseBounce.setValue(0);
    mouseSquash.setValue(1);
    setIsDifficultyOpen(false);
  };

  const selectStepOption = (nextId: StepOptionId) => {
    if (isRunActive) {
      return;
    }
    gameAudio.playUiClick();
    stopRun();
    setStepOptionId(nextId);
    setCurrentStep(0);
    mouseProgress.setValue(0);
    mouseBounce.setValue(0);
    mouseSquash.setValue(1);
    setIsStepsOpen(false);
  };

  const toggleDifficultyMenu = () => {
    if (isRunActive) {
      return;
    }
    gameAudio.playUiClick();
    setIsDifficultyOpen(previous => {
      const next = !previous;
      if (next) {
        setIsStepsOpen(false);
      }
      return next;
    });
  };

  const toggleStepsMenu = () => {
    if (isRunActive) {
      return;
    }
    gameAudio.playUiClick();
    setIsStepsOpen(previous => {
      const next = !previous;
      if (next) {
        setIsDifficultyOpen(false);
      }
      return next;
    });
  };

  const handleHeaderButtonPress = (buttonName: HeaderButtonKey) => {
    gameAudio.playUiClick();
    if (buttonName === 'Settings') {
      setIsSettingsOpen(true);
      return;
    }
    if (buttonName === 'Wheel') {
      setIsWheelOpen(true);
      return;
    }
    if (buttonName === 'Store') {
      setIsShopOpen(true);
      return;
    }
    if (buttonName === 'Exchange') {
      setIsExchangeOpen(true);
      return;
    }
    if (buttonName === 'Trophy') {
      setIsLeaderboardOpen(true);
    }
  };

  const handlePackPurchase = async (pack: ShopPack) => {
    if (isPurchasing) {
      return;
    }
    setIsPurchasing(true);
    try {
      await purchaseProduct(pack.id);
      setBalance(previousBalance => {
        const nextBalance = previousBalance + pack.coins;
        Alert.alert(
          'Purchase confirmed',
          `${pack.title} purchased for $${pack.priceUsd.toFixed(2)}.\n+${pack.coins.toLocaleString()} coins credited.\nNew balance: ${nextBalance.toLocaleString()} coins.`,
        );
        return nextBalance;
      });
      reportEvent('purchase_success', { productId: pack.id, coins: pack.coins });
    } catch (error) {
      showPurchaseError(error);
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <>
    <ImageBackground
      source={
        isDarkTheme
          ? require('../../assets/images/splash-bg-dark.png')
          : require('../../assets/images/splash-bg-light.png')
      }
      style={[styles.background, { backgroundColor: splashUnderlayForTheme(isDarkTheme) }]}
      resizeMode="cover"
      {...androidRasterImageProps}
    >
      <SafeAreaView style={styles.gameContainer} edges={['left', 'right', 'bottom']}>
        {isExchangeOpen ? (
          <ExchangeScreen
            embeddedInGameScreen
            onClose={() => setIsExchangeOpen(false)}
            onPlayToStart={() => {
              setIsExchangeOpen(false);
            }}
            onAddPayout={() => {
              setIsAddPayoutOpen(true);
            }}
            coinsBalance={balance}
            usdBalance={usdBalance}
            isDarkMode={isDarkTheme}
            onConvertCoinsToUsd={(coinsSpent: number, usdReceived: number) => {
              setBalance(previousBalance => Number((previousBalance - coinsSpent).toFixed(2)));
              setUsdBalance(previousUsd => Number((previousUsd + usdReceived).toFixed(2)));
            }}
            onExchange={(coinsSpent: number, usdReceived: number) => {
              setIsExchangeOpen(false);
              setUsdBalance(previousUsd => Math.max(0, Number((previousUsd - usdReceived).toFixed(2))));
              setExchangeFeedback({
                title: 'EXCHANGE SUBMITTED',
                message: `You exchanged ${coinsSpent.toLocaleString()} coins for $${usdReceived.toFixed(2)}.`,
              });
            }}
          />
        ) : (
          <>
        <GameHeader onButtonPress={handleHeaderButtonPress} isDarkTheme={isDarkTheme} balance={balance} />

        <View style={styles.gameBody}>
          <View style={styles.gameplayLayout}>
            <View
              style={styles.roadLayoutWrapper}
              onLayout={event => {
                setRoadLayoutY(event.nativeEvent.layout.y);
                setRoadLayoutHeight(event.nativeEvent.layout.height);
              }}
            >
              <GameRoad
                mouseProgress={mouseProgress}
                mouseBounce={mouseBounce}
                mouseSquash={mouseSquash}
                useJumpSprite={mouseShowJumpSprite}
                isLose={isLose}
                currentStep={currentStep}
                multipliers={multiplierTrack}
              />
            </View>

            <View style={styles.lowerContentContainer}>
              <BetControls
                bet={bet}
                onBetChange={handleBetInputChange}
                onDecrease={decreaseBet}
                onIncrease={increaseBet}
                onDecreaseHold={decreaseBetOnHold}
                onIncreaseHold={increaseBetOnHold}
                disabled={isRunActive}
              />
              <Text style={styles.startHintText}>{isRunActive ? 'RUNNING...' : 'GO TO START'}</Text>

              <View style={styles.centerControlsRow}>
                <View style={styles.centerControlsSide}>
                  <Pressable
                    style={styles.themeToggleButton}
                    onPress={toggleTheme}
                    hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                    accessibilityRole="button"
                    accessibilityLabel="Theme"
                  >
                    <Image
                      source={
                        isDarkTheme
                          ? require('../../assets/images/theme-toggle-dark.png')
                          : require('../../assets/images/theme-toggle-light.png')
                      }
                      style={styles.themeToggleImage}
                      resizeMode="contain"
                      {...androidRasterImageProps}
                    />
                  </Pressable>
                </View>

                <View style={styles.centerStartColumn}>
                  <Pressable style={styles.startButton} onPress={startRun}>
                    <Image
                      source={require('../../assets/images/start-game-button-user.png')}
                      style={styles.startButtonImage}
                      resizeMode="contain"
                      {...androidRasterImageProps}
                    />
                  </Pressable>
                  <Pressable
                    style={[styles.collectButton, !isRunActive && styles.collectButtonDisabled]}
                    onPress={collectWin}
                    disabled={!isRunActive}
                  >
                    <Text
                      style={styles.collectButtonText}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.78}
                    >
                      Collect
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.centerControlsSide} />
              </View>

              <View style={styles.settingsRow}>
                <View style={styles.settingGroup}>
                  <Text style={styles.settingLabel}>DIFFICULTY</Text>
                  <View style={styles.settingSelectContainer}>
                    <Pressable
                      style={[styles.settingValueButton, isRunActive && styles.settingValueButtonDisabled]}
                      onPress={toggleDifficultyMenu}
                      disabled={isRunActive}
                    >
                      <Text style={styles.settingSelectedText}>{selectedDifficulty.label}</Text>
                      <Text style={styles.settingArrowIcon}>{'◀'}</Text>
                    </Pressable>
                    {isDifficultyOpen ? (
                      <View style={styles.settingDropdown}>
                        {DIFFICULTY_OPTIONS.map(option => (
                          <Pressable
                            key={option.id}
                            style={styles.settingDropdownItem}
                            onPress={() => selectDifficulty(option.id)}
                          >
                            <Text
                              style={[
                                styles.settingValueText,
                                difficultyId === option.id && styles.settingDropdownItemActiveText,
                              ]}
                            >
                              {option.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                  </View>
                </View>

                <View style={styles.settingGroup}>
                  <Text
                    style={styles.settingLabel}
                    accessibilityRole="header"
                    accessibilityLabel="Длина дорожки в шагах до максимального множителя"
                  >
                    ROAD STEPS
                  </Text>
                  <View style={styles.settingSelectContainer}>
                    <Pressable
                      style={[styles.settingValueButton, isRunActive && styles.settingValueButtonDisabled]}
                      onPress={toggleStepsMenu}
                      disabled={isRunActive}
                      accessibilityHint="Сколько клеток на дорожке и до какого шага растёт множитель"
                    >
                      <Text style={styles.settingSelectedText}>{selectedStepOption.label}</Text>
                      <Text style={styles.settingArrowIcon}>{'◀'}</Text>
                    </Pressable>
                    {isStepsOpen ? (
                      <View style={styles.settingDropdown}>
                        {STEP_OPTIONS.map(option => (
                          <Pressable
                            key={option.id}
                            style={styles.settingDropdownItem}
                            onPress={() => selectStepOption(option.id)}
                          >
                            <Text
                              style={[
                                styles.settingValueText,
                                stepOptionId === option.id && styles.settingDropdownItemActiveText,
                              ]}
                            >
                              {option.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                  </View>
                </View>

                <View style={styles.resetIconColumn}>
                  <View style={styles.resetIconLabelSpacer} />
                  <Pressable
                    style={[styles.resetIconButton, isRunActive && styles.resetIconButtonDisabled]}
                    onPress={resetRunAndBet}
                    disabled={isRunActive}
                    hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                    accessibilityRole="button"
                    accessibilityLabel="Сбросить раунд и ставку"
                    accessibilityHint={
                      isRunActive
                        ? 'Недоступно во время бега мыши'
                        : 'Сбрасывает ставку к минимуму и очищает дорожку'
                    }
                  >
                    <Image
                      source={require('../../assets/images/reset-round-button.png')}
                      style={styles.resetIconImage}
                      resizeMode="contain"
                      {...androidRasterImageProps}
                    />
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.bottomStatsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statsBlock}>
              <Text style={[styles.statsLabel, styles.statsLabelBet]}>BET</Text>
              <Text style={[styles.statsValue, styles.statsValueBet]}>{bet.toFixed(2)}</Text>
            </View>
            <View style={styles.statsBlock}>
              <Text style={[styles.statsLabel, styles.statsLabelWin]}>WIN</Text>
              <Text style={[styles.statsValue, styles.statsValueWin]}>
                {isRunActive ? (bet * multiplierTrack[currentStep]).toFixed(2) : '0.00'}
              </Text>
            </View>
          </View>
        </View>
          </>
        )}
      </SafeAreaView>

      {lowBalanceBonusToastVisible ? (
        <View
          style={[styles.lowBalanceBonusToastWrap, { top: insets.top + 10 }]}
          pointerEvents="none"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          <View style={styles.lowBalanceBonusToastInner}>
            <Text style={styles.lowBalanceBonusToastTitle}>You bonus!</Text>
            <Text style={styles.lowBalanceBonusToastAmount}>
              +{LOW_BALANCE_BONUS_AMOUNT} coins
            </Text>
          </View>
        </View>
      ) : null}

      <WheelOfLuckScreen
        visible={isWheelOpen}
        onClose={() => setIsWheelOpen(false)}
        isDarkMode={isDarkTheme}
        onReward={coinsReward => {
          setBalance(previousBalance => Number((previousBalance + coinsReward).toFixed(2)));
        }}
      />
      <LeaderboardScreen
        visible={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        isDarkMode={isDarkTheme}
      />
      <ShopScreen
        visible={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        onPurchase={handlePackPurchase}
        isDarkMode={isDarkTheme}
        isPurchasing={isPurchasing}
      />
      {roundResult ? (
        <View style={styles.resultOverlay}>
          <Pressable style={styles.resultOverlayBackdrop} onPress={closeResultOverlay} />
          <Pressable
            style={[
              styles.resultCard,
              {
                // небольшое смещение вниз относительно дорожки
                // чтобы алерт не перекрывал верхние элементы дорожки
                // и выглядел "приклеенным" к зоне игры
                marginTop: Math.max(
                  8,
                  roadLayoutY +
                    roadLayoutHeight / 2 -
                    (resultCardHeight > 0 ? resultCardHeight / 2 : 0) +
                    116,
                ),
              },
            ]}
            onLayout={event => {
              const nextHeight = event.nativeEvent.layout.height;
              if (nextHeight > 0 && nextHeight !== resultCardHeight) {
                setResultCardHeight(nextHeight);
              }
            }}
            onPress={closeResultOverlay}
          >
            <Image
              source={roundResult.type === 'lose' ? LOSE_ALERT_IMAGE : WIN_ALERT_IMAGE}
              style={styles.resultImage}
              resizeMode="contain"
              {...androidRasterImageProps}
            />
            {roundResult.type === 'win' ? (
              <View pointerEvents="none" style={styles.winResultTextWrapper}>
                <Text style={styles.winResultTitle}>YOU WON</Text>
                <Text style={styles.winResultAmount} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.62}>
                  {roundResult.amount.toFixed(2)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      ) : null}
    </ImageBackground>
    <AddPayoutMethodScreen
      visible={isAddPayoutOpen}
      onClose={() => setIsAddPayoutOpen(false)}
      isDarkMode={isDarkTheme}
    />
    <ExchangeFeedbackModal
      visible={exchangeFeedback !== null}
      onClose={() => setExchangeFeedback(null)}
      title={exchangeFeedback?.title ?? ''}
      message={exchangeFeedback?.message ?? ''}
    />
    <SettingsModal
      visible={isSettingsOpen}
      value={settings}
      onChange={setSettings}
      onClose={() => setIsSettingsOpen(false)}
    />
    </>
  );
}

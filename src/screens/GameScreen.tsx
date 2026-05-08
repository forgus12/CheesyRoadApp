import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Image, ImageBackground, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BetControls } from '../components/BetControls';
import { GameHeader } from '../components/GameHeader';
import type { HeaderButtonKey } from '../components/GameHeader';
import { GameRoad } from '../components/GameRoad';
import { SettingsModal, type GameSettings } from '../components/SettingsModal';
import { multiplierTrack as baseMultiplierTrack } from '../constants/game';
import { ExchangeScreen } from './ExchangeScreen';
import { LeaderboardScreen } from './LeaderboardScreen';
import { ShopScreen, type ShopPack } from './ShopScreen';
import { WheelOfLuckScreen } from './WheelOfLuckScreen';
import { gameScreenStyles as styles } from '../styles/gameScreenStyles';
import { gameAudio } from '../services/gameAudio';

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
const FAST_RUN_INTERVAL_MS = 320;
const MIN_BET = 0.1;
const MAX_BET = 10;
const BET_STEP = 0.1;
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

export function GameScreen({ initialBalance = 1000 }: GameScreenProps) {
  const [isRunActive, setIsRunActive] = useState(false);
  const [isSpeedBoostActive, setIsSpeedBoostActive] = useState(false);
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
  const [isExchangeOpen, setIsExchangeOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(INITIAL_SETTINGS);
  const [difficultyId, setDifficultyId] = useState<DifficultyId>('easy');
  const [stepOptionId, setStepOptionId] = useState<StepOptionId>('default');
  const [isDifficultyOpen, setIsDifficultyOpen] = useState(false);
  const [isStepsOpen, setIsStepsOpen] = useState(false);
  const [balance, setBalance] = useState(initialBalance);
  const mouseProgress = useRef(new Animated.Value(0)).current;
  const mouseBounce = useRef(new Animated.Value(0)).current;
  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedDifficulty = DIFFICULTY_OPTIONS.find(option => option.id === difficultyId)!;
  const selectedStepOption = STEP_OPTIONS.find(option => option.id === stepOptionId)!;
  const runMaxStep = selectedStepOption.value;
  const multiplierTrack = Array.from({ length: runMaxStep + 1 }, (_, index) => {
    const mappedBaseIndex = Math.min(index, baseMultiplierTrack.length - 1);
    const baseValue = baseMultiplierTrack[mappedBaseIndex];
    const scaledValue = baseValue * selectedDifficulty.multiplier;
    return Number(scaledValue.toFixed(2));
  });

  useEffect(
    () => () => {
      if (runIntervalRef.current) {
        clearInterval(runIntervalRef.current);
      }
      if (finishTimeoutRef.current) {
        clearTimeout(finishTimeoutRef.current);
      }
    },
    [],
  );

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

    Animated.parallel([
      Animated.timing(mouseProgress, {
        toValue: step / (multiplierTrack.length - 1),
        duration: animationTimings.progress,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(mouseBounce, {
          toValue: -16,
          duration: animationTimings.bounceUp,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(mouseBounce, {
          toValue: 0,
          duration: animationTimings.bounceDown,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const startRunInterval = (stepIntervalMs: number) => {
    if (runIntervalRef.current) {
      clearInterval(runIntervalRef.current);
      runIntervalRef.current = null;
    }

    const finishDelayMs = getStepAnimationTimings(stepIntervalMs).progress + 10;

    runIntervalRef.current = setInterval(() => {
      setCurrentStep(previousStep => {
        const nextStep = Math.min(previousStep + 1, multiplierTrack.length - 1);
        animateMouseToStep(nextStep, stepIntervalMs);
        gameAudio.playStep();

        const difficultyLoseConfig = LOSE_CHANCE_BY_DIFFICULTY[difficultyId];
        const loseChancePercent = Math.min(
          MAX_LOSE_CHANCE_PERCENT,
          difficultyLoseConfig.base + nextStep * difficultyLoseConfig.perStep,
        );
        const isLoseStep =
          nextStep > 0 &&
          nextStep < multiplierTrack.length - 1 &&
          Math.random() * 100 < loseChancePercent;

        if (isLoseStep) {
          if (runIntervalRef.current) {
            clearInterval(runIntervalRef.current);
            runIntervalRef.current = null;
          }
          setIsLose(true);
          gameAudio.playLose();
          finishTimeoutRef.current = setTimeout(() => {
            stopRun();
            setRoundResult({ type: 'lose' });
          }, finishDelayMs);
          return nextStep;
        }

        if (nextStep >= multiplierTrack.length - 1) {
          if (runIntervalRef.current) {
            clearInterval(runIntervalRef.current);
            runIntervalRef.current = null;
          }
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
          return nextStep;
        }

        return nextStep;
      });
    }, stepIntervalMs);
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
    setIsSpeedBoostActive(false);
    setIsRunActive(false);
  };

  const startRun = () => {
    gameAudio.playUiClick();
    if (balance < bet) {
      Alert.alert('Not enough coins', 'Пополните баланс в магазине или уменьшите ставку.');
      return;
    }

    setBalance(previousBalance => Number((previousBalance - bet).toFixed(2)));
    setIsLose(false);
    setRoundResult(null);
    setCurrentStep(0);
    mouseProgress.setValue(0);
    mouseBounce.setValue(0);
    setIsSpeedBoostActive(false);
    setIsRunActive(true);

    startRunInterval(NORMAL_RUN_INTERVAL_MS);
  };

  const toggleSpeedBoost = () => {
    if (!isRunActive) {
      return;
    }
    gameAudio.playUiClick();

    const nextSpeedBoostState = !isSpeedBoostActive;
    setIsSpeedBoostActive(nextSpeedBoostState);
    startRunInterval(nextSpeedBoostState ? FAST_RUN_INTERVAL_MS : NORMAL_RUN_INTERVAL_MS);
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

  const resetRun = () => {
    gameAudio.playUiClick();
    stopRun();
    setIsLose(false);
    setRoundResult(null);
    setCurrentStep(0);
    mouseProgress.setValue(0);
    mouseBounce.setValue(0);
  };

  const closeResultOverlay = () => {
    gameAudio.playUiClick();
    resetRun();
  };

  const increaseBet = () => {
    gameAudio.playUiClick();
    setBet(previousBet => Math.min(MAX_BET, Number((previousBet + BET_STEP).toFixed(2))));
  };

  const decreaseBet = () => {
    gameAudio.playUiClick();
    setBet(previousBet => Math.max(MIN_BET, Number((previousBet - BET_STEP).toFixed(2))));
  };

  const toggleTheme = () => {
    gameAudio.playUiClick();
    setIsDarkTheme(previousTheme => !previousTheme);
  };

  const selectDifficulty = (nextId: DifficultyId) => {
    gameAudio.playUiClick();
    stopRun();
    setDifficultyId(nextId);
    setCurrentStep(0);
    mouseProgress.setValue(0);
    setIsDifficultyOpen(false);
  };

  const selectStepOption = (nextId: StepOptionId) => {
    gameAudio.playUiClick();
    stopRun();
    setStepOptionId(nextId);
    setCurrentStep(0);
    mouseProgress.setValue(0);
    setIsStepsOpen(false);
  };

  const toggleDifficultyMenu = () => {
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

  const handlePackPurchase = (pack: ShopPack) => {
    setBalance(previousBalance => {
      const nextBalance = previousBalance + pack.coins;
      Alert.alert(
        'Purchase confirmed',
        `${pack.title} purchased for $${pack.priceUsd.toFixed(2)}.\n+${pack.coins.toLocaleString()} coins credited.\nNew balance: ${nextBalance.toLocaleString()} coins.`,
      );
      return nextBalance;
    });
  };

  const formatMultiplier = (value: number) => {
    if (Number.isInteger(value)) {
      return value.toString();
    }
    return value.toFixed(2).replace(/\.?0+$/, '');
  };

  return (
    <ImageBackground
      source={
        isDarkTheme
          ? require('../../assets/images/splash-bg-dark.png')
          : require('../../assets/images/splash-bg-light.png')
      }
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.gameContainer} edges={['left', 'right', 'bottom']}>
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
                isLose={isLose}
                currentStep={currentStep}
                multipliers={multiplierTrack}
              />
            </View>

            <View style={styles.lowerContentContainer}>
              <BetControls bet={bet} onDecrease={decreaseBet} onIncrease={increaseBet} disabled={isRunActive} />
              <Text style={styles.startHintText}>{isRunActive ? 'RUNNING...' : 'GO TO START'}</Text>

              <View style={styles.centerControlsRow}>
                <View style={styles.centerControlsSide}>
                  <Pressable style={styles.themeToggleButton} onPress={toggleTheme}>
                    <Image
                      source={
                        isDarkTheme
                          ? require('../../assets/images/theme-toggle-dark.png')
                          : require('../../assets/images/theme-toggle-light.png')
                      }
                      style={styles.themeToggleImage}
                      resizeMode="contain"
                    />
                  </Pressable>
                </View>

                <View style={styles.centerControlsMiddle}>
                  <Pressable
                    style={styles.startButton}
                    onPress={isRunActive ? collectWin : startRun}
                  >
                    <Image
                      source={require('../../assets/images/start-game-button-user.png')}
                      style={styles.startButtonImage}
                      resizeMode="contain"
                    />
                  </Pressable>
                </View>

                <View style={styles.centerControlsSide}>
                  <Pressable
                    style={[
                      styles.collectButton,
                      !isRunActive && styles.speedButtonDisabled,
                      isSpeedBoostActive && styles.speedButtonActive,
                    ]}
                    onPress={toggleSpeedBoost}
                    accessibilityRole="button"
                    accessibilityLabel="Ускорить игру"
                  >
                    <Text style={styles.collectButtonText}>⚡</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.settingsRow}>
                <View style={styles.settingGroup}>
                  <Text style={styles.settingLabel}>DIFFICULTY</Text>
                  <View style={styles.settingSelectContainer}>
                    <Pressable style={styles.settingValueButton} onPress={toggleDifficultyMenu}>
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
                  <Text style={styles.settingLabel}>STEP TO MAX X</Text>
                  <View style={styles.settingSelectContainer}>
                    <Pressable style={styles.settingValueButton} onPress={toggleStepsMenu}>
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

                <Pressable style={styles.resetIconButton} onPress={resetRun}>
                  <Text style={styles.resetIconText}>↻</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.bottomStatsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statsBlock}>
              <Text style={styles.statsLabel}>BET</Text>
              <Text style={styles.statsValue}>{bet.toFixed(2)}</Text>
            </View>
            <View style={styles.statsBlock}>
              <Text style={styles.statsLabel}>WIN</Text>
              <Text style={styles.statsValue}>
                {isRunActive ? (bet * multiplierTrack[currentStep]).toFixed(2) : '0.00'}
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <WheelOfLuckScreen
        visible={isWheelOpen}
        onClose={() => setIsWheelOpen(false)}
        onReward={coinsReward => {
          setBalance(previousBalance => Number((previousBalance + coinsReward).toFixed(2)));
        }}
      />
      <LeaderboardScreen visible={isLeaderboardOpen} onClose={() => setIsLeaderboardOpen(false)} />
      <ShopScreen
        visible={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        onPurchase={handlePackPurchase}
      />
      <ExchangeScreen
        visible={isExchangeOpen}
        onClose={() => setIsExchangeOpen(false)}
        coinsBalance={balance}
        onExchange={(coinsSpent, usdReceived) => {
          setBalance(previousBalance => Number((previousBalance - coinsSpent).toFixed(2)));
          Alert.alert(
            'Exchange submitted',
            `You exchanged ${coinsSpent.toLocaleString()} coins for $${usdReceived.toFixed(2)}.`,
          );
        }}
      />
      <SettingsModal
        visible={isSettingsOpen}
        value={settings}
        onChange={setSettings}
        onClose={() => setIsSettingsOpen(false)}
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
            />
            {roundResult.type === 'win' ? (
              <View pointerEvents="none" style={styles.winResultTextWrapper}>
                <Text style={styles.winResultTitle}>YOU WON</Text>
                <Text style={styles.winResultAmount}>{roundResult.amount.toFixed(2)}</Text>
                <Text style={styles.winResultMultiplier}>X{formatMultiplier(roundResult.multiplier)}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      ) : null}
    </ImageBackground>
  );
}

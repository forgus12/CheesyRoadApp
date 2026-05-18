import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  ImageSourcePropType,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ExchangeFeedbackModal } from '../components/ExchangeFeedbackModal';
import { ModalScreenHeader } from '../components/ModalScreenHeader';
import { splashUnderlayForTheme } from '../constants/splashSurface';
import { gameAudio } from '../services/gameAudio';
import { androidRasterImageProps } from '../utils/androidImageQuality';

const IMG_ADD_PAYOUT = require('../../assets/images/generated/exchange-add-payout.png');
const IMG_PLAY_TO_START = require('../../assets/images/generated/exchange-play-to-start.png');
const IMG_PRIMARY = require('../../assets/images/generated/exchange-primary-button.png');
const COIN_ICON = require('../../assets/images/generated/ChatGPT_Image_23____._2026__.__14_01_21-Photoroom_2-74c73632-57d3-47c7-a244-6c7c1b256864.png');

const ASPECT_ADD = 334 / 75;
const ASPECT_PRIMARY = 334 / 118;
const ASPECT_PLAY = 160 / 45;

const MAINTENANCE_MODAL_TITLE = 'PLEASE WAIT';
const MAINTENANCE_MODAL_MESSAGE =
  "The good news: once we're back, every user will receive a special loyalty bonus. Hang tight, we're almost there!";

/** Курс как на макете: 10 000 монет → $5 */
const COINS_TIER = 10_000;
const USD_FOR_TIER = 5;
const USD_SLIDER_MIN = 1;
const USD_SLIDER_MAX_CAP = 100;
/** Минимальная сумма, при которой доступна сама кнопка Exchange. */
const MIN_PAYOUT_USD = 100;
/** Визуальная шкала слайдера (ползунок позиционируется как доля от неё). */
const USD_TRACK_MIN = 0;
const USD_TRACK_MAX = 100;

/** Simple Icons (CC0) — в `assets/images/payment` нет `payment-venmo.png`. */
const VENMO_SI_PATH =
  'M21.772 13.119c-.267 0-.381-.251-.38-.655 0-.533.121-1.575.712-1.575.267 0 .357.243.357.598 0 .533-.13 1.632-.689 1.632Zm.502-3.377c-1.677 0-2.405 1.285-2.405 2.658 0 1.042.421 1.874 1.693 1.874 1.717 0 2.438-1.406 2.438-2.763 0-1.025-.462-1.769-1.726-1.769Zm-3.833 0c-.558 0-.964.17-1.393.477-.154-.275-.462-.477-.932-.477-.542 0-.947.219-1.247.437l-.04-.364H13.54l-.688 4.354h1.506l.479-3.053c.129-.065.323-.154.518-.154.145 0 .267.049.267.267 0 .056-.016.145-.024.218l-.429 2.722h1.498l.478-3.053c.138-.073.324-.154.51-.154.146 0 .268.049.268.267 0 .056-.017.145-.025.218l-.429 2.722h1.499l.461-2.908c.025-.153.049-.388.049-.549 0-.582-.267-.97-1.037-.97Zm-6.871 0c-.575 0-.98.219-1.287.421l-.017-.348H8.962l-.689 4.354H9.78l.478-3.053c.13-.065.324-.154.518-.154.147 0 .268.049.268.242 0 .081-.024.227-.032.299l-.422 2.666h1.499l.462-2.908c.024-.153.049-.388.049-.549 0-.582-.268-.97-1.03-.97Zm-5.631 1.834c.041-.485.413-.824.697-.824.162 0 .299.097.299.291 0 .404-.713.533-.996.533Zm.843-1.834c-1.604 0-2.382 1.39-2.382 2.698 0 1.01.478 1.817 1.814 1.817.527 0 1.07-.113 1.418-.282l.186-1.26c-.494.25-.874.347-1.271.347-.365 0-.64-.194-.64-.687.826-.008 2.252-.347 2.252-1.453 0-.687-.494-1.18-1.377-1.18Zm-4.239.267c.089.186.146.412.146.743 0 .606-.429 1.494-.777 2.06l-.373-2.989L0 9.969l.705 4.2h1.757c.77-1.01 1.718-2.448 1.718-3.554 0-.347-.073-.622-.235-.889l-1.402.283Z';

type PaymentMethod = {
  id: string;
  label: string;
  icon?: ImageSourcePropType;
  venmoSvg?: boolean;
};

const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'paypal', label: 'PayPal', icon: require('../../assets/images/payment/payment-paypal.png') },
  { id: 'venmo', label: 'Venmo', venmoSvg: true },
  { id: 'visa', label: 'Visa', icon: require('../../assets/images/payment/payment-visa.png') },
  { id: 'google-pay', label: 'Google Pay', icon: require('../../assets/images/payment/payment-google-pay.png') },
  { id: 'samsung-pay', label: 'Samsung Pay', icon: require('../../assets/images/payment/payment-samsung-pay.png') },
  { id: 'card', label: 'Card', icon: require('../../assets/images/payment/payment-card.png') },
  {
    id: 'cartes-bancaires',
    label: 'Cartes Bancaires',
    icon: require('../../assets/images/payment/payment-cartes-bancaires.png'),
  },
  { id: 'korean-cards', label: 'Korean Cards', icon: require('../../assets/images/payment/payment-korean-cards.png') },
  { id: 'payeer', label: 'Payeer', icon: require('../../assets/images/payment/payment-payeer.png') },
  { id: 'trc20', label: 'USDT (TRC20)', icon: require('../../assets/images/payment/payment-trc20.png') },
  { id: 'btc', label: 'Bitcoin', icon: require('../../assets/images/payment/payment-btc.png') },
  { id: 'eth', label: 'Ethereum', icon: require('../../assets/images/payment/payment-eth.png') },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

/** Долларовый баланс в формате `$X.XX`. */
function formatUsd(usd: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.max(0, usd));
}

function UsdAmountSlider({
  selectedUsd,
  onChange,
  clampMin,
  clampMax,
  disabled,
}: {
  selectedUsd: number;
  onChange: (usd: number) => void;
  clampMin: number;
  clampMax: number;
  disabled: boolean;
}) {
  const trackWidthRef = useRef(1);
  const [trackWidth, setTrackWidth] = useState(1);
  const valueRef = useRef(selectedUsd);
  const dragStartUsdRef = useRef(selectedUsd);
  const onChangeRef = useRef(onChange);
  const knobSize = 22;
  const knobRadius = knobSize / 2;

  useEffect(() => {
    valueRef.current = selectedUsd;
  }, [selectedUsd]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: () => !disabled,
        onPanResponderGrant: () => {
          dragStartUsdRef.current = valueRef.current;
        },
        onPanResponderMove: (_, g) => {
          if (disabled) {
            return;
          }
          const w = trackWidthRef.current || 1;
          const startNorm = dragStartUsdRef.current / USD_TRACK_MAX;
          const nextNorm = clamp01(startNorm + g.dx / w);
          const raw = Math.round(nextNorm * USD_TRACK_MAX);
          const clamped = Math.max(clampMin, Math.min(clampMax, raw));
          onChangeRef.current(clamped);
        },
      }),
    [disabled, clampMin, clampMax],
  );

  const trackFrac = selectedUsd / USD_TRACK_MAX;
  const knobLeft = trackFrac * trackWidth - knobRadius;
  const fillPct = Math.round(trackFrac * 100);

  return (
    <View style={[usdSliderStyles.wrap, disabled && usdSliderStyles.wrapDisabled]}>
      <View style={usdSliderStyles.labelsRow}>
        <Text style={usdSliderStyles.endLabel}>${USD_TRACK_MIN}</Text>
        <Text style={usdSliderStyles.endLabel}>${USD_TRACK_MAX}</Text>
      </View>
      <View
        style={usdSliderStyles.trackHit}
        onLayout={e => {
          const w = Math.max(1, Math.round(e.nativeEvent.layout.width));
          trackWidthRef.current = w;
          setTrackWidth(w);
        }}
        {...panResponder.panHandlers}
      >
        <View style={usdSliderStyles.trackBase} />
        <View style={[usdSliderStyles.trackFill, { width: `${fillPct}%` }]} />
        <View style={[usdSliderStyles.knob, { left: knobLeft }, disabled && usdSliderStyles.knobDisabled]} />
      </View>
      <Text style={[usdSliderStyles.valueHint, disabled && usdSliderStyles.valueHintDisabled]}>${selectedUsd}</Text>
    </View>
  );
}

type ExchangeScreenProps = {
  onClose: () => void;
  coinsBalance: number;
  /** Накопленный долларовый баланс пользователя (хранится в родителе). */
  usdBalance: number;
  /** Полный обмен «через слайдер» (вывод средств). */
  onExchange: (coinsSpent: number, usdReceived: number) => void;
  /**
   * Быстрый обмен по базовому курсу 10 000 → $5 (тап на текст курса).
   * Должен реально списать монеты и зачислить usd в родителе, чтобы
   * состояние пережило закрытие экрана.
   */
  onConvertCoinsToUsd: (coinsSpent: number, usdReceived: number) => void;
  onPlayToStart?: () => void;
  /** Открыть экран добавления способа выплаты (иначе — заглушка Alert). */
  onAddPayout?: () => void;
  isDarkMode?: boolean;
  /**
   * Рендер без собственного ImageBackground/SafeAreaView — используется, когда экран
   * уже лежит поверх общего фона игры (избегает размонтирования фона и мерцания).
   */
  embeddedInGameScreen?: boolean;
};

export function ExchangeScreen({
  onClose,
  coinsBalance,
  usdBalance,
  onExchange: _onExchange,
  onConvertCoinsToUsd,
  onPlayToStart,
  onAddPayout,
  isDarkMode = false,
  embeddedInGameScreen = false,
}: ExchangeScreenProps) {
  const { width: windowWidth } = useWindowDimensions();
  const [selectedUsd, setSelectedUsd] = useState(0);
  const [payoutMethodId, setPayoutMethodId] = useState('venmo');
  const [maintenanceModalVisible, setMaintenanceModalVisible] = useState(false);

  const availableCoins = Math.max(0, Math.floor(coinsBalance));
  const maxSliderUsd = Math.min(USD_SLIDER_MAX_CAP, Math.floor(usdBalance + 1e-9));
  const sliderEnabled = maxSliderUsd >= USD_SLIDER_MIN;

  useEffect(() => {
    setPayoutMethodId('venmo');
    setSelectedUsd(0);
    setMaintenanceModalVisible(false);
    // Только при входе на экран сбрасываются UI-настройки (выбранный способ выплаты,
    // значение слайдера, открытая модалка). Долларовый и монетный баланс живут
    // в родительском компоненте и сохраняются между открытиями.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!sliderEnabled) {
      setSelectedUsd(0);
      return;
    }
    setSelectedUsd(prev => Math.max(USD_SLIDER_MIN, Math.min(prev, maxSliderUsd)));
  }, [sliderEnabled, maxSliderUsd]);

  const layout = useMemo(() => {
    const cardPad = 32;
    const maxRowW = Math.min(334, Math.max(240, windowWidth - cardPad));
    return {
      rowW: maxRowW,
      addH: maxRowW / ASPECT_ADD,
      primaryH: maxRowW / ASPECT_PRIMARY,
    };
  }, [windowWidth]);

  const usdAmount = sliderEnabled ? selectedUsd : USD_SLIDER_MIN;
  /** Кнопка Exchange активна только при выборе суммы ≥ $100 и достаточном балансе. */
  const canExchange =
    sliderEnabled && usdAmount >= MIN_PAYOUT_USD && usdBalance + 1e-9 >= usdAmount;

  /** Следующий «полный» порог монет для полоски: 10k, 20k, 30k… */
  const progressTierGoal = Math.max(
    COINS_TIER,
    Math.ceil(availableCoins / COINS_TIER) * COINS_TIER,
  );
  const progressFill = clamp01(availableCoins / progressTierGoal);
  const progressShown = availableCoins;

  const handleAddPayout = () => {
    gameAudio.playUiClick();
    if (onAddPayout) {
      onAddPayout();
    } else {
      Alert.alert('Add payout method', 'Coming soon.');
    }
  };

  const handlePrimary = () => {
    if (!canExchange) {
      return;
    }
    gameAudio.playUiClick();
    setMaintenanceModalVisible(true);
  };

  /** Быстрый обмен по базовому курсу: 10 000 монет → $5 (накапливается в usdBalance родителя). */
  const canQuickExchangeTier = availableCoins >= COINS_TIER;
  const handleQuickExchangeTier = () => {
    if (!canQuickExchangeTier) {
      return;
    }
    gameAudio.playUiClick();
    onConvertCoinsToUsd(COINS_TIER, USD_FOR_TIER);
  };

  const handlePlayToStart = () => {
    gameAudio.playUiClick();
    if (onPlayToStart) {
      onPlayToStart();
    } else {
      onClose();
    }
  };

  const body = (
    <>
      <ModalScreenHeader title="EXCHANGE" onBack={onClose} backAccessibilityLabel="Back from exchange" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.card}>
              <Pressable
                style={({ pressed }) => [styles.rowPressable, pressed && styles.pressed]}
                onPress={handleAddPayout}
                accessibilityRole="button"
                accessibilityLabel="Add payout method"
              >
                <Image
                  source={IMG_ADD_PAYOUT}
                  style={{ width: layout.rowW, height: layout.addH }}
                  resizeMode="contain"
                  {...androidRasterImageProps}
                />
              </Pressable>

              <View style={styles.progressBlock}>
                <View style={styles.progressRow}>
                  <View style={styles.progressTrackOuter}>
                    <View style={[styles.progressFill, { width: `${Math.round(progressFill * 100)}%` }]} />
                  </View>
                  <Image source={COIN_ICON} style={styles.progressCoin} resizeMode="contain" {...androidRasterImageProps} />
                </View>

                <View style={styles.progressMetaRow}>
                  <Text style={styles.progressMetaText}>
                    {progressShown.toLocaleString()}/{progressTierGoal.toLocaleString()}
                  </Text>
                </View>
                <Pressable
                  style={({ pressed }) => [styles.playToStartPressable, pressed && styles.pressed]}
                  onPress={handlePlayToStart}
                  accessibilityRole="button"
                  accessibilityLabel="Play to start"
                >
                  <Image
                    source={IMG_PLAY_TO_START}
                    style={styles.playToStartImage}
                    resizeMode="contain"
                    {...androidRasterImageProps}
                  />
                </Pressable>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.ratePressable,
                  canQuickExchangeTier ? styles.ratePressableActive : styles.ratePressableInactive,
                  pressed && canQuickExchangeTier && styles.ratePressablePressed,
                ]}
                onPress={handleQuickExchangeTier}
                disabled={!canQuickExchangeTier}
                accessibilityRole="button"
                accessibilityState={{ disabled: !canQuickExchangeTier }}
                accessibilityLabel={`Exchange ${COINS_TIER.toLocaleString()} coins for ${USD_FOR_TIER} dollars`}
                hitSlop={4}
              >
                <View
                  style={[
                    styles.rateButtonOuter,
                    canQuickExchangeTier ? styles.rateButtonOuterActive : styles.rateButtonOuterInactive,
                  ]}
                  pointerEvents="none"
                >
                  {canQuickExchangeTier ? (
                    <>
                      <View style={styles.rateButtonRim} />
                      <View style={styles.rateButtonFace} />
                      <View style={styles.rateButtonGloss} />
                    </>
                  ) : null}
                  <Text
                    style={[
                      styles.rateText,
                      canQuickExchangeTier ? styles.rateTextActive : styles.rateTextInactive,
                    ]}
                  >
                    {`${COINS_TIER.toLocaleString()} = $${USD_FOR_TIER}`}
                  </Text>
                </View>
              </Pressable>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator
                style={styles.methodsScroll}
                contentContainerStyle={styles.methodsScrollContent}
                keyboardShouldPersistTaps="handled"
              >
                {PAYMENT_METHODS.map(m => {
                  const selected = payoutMethodId === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      style={({ pressed }) => [
                        styles.methodOuter,
                        selected && styles.methodOuterSelected,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        gameAudio.playUiClick();
                        setPayoutMethodId(m.id);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={m.label}
                      accessibilityState={{ selected }}
                    >
                      <View style={styles.methodFace}>
                        {m.venmoSvg ? (
                          <Svg width={30} height={30} viewBox="0 0 24 24" accessibilityElementsHidden>
                            <Path fill="#008CFF" d={VENMO_SI_PATH} />
                          </Svg>
                        ) : m.icon ? (
                          <Image
                            source={m.icon}
                            style={styles.methodIconImg}
                            resizeMode="contain"
                            {...androidRasterImageProps}
                          />
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.balanceBar}>
                <Text style={styles.balanceBarLeft}>BALANCE</Text>
                <Text
                  style={styles.balanceBarRight}
                  accessibilityLabel={`Balance ${formatUsd(usdBalance)}`}
                >
                  {formatUsd(usdBalance)}
                </Text>
              </View>

              <UsdAmountSlider
                selectedUsd={selectedUsd}
                onChange={setSelectedUsd}
                clampMin={USD_SLIDER_MIN}
                clampMax={maxSliderUsd}
                disabled={!sliderEnabled}
              />

              <Pressable
                style={({ pressed }) => [
                  styles.rowPressable,
                  styles.primaryWrap,
                  !canExchange && styles.disabled,
                  pressed && canExchange && styles.pressed,
                ]}
                onPress={handlePrimary}
                disabled={!canExchange}
                accessibilityRole="button"
                accessibilityState={{ disabled: !canExchange }}
                accessibilityLabel="Submit exchange"
              >
                <Image
                  source={IMG_PRIMARY}
                  style={{ width: layout.rowW, height: layout.primaryH }}
                  resizeMode="contain"
                  {...androidRasterImageProps}
                />
              </Pressable>

              <Text style={styles.footerHint}>Slide amount, then confirm exchange.</Text>
        </View>
      </ScrollView>
    </>
  );

  if (embeddedInGameScreen) {
    return (
      <View style={styles.exchangeRoot}>
        {body}
        <ExchangeFeedbackModal
          visible={maintenanceModalVisible}
          onClose={() => setMaintenanceModalVisible(false)}
          title={MAINTENANCE_MODAL_TITLE}
          message={MAINTENANCE_MODAL_MESSAGE}
        />
      </View>
    );
  }

  return (
    <View style={styles.exchangeRoot}>
      <ImageBackground
        source={
          isDarkMode
            ? require('../../assets/images/splash-bg-dark.png')
            : require('../../assets/images/splash-bg-light.png')
        }
        style={[styles.background, { backgroundColor: splashUnderlayForTheme(isDarkMode) }]}
        resizeMode="cover"
        {...androidRasterImageProps}
      >
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
          {body}
        </SafeAreaView>
      </ImageBackground>
      <ExchangeFeedbackModal
        visible={maintenanceModalVisible}
        onClose={() => setMaintenanceModalVisible(false)}
        title={MAINTENANCE_MODAL_TITLE}
        message={MAINTENANCE_MODAL_MESSAGE}
      />
    </View>
  );
}

const usdSliderStyles = StyleSheet.create({
  wrap: {
    width: '100%',
    marginTop: 6,
    marginBottom: 4,
  },
  wrapDisabled: {
    opacity: 0.55,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  endLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontFamily: 'Belanosima-Regular',
    fontSize: 14,
  },
  trackHit: {
    height: 28,
    justifyContent: 'center',
  },
  trackBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 9,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  trackFill: {
    position: 'absolute',
    left: 0,
    top: 9,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E8B224',
  },
  knob: {
    position: 'absolute',
    top: 3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F5D547',
    borderWidth: 2,
    borderColor: '#FFF6B8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.35,
    shadowRadius: 2,
    elevation: 3,
  },
  knobDisabled: {
    opacity: 0.9,
  },
  valueHint: {
    marginTop: 6,
    textAlign: 'center',
    color: '#F5D547',
    fontFamily: 'Belanosima-Bold',
    fontSize: 18,
  },
  valueHintDisabled: {
    color: 'rgba(245, 213, 71, 0.65)',
  },
});

const styles = StyleSheet.create({
  exchangeRoot: { flex: 1 },
  background: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 28,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    backgroundColor: 'rgba(13, 53, 80, 0.92)',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(120, 190, 255, 0.22)',
  },
  rowPressable: {
    alignItems: 'center',
  },
  primaryWrap: {
    marginTop: 10,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.45,
  },
  progressBlock: {
    marginTop: 16,
    width: '100%',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTrackOuter: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.38)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#E8B224',
  },
  progressCoin: {
    width: 28,
    height: 28,
  },
  progressMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 10,
  },
  playToStartPressable: {
    width: '100%',
    marginTop: 10,
    alignItems: 'center',
  },
  playToStartImage: {
    width: '100%',
    aspectRatio: ASPECT_PLAY,
  },
  progressMetaText: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Bold',
    fontSize: 16,
  },
  ratePressable: {
    alignSelf: 'stretch',
    marginTop: 18,
    marginBottom: 14,
    borderRadius: 22,
    overflow: 'hidden',
    padding: 3,
  },
  ratePressableActive: {
    backgroundColor: 'rgba(8, 52, 22, 0.45)',
    ...Platform.select({
      ios: {
        shadowColor: '#0a3010',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 4,
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
  ratePressableInactive: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    ...Platform.select({
      ios: { shadowOpacity: 0 },
      android: { elevation: 0 },
      default: {},
    }),
  },
  ratePressablePressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  rateButtonOuter: {
    position: 'relative',
    width: '100%',
    minHeight: 58,
    borderRadius: 19,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
  },
  rateButtonOuterActive: {
    backgroundColor: '#5EC938',
    borderTopColor: 'rgba(255, 255, 255, 0.55)',
    borderLeftColor: 'rgba(255, 255, 255, 0.28)',
    borderRightColor: 'rgba(12, 72, 22, 0.35)',
    borderBottomColor: 'rgba(12, 72, 22, 0.55)',
  },
  rateButtonOuterInactive: {
    backgroundColor: '#5A6470',
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
    borderLeftColor: 'rgba(255, 255, 255, 0.08)',
    borderRightColor: 'rgba(30, 36, 44, 0.5)',
    borderBottomColor: 'rgba(30, 36, 44, 0.65)',
  },
  rateButtonRim: {
    ...StyleSheet.absoluteFill,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    margin: 1,
  },
  rateButtonFace: {
    ...StyleSheet.absoluteFill,
    top: 3,
    bottom: 5,
    left: 4,
    right: 4,
    borderRadius: 15,
    backgroundColor: '#78E852',
    opacity: 0.95,
  },
  rateButtonGloss: {
    position: 'absolute',
    top: 5,
    left: '10%',
    right: '10%',
    height: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.38)',
  },
  rateText: {
    zIndex: 2,
    width: '100%',
    textAlign: 'center',
    fontFamily: 'Belanosima-Bold',
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: 0.4,
  },
  rateTextActive: {
    color: '#143D12',
    textShadowColor: 'rgba(255, 255, 255, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 0.5,
  },
  rateTextInactive: {
    color: 'rgba(237, 235, 255, 0.72)',
    textShadowColor: 'transparent',
  },
  methodsScroll: {
    marginBottom: 16,
    flexGrow: 0,
  },
  methodsScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingLeft: 2,
    paddingRight: 12,
    gap: 10,
  },
  methodOuter: {
    padding: 2,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'transparent',
    flexShrink: 0,
  },
  methodOuterSelected: {
    borderColor: '#FFFFFF',
  },
  methodFace: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  methodIconImg: {
    width: 34,
    height: 34,
  },
  balanceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 4,
  },
  balanceBarLeft: {
    color: 'rgba(255,255,255,0.85)',
    fontFamily: 'Belanosima-Bold',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  balanceBarRight: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Bold',
    fontSize: 18,
  },
  footerHint: {
    marginTop: 10,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.45)',
    fontFamily: 'Belanosima-Regular',
    fontSize: 13,
  },
});

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  ImageSourcePropType,
  Modal,
  Pressable,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddPayoutMethodScreen } from './AddPayoutMethodScreen';

type ExchangeScreenProps = {
  visible: boolean;
  onClose: () => void;
  coinsBalance: number;
  onExchange: (coinsSpent: number, usdReceived: number) => void;
};

const ADD_PAYOUT_BUTTON_IMAGE =
  require('../../assets/images/generated/add-e7593aa2-1d26-4c62-b1e6-15c4bb40458d.png');
const PLAY_TO_START_BUTTON_IMAGE =
  require('../../assets/images/generated/play-47f946c6-88b3-43ea-9e2c-815f6109cb88.png');
const EXCHANGE_BUTTON_IMAGE =
  require('../../assets/images/generated/Frame_35-85ca0a0b-f057-4bc5-a1ce-6d801d3f83d3.png');

const PAYMENT_METHODS = [
  {
    id: 'paypal',
    title: 'PayPal',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__9-7e72da41-8f52-45ae-8ba5-350adc96f94c.png'),
  },
  {
    id: 'visa',
    title: 'Visa',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__11-176ccede-0ca2-4d42-bf22-a3fba5fc4edd.png'),
  },
  {
    id: 'trc20',
    title: 'TRC20',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__8-2b1bd89d-6d90-4c5b-998f-bbdc3d76e897.png'),
  },
  {
    id: 'google-pay',
    title: 'Google Pay',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__10-edace318-bf67-4d9d-a3a8-d652f9a0c81e.png'),
  },
  {
    id: 'btc',
    title: 'BTC',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__22-8f549db3-8bc9-42b3-83e5-ec36a5c8e669.png'),
  },
  {
    id: 'eth',
    title: 'ETH',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__5-f7da41d0-a72f-42d1-a5cd-46aeedc1a543.png'),
  },
  {
    id: 'samsung-pay',
    title: 'Samsung Pay',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__4-fd632987-1767-449c-891b-9e9a7e774d56.png'),
  },
  {
    id: 'payeer',
    title: 'Payeer',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__3-6a1506d6-5fc2-443d-988b-eaed74a52bf5.png'),
  },
  {
    id: 'card',
    title: 'Card',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__1-4ccae3bb-55e0-4401-adb7-cc71b278c868.png'),
  },
  {
    id: 'korean-cards',
    title: 'Korean Cards',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__17-7b49f013-6b0e-4261-8b2e-8265061c447b.png'),
  },
  {
    id: 'ideal',
    title: 'Ideal',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__18-ad578eee-f6c5-43e4-8c91-3f9acbd389b3.png'),
  },
  {
    id: 'cartes-bancaires',
    title: 'Cartes Bancaires',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__6-241a5d19-d984-477c-a13a-01ce3e430c3f.png'),
  },
  {
    id: 'google-pay-alt',
    title: 'Google Pay',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__2-753094cf-e5a7-4dfb-8d35-2a95c99e1b33.png'),
  },
] as { id: string; title: string; iconSource: ImageSourcePropType }[];

const COINS_PER_USD = 2000;
const MAX_EXCHANGE_COINS = 10000;
/** Курс порога вывода: MAX_EXCHANGE_COINS монет → USD (подпись под PLAY TO START) */
const WITHDRAW_TIER_USD = MAX_EXCHANGE_COINS / COINS_PER_USD;
const WITHDRAW_TIER_USD_LABEL =
  Number.isInteger(WITHDRAW_TIER_USD) ? String(WITHDRAW_TIER_USD) : WITHDRAW_TIER_USD.toFixed(2);
/** Минимальная сумма на шкале слайдера (левый край), в USD */
const MIN_SLIDER_USD = 1;

export function ExchangeScreen({ visible, onClose, coinsBalance, onExchange }: ExchangeScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedCoins, setSelectedCoins] = useState(COINS_PER_USD);
  const [sliderWidth, setSliderWidth] = useState(1);
  const sliderWidthRef = useRef(1);
  const sliderRatioRef = useRef(0);
  const dragStartRatioRef = useRef(0);
  const [isAddPayoutOpen, setIsAddPayoutOpen] = useState(false);
  const [selectedPayoutMethodId, setSelectedPayoutMethodId] = useState(PAYMENT_METHODS[0]?.id ?? '');

  const maxWithdrawCoins = useMemo(
    () => Math.min(Math.floor(coinsBalance), MAX_EXCHANGE_COINS),
    [coinsBalance],
  );
  const maxWithdrawUsd = useMemo(
    () => Number((maxWithdrawCoins / COINS_PER_USD).toFixed(2)),
    [maxWithdrawCoins],
  );
  const exchangeUsd = useMemo(() => Number((selectedCoins / COINS_PER_USD).toFixed(2)), [selectedCoins]);

  const sliderRatio = useMemo(() => {
    if (maxWithdrawCoins <= 0 || maxWithdrawUsd <= 0) {
      return 0;
    }
    const usd = Math.min(exchangeUsd, maxWithdrawUsd);
    if (maxWithdrawUsd >= MIN_SLIDER_USD - 1e-9) {
      const span = maxWithdrawUsd - MIN_SLIDER_USD;
      if (span <= 1e-9) {
        return 1;
      }
      return Math.max(0, Math.min(1, (usd - MIN_SLIDER_USD) / span));
    }
    return Math.max(0, Math.min(1, usd / maxWithdrawUsd));
  }, [exchangeUsd, maxWithdrawCoins, maxWithdrawUsd]);

  /** Прогресс к порогу 10 000 монет (верхняя полоса), не связан со слайдером вывода */
  const progressRatio =
    MAX_EXCHANGE_COINS > 0 ? Math.min(1, Math.max(0, coinsBalance / MAX_EXCHANGE_COINS)) : 0;
  const sliderThumbSize = 16;
  const canExchange = selectedCoins > 0 && selectedCoins <= coinsBalance;

  useEffect(() => {
    if (!visible) {
      return;
    }
    const maxC = Math.min(Math.floor(coinsBalance), MAX_EXCHANGE_COINS);
    const maxUsd = Number((maxC / COINS_PER_USD).toFixed(2));
    if (maxC <= 0) {
      setSelectedCoins(0);
      return;
    }
    const minCoins = maxUsd >= MIN_SLIDER_USD ? COINS_PER_USD : 1;
    setSelectedCoins(prev => Math.min(Math.max(prev, minCoins), maxC));
  }, [visible, coinsBalance]);

  useEffect(() => {
    sliderRatioRef.current = sliderRatio;
  }, [sliderRatio]);

  const updateCoinsByRatio = useCallback(
    (ratio: number) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      if (maxWithdrawCoins <= 0) {
        setSelectedCoins(0);
        return clamped;
      }
      let coins: number;
      if (maxWithdrawUsd >= MIN_SLIDER_USD - 1e-9) {
        const spanUsd = maxWithdrawUsd - MIN_SLIDER_USD;
        const usd = spanUsd > 1e-9 ? MIN_SLIDER_USD + clamped * spanUsd : maxWithdrawUsd;
        coins = Math.round(usd * COINS_PER_USD);
      } else {
        const usd = clamped * maxWithdrawUsd;
        coins = Math.round(usd * COINS_PER_USD);
      }
      coins = Math.max(0, Math.min(maxWithdrawCoins, coins));
      setSelectedCoins(coins);
      return clamped;
    },
    [maxWithdrawCoins, maxWithdrawUsd],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: event => {
          const width = sliderWidthRef.current || 1;
          const grantRatio = updateCoinsByRatio(event.nativeEvent.locationX / width);
          dragStartRatioRef.current = grantRatio;
        },
        onPanResponderMove: (_, gestureState) => {
          const width = sliderWidthRef.current || 1;
          const nextRatio = dragStartRatioRef.current + gestureState.dx / width;
          updateCoinsByRatio(nextRatio);
        },
      }),
    [updateCoinsByRatio],
  );

  const sliderUsableWidth = Math.max(0, sliderWidth - sliderThumbSize);
  const sliderThumbLeft = sliderRatio * sliderUsableWidth;

  const handleExchangePress = () => {
    const selectedPayoutMethod = PAYMENT_METHODS.find(method => method.id === selectedPayoutMethodId);

    if (!selectedPayoutMethod) {
      Alert.alert('Exchange', 'Выберите сервис для вывода.');
      return;
    }

    if (selectedCoins <= 0) {
      Alert.alert('Exchange', 'Выберите сумму для обмена.');
      return;
    }
    if (selectedCoins > coinsBalance) {
      Alert.alert('Exchange', 'Недостаточно монет на балансе.');
      return;
    }

    Alert.alert('Payout target', `Selected: ${selectedPayoutMethod.title}`);
    onExchange(selectedCoins, exchangeUsd);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <ImageBackground
        source={require('../../assets/images/splash-bg-light.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
          <View style={[styles.header, { paddingTop: insets.top, height: 70 + insets.top }]}>
            <Pressable style={styles.backButton} onPress={onClose}>
              <Text style={styles.backButtonText}>{'‹'}</Text>
            </Pressable>
            <Text style={styles.headerTitle}>EXCHANGE</Text>
            <View style={styles.backButtonPlaceholder} />
          </View>

          <View style={styles.shell}>
            <Pressable style={styles.addPayoutButton} onPress={() => setIsAddPayoutOpen(true)}>
              <Image source={ADD_PAYOUT_BUTTON_IMAGE} style={styles.addPayoutImage} resizeMode="contain" />
            </Pressable>

            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: `${progressRatio * 100}%` }]} />
            </View>

            <View style={styles.payoutRow}>
              <Text style={styles.coinsText}>{Math.floor(coinsBalance).toLocaleString()} / 10,000</Text>
              <Pressable>
                <Image source={PLAY_TO_START_BUTTON_IMAGE} style={styles.playImage} resizeMode="contain" />
              </Pressable>
            </View>
            <Text style={styles.exchangeTierRateText} accessibilityRole="text">
              {MAX_EXCHANGE_COINS.toLocaleString()} {'→'} ${WITHDRAW_TIER_USD_LABEL}
            </Text>

            <View style={styles.divider} />

            <ScrollView
              horizontal
              style={styles.paymentScroll}
              contentContainerStyle={styles.paymentContent}
              showsHorizontalScrollIndicator={false}
            >
              {PAYMENT_METHODS.map(method => (
                <Pressable
                  key={method.id}
                  style={[
                    styles.paymentIconWrap,
                    selectedPayoutMethodId === method.id && styles.paymentIconWrapActive,
                  ]}
                  onPress={() => setSelectedPayoutMethodId(method.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Select payout service ${method.title}`}
                >
                  <Image source={method.iconSource} style={styles.paymentIcon} resizeMode="contain" />
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.balanceBlock}>
              <Text style={styles.balanceLabel}>BALANCE</Text>
              <Text style={styles.balanceValue}>$ {exchangeUsd.toFixed(2)}</Text>
            </View>

            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderRangeText}>
                {maxWithdrawUsd >= MIN_SLIDER_USD ? `$${MIN_SLIDER_USD}` : '$0'}
              </Text>
              <Text style={styles.sliderRightRangeText}>${maxWithdrawUsd.toFixed(2)}</Text>
            </View>
            <Pressable
              style={styles.sliderTrack}
              onLayout={event => {
                const nextWidth = event.nativeEvent.layout.width;
                sliderWidthRef.current = nextWidth;
                if (nextWidth > 0 && nextWidth !== sliderWidth) {
                  setSliderWidth(nextWidth);
                }
              }}
              onPress={event => {
                const width = sliderWidthRef.current || sliderWidth || 1;
                const ratio = event.nativeEvent.locationX / width;
                updateCoinsByRatio(ratio);
              }}
              {...panResponder.panHandlers}
            >
              <View style={[styles.sliderFill, { width: sliderThumbLeft + sliderThumbSize / 2 }]} />
              <View style={[styles.sliderThumb, { left: sliderThumbLeft }]} />
            </Pressable>
            <Text style={styles.sliderValueText}>${exchangeUsd.toFixed(2)}</Text>

            <Pressable
              style={[styles.exchangeButton, !canExchange && styles.exchangeButtonDisabled]}
              onPress={handleExchangePress}
              disabled={!canExchange}
            >
              <Image source={EXCHANGE_BUTTON_IMAGE} style={styles.exchangeImage} resizeMode="contain" />
            </Pressable>
          </View>
        </SafeAreaView>
      </ImageBackground>
      <AddPayoutMethodScreen visible={isAddPayoutOpen} onClose={() => setIsAddPayoutOpen(false)} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 0,
    marginTop: -2,
    marginHorizontal: 0,
    borderRadius: 20,
    backgroundColor: 'rgba(4, 47, 82, 0.58)',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: '#84D5FF',
    backgroundColor: '#2C86C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 34,
    fontFamily: 'Belanosima-Regular',
    marginTop: -4,
    marginLeft: -3,
  },
  backButtonPlaceholder: { width: 42, height: 42 },
  headerTitle: {
    color: '#F3F8FF',
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: 0.8,
    fontFamily: 'Belanosima-Regular',
  },
  shell: {
    flex: 1,
    marginHorizontal: 24,
    marginBottom: 30,
    marginTop: 30,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(88, 186, 238, 0.72)',
    backgroundColor: 'rgba(15, 104, 154, 0.82)',
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingTop: 14,
    maxWidth: 430,
    alignSelf: 'stretch',
  },
  addPayoutButton: { alignItems: 'center' },
  addPayoutImage: { width: '100%', height: 62 },
  progressBarTrack: {
    marginTop: 8,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0A5E8D',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#F4CB1C',
    borderRadius: 8,
  },
  payoutRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coinsText: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 28,
    lineHeight: 30,
  },
  playImage: { width: 150, height: 48 },
  exchangeTierRateText: {
    marginTop: 6,
    alignSelf: 'stretch',
    textAlign: 'center',
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 26,
    lineHeight: 28,
  },
  divider: {
    marginTop: 10,
    marginBottom: 12,
    height: 2,
    backgroundColor: 'rgba(143, 216, 255, 0.35)',
  },
  paymentScroll: { maxHeight: 54 },
  paymentContent: { columnGap: 7, paddingRight: 8 },
  paymentIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: 'rgba(130, 216, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5, 73, 118, 0.58)',
  },
  paymentIconWrapActive: {
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(13, 125, 196, 0.7)',
    transform: [{ scale: 1.04 }],
  },
  paymentIcon: { width: 46, height: 46 },
  balanceBlock: {
    marginTop: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(2, 74, 123, 0.75)',
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabel: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 24,
    lineHeight: 26,
  },
  balanceValue: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 26,
    lineHeight: 28,
  },
  sliderLabelsRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sliderRangeText: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 22,
    lineHeight: 24,
  },
  sliderTrack: {
    marginTop: 2,
    alignSelf: 'center',
    width: '74%',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0A5E8D',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sliderFill: {
    position: 'absolute',
    left: 0,
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#F4CB1C',
  },
  sliderThumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F4CB1C',
    borderWidth: 2,
    borderColor: '#E9AE09',
  },
  sliderRightRangeText: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 22,
    lineHeight: 24,
  },
  sliderValueText: {
    marginTop: 1,
    alignSelf: 'center',
    color: '#FFCB2C',
    fontFamily: 'Belanosima-Regular',
    fontSize: 44,
    lineHeight: 46,
  },
  exchangeButton: {
    marginTop: 'auto',
    marginBottom: 6,
    alignItems: 'center',
    width: '92%',
    alignSelf: 'center',
  },
  exchangeButtonDisabled: {
    opacity: 0.45,
  },
  exchangeImage: {
    width: '100%',
    height: 86,
  },
});

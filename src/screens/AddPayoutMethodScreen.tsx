import { useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  ImageBackground,
  ImageSourcePropType,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CloseButton } from '../components/CloseButton';
import { ModalScreenHeader } from '../components/ModalScreenHeader';
import { splashUnderlayForTheme } from '../constants/splashSurface';
import { androidRasterImageProps } from '../utils/androidImageQuality';

type AddPayoutMethodScreenProps = {
  visible: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
};

type PayoutMethod = {
  id: string;
  title: string;
  iconSource: ImageSourcePropType;
};

type PayoutMethodFormConfig = {
  field1Label: string;
  field1Placeholder: string;
  field2Label?: string;
  field2Placeholder?: string;
};

const CONNECT_BUTTON_IMAGE =
  require('../../assets/images/generated/payout-connect-button.png');

/** Исходник: Bttn.png (2117×512). */
const PAYOUT_SAVE_BUTTON_IMAGE = require('../../assets/images/generated/payout-save-button.png');
const PAYOUT_SAVE_BUTTON_ASPECT = 2117 / 512;

const PAYOUT_METHODS: PayoutMethod[] = [
  {
    id: 'paypal',
    title: 'Paypal',
    iconSource: require('../../assets/images/payment/payment-paypal.png'),
  },
  {
    id: 'visa',
    title: 'Visa',
    iconSource: require('../../assets/images/payment/payment-visa.png'),
  },
  {
    id: 'cad',
    title: 'CAD',
    iconSource: require('../../assets/images/payment/payment-visa.png'),
  },
  {
    id: 'trc20',
    title: 'Trc20',
    iconSource: require('../../assets/images/payment/payment-trc20.png'),
  },
  {
    id: 'card-usd',
    title: 'Card USD',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'google-pay',
    title: 'Google Pay',
    iconSource: require('../../assets/images/payment/payment-google-pay.png'),
  },
  {
    id: 'maestro',
    title: 'Maestro',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'btc',
    title: 'BTC',
    iconSource: require('../../assets/images/payment/payment-btc.png'),
  },
  {
    id: 'klarna',
    title: 'Klarna',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'eth',
    title: 'ETH',
    iconSource: require('../../assets/images/payment/payment-eth.png'),
  },
  {
    id: 'apple',
    title: 'Apple',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'samsung-pay',
    title: 'Samsung Pay',
    iconSource: require('../../assets/images/payment/payment-samsung-pay.png'),
  },
  {
    id: 'amazon',
    title: 'Amazon',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'payeer',
    title: 'Payeer',
    iconSource: require('../../assets/images/payment/payment-payeer.png'),
  },
  {
    id: 'ideal',
    title: 'Ideal',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'card',
    title: 'Card',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'affirm',
    title: 'Affirm',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'cartes-bancaires',
    title: 'Cartes Bancaires',
    iconSource: require('../../assets/images/payment/payment-cartes-bancaires.png'),
  },
  {
    id: 'wire-transfer',
    title: 'Wire Transfer',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'korean-cards',
    title: 'Korean Cards',
    iconSource: require('../../assets/images/payment/payment-korean-cards.png'),
  },
  {
    id: 'blik',
    title: 'Blik',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'eps-payment',
    title: 'EPS Payment',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'mb-way',
    title: 'MB Way',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'przelewy',
    title: 'Przelewy',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'sepa',
    title: 'SEPA',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'kakao',
    title: 'Kakao',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'payco',
    title: 'Payco',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'pix',
    title: 'Pix',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'upi',
    title: 'UPI',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'paynow',
    title: 'PayNow',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'skrill',
    title: 'Skrill',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
  {
    id: 'never-pay',
    title: 'Never Pay',
    iconSource: require('../../assets/images/payment/payment-card.png'),
  },
];

const TWO_FIELD_METHOD_IDS = new Set([
  'visa',
  'cad',
  'card',
  'card-usd',
  'maestro',
  'cartes-bancaires',
  'klarna',
]);

const SCREEN_HEIGHT = Dimensions.get('window').height;

function getMethodFormConfig(method: PayoutMethod): PayoutMethodFormConfig {
  if (method.id === 'payeer') {
    return {
      field1Label: 'Name',
      field1Placeholder: 'Name',
      field2Label: 'Account / card number',
      field2Placeholder: 'Account / card number',
    };
  }

  if (method.id === 'korean-cards') {
    return {
      field1Label: 'Card number / wallet address',
      field1Placeholder: 'Card number / wallet address',
    };
  }

  if (TWO_FIELD_METHOD_IDS.has(method.id)) {
    return {
      field1Label: 'Name',
      field1Placeholder: 'Name',
      field2Label: 'Card number',
      field2Placeholder: '0000 0000 0000 0000',
    };
  }

  if (method.id === 'paypal') {
    return {
      field1Label: 'Email or PayPal username',
      field1Placeholder: 'name@example.com',
    };
  }

  if (method.id === 'amazon' || method.id === 'apple') {
    return {
      field1Label: 'Email',
      field1Placeholder: 'name@example.com',
    };
  }

  if (method.id === 'ideal') {
    return {
      field1Label: 'IBAN or payment ID',
      field1Placeholder: 'IBAN or payment ID',
    };
  }

  if (method.id === 'btc' || method.id === 'eth' || method.id === 'trc20') {
    return {
      field1Label: 'Wallet address',
      field1Placeholder: 'Wallet address',
    };
  }

  return {
    field1Label: 'Card number',
    field1Placeholder: '0000 0000 0000 0000',
  };
}

export function AddPayoutMethodScreen({ visible, onClose, isDarkMode = false }: AddPayoutMethodScreenProps) {
  const { width: windowWidth } = useWindowDimensions();
  const saveButtonHeight = useMemo(() => {
    const modalInner = Math.min(400, windowWidth - 44) - 40;
    return Math.round(Math.min(58, Math.max(46, modalInner * 0.168)));
  }, [windowWidth]);

  const [selectedMethod, setSelectedMethod] = useState<PayoutMethod | null>(null);
  const [field1Value, setField1Value] = useState('');
  const [field2Value, setField2Value] = useState('');
  const [connectedMethodIds, setConnectedMethodIds] = useState<Set<string>>(() => new Set());

  const closeForm = () => {
    setSelectedMethod(null);
    setField1Value('');
    setField2Value('');
  };

  const submitPayoutForm = () => {
    if (!selectedMethod) {
      return;
    }
    const config = getMethodFormConfig(selectedMethod);
    const field1 = field1Value.trim();
    const field2 = field2Value.trim();
    const secondRequired = Boolean(config.field2Label);
    if (!field1 || (secondRequired && !field2)) {
      Alert.alert('Required fields', 'Please fill all required fields.');
      return;
    }

    const methodId = selectedMethod.id;
    setConnectedMethodIds(prev => {
      if (prev.has(methodId)) {
        return prev;
      }
      const next = new Set(prev);
      next.add(methodId);
      return next;
    });
    Alert.alert('Connected', `${selectedMethod.title} payout method saved.`);
    closeForm();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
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
          <ModalScreenHeader
            title="ADD PAYOUT METHOD"
            onBack={onClose}
            backAccessibilityLabel="Back from payout method"
          />

          <View style={styles.shell}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
              {PAYOUT_METHODS.map(method => {
                const isConnected = connectedMethodIds.has(method.id);
                return (
                  <View key={method.id} style={styles.methodRow}>
                    <View style={styles.methodInfo}>
                      <Image source={method.iconSource} style={styles.methodIcon} resizeMode="contain" {...androidRasterImageProps} />
                      <Text style={styles.methodTitle}>{method.title}</Text>
                    </View>
                    {isConnected ? (
                      <View
                        style={styles.connectedBadge}
                        accessibilityRole="text"
                        accessibilityLabel={`${method.title} connected`}
                      >
                        <View style={styles.connectedCheckCircle}>
                          <Text style={styles.connectedCheckMark}>✓</Text>
                        </View>
                        <Text style={styles.connectedText}>Connected</Text>
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => {
                          setSelectedMethod(method);
                        }}
                      >
                        <Image
                          source={CONNECT_BUTTON_IMAGE}
                          style={styles.connectButtonImage}
                          resizeMode="contain"
                          {...androidRasterImageProps}
                        />
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </SafeAreaView>
      </ImageBackground>

      {selectedMethod ? (
        <Modal visible animationType="fade" transparent onRequestClose={closeForm}>
          <View style={styles.formOverlay}>
            <Pressable style={styles.formBackdrop} onPress={closeForm} />
            <View style={styles.formCard}>
              <CloseButton style={styles.formClose} onPress={closeForm} />

              <View style={styles.formIconRing}>
                <Image
                  source={selectedMethod.iconSource}
                  style={styles.formIconImage}
                  resizeMode="contain"
                  {...androidRasterImageProps}
                />
              </View>
              <Text style={styles.formTitle}>{selectedMethod.title}</Text>

              {(() => {
                const config = getMethodFormConfig(selectedMethod);
                return (
                  <View style={styles.formFields}>
                    <TextInput
                      value={field1Value}
                      onChangeText={setField1Value}
                      placeholder={config.field1Placeholder}
                      placeholderTextColor="rgba(180, 198, 220, 0.85)"
                      style={styles.formInput}
                      accessibilityLabel={config.field1Label}
                    />
                    {config.field2Label ? (
                      <TextInput
                        value={field2Value}
                        onChangeText={setField2Value}
                        placeholder={config.field2Placeholder}
                        placeholderTextColor="rgba(180, 198, 220, 0.85)"
                        style={styles.formInput}
                        keyboardType="default"
                        accessibilityLabel={config.field2Label}
                      />
                    ) : null}
                  </View>
                );
              })()}

              <Pressable
                style={styles.savePressable}
                onPress={submitPayoutForm}
                accessibilityRole="button"
                accessibilityLabel="Save payout method"
              >
                <Image
                  source={PAYOUT_SAVE_BUTTON_IMAGE}
                  style={[styles.saveButtonImage, { height: saveButtonHeight }]}
                  resizeMode="contain"
                  {...androidRasterImageProps}
                />
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  safeArea: { flex: 1 },
  shell: {
    flex: 1,
    marginHorizontal: 24,
    marginBottom: 0,
    marginTop: 18,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(88, 186, 238, 0.72)',
    backgroundColor: 'rgba(15, 104, 154, 0.82)',
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingTop: 12,
    maxHeight: SCREEN_HEIGHT * 0.84,
  },
  listContent: {
    paddingBottom: 16,
    rowGap: 10,
  },
  methodRow: {
    minHeight: 62,
    borderRadius: 22,
    backgroundColor: 'rgba(4, 65, 109, 0.95)',
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  methodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  methodIcon: {
    width: 42,
    height: 42,
    marginRight: 10,
  },
  methodTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    lineHeight: 27,
    fontFamily: 'Belanosima-Regular',
    flexShrink: 1,
  },
  connectButtonImage: {
    width: 128,
    maxWidth: 128,
    aspectRatio: 128 / 50,
  },
  connectedBadge: {
    width: 128,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#9DECC0',
    backgroundColor: '#1FA862',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    columnGap: 6,
  },
  connectedCheckCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectedCheckMark: {
    color: '#1FA862',
    fontSize: 16,
    lineHeight: 18,
    fontFamily: 'Belanosima-Regular',
    textAlign: 'center',
    includeFontPadding: false,
  },
  connectedText: {
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 19,
    fontFamily: 'Belanosima-Regular',
    includeFontPadding: false,
  },
  formOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  formBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 12, 28, 0.72)',
  },
  formCard: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(120, 205, 255, 0.55)',
    backgroundColor: '#3D7FC4',
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 24,
    position: 'relative',
  },
  formClose: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 2,
  },
  formIconRing: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  formIconImage: {
    width: 68,
    height: 68,
  },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    lineHeight: 28,
    fontFamily: 'Belanosima-Regular',
    marginBottom: 18,
    textAlign: 'center',
  },
  formFields: {
    rowGap: 12,
  },
  formInput: {
    minHeight: 50,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(60, 120, 170, 0.9)',
    backgroundColor: '#06345A',
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 20,
    fontFamily: 'Belanosima-Regular',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  savePressable: {
    marginTop: 16,
    paddingHorizontal: 6,
    alignSelf: 'stretch',
    alignItems: 'center',
    flexShrink: 0,
  },
  saveButtonImage: {
    aspectRatio: PAYOUT_SAVE_BUTTON_ASPECT,
    maxWidth: '100%',
    alignSelf: 'center',
  },
});

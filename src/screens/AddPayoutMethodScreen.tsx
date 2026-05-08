import { useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  ImageSourcePropType,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type AddPayoutMethodScreenProps = {
  visible: boolean;
  onClose: () => void;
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
  require('../../assets/images/generated/connect-407594cb-c4fb-42ca-ac0c-405a3f7527de.png');

const PAYOUT_METHODS: PayoutMethod[] = [
  {
    id: 'paypal',
    title: 'Paypal',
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
    id: 'cad',
    title: 'CAD',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__11-176ccede-0ca2-4d42-bf22-a3fba5fc4edd.png'),
  },
  {
    id: 'trc20',
    title: 'Trc20',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__8-2b1bd89d-6d90-4c5b-998f-bbdc3d76e897.png'),
  },
  {
    id: 'card-usd',
    title: 'Card USD',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__1-4ccae3bb-55e0-4401-adb7-cc71b278c868.png'),
  },
  {
    id: 'google-pay',
    title: 'Google Pay',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__10-edace318-bf67-4d9d-a3a8-d652f9a0c81e.png'),
  },
  {
    id: 'maestro',
    title: 'Maestro',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__13-9967164e-2bc7-479a-ad50-1e1c57a64da7.png'),
  },
  {
    id: 'btc',
    title: 'BTC',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__22-8f549db3-8bc9-42b3-83e5-ec36a5c8e669.png'),
  },
  {
    id: 'klarna',
    title: 'Klarna',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__14-1a96722b-f518-4c66-931b-c3749fa67376.png'),
  },
  {
    id: 'eth',
    title: 'ETH',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__5-f7da41d0-a72f-42d1-a5cd-46aeedc1a543.png'),
  },
  {
    id: 'apple',
    title: 'Apple',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__15-1c67386f-954c-4222-b34c-2452b9d1f408.png'),
  },
  {
    id: 'samsung-pay',
    title: 'Samsung Pay',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__4-fd632987-1767-449c-891b-9e9a7e774d56.png'),
  },
  {
    id: 'amazon',
    title: 'Amazon',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__16-545bd9cf-f19c-4a29-ac21-979c56b721e3.png'),
  },
  {
    id: 'payeer',
    title: 'Payeer',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__3-6a1506d6-5fc2-443d-988b-eaed74a52bf5.png'),
  },
  {
    id: 'ideal',
    title: 'Ideal',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__18-ad578eee-f6c5-43e4-8c91-3f9acbd389b3.png'),
  },
  {
    id: 'card',
    title: 'Card',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__1-4ccae3bb-55e0-4401-adb7-cc71b278c868.png'),
  },
  {
    id: 'affirm',
    title: 'Affirm',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__19-d2c1970c-5bc1-4f9d-aec0-25ccab1fb143.png'),
  },
  {
    id: 'cartes-bancaires',
    title: 'Cartes Bancaires',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__6-241a5d19-d984-477c-a13a-01ce3e430c3f.png'),
  },
  {
    id: 'wire-transfer',
    title: 'Wire Transfer',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__20-aef4a0e7-8ce6-4c1f-9f9a-933c6f0cd1e5.png'),
  },
  {
    id: 'korean-cards',
    title: 'Korean Cards',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__17-7b49f013-6b0e-4261-8b2e-8265061c447b.png'),
  },
  {
    id: 'blik',
    title: 'Blik',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__12-ef00117e-cca0-4b82-b76a-6eedd5359650.png'),
  },
  {
    id: 'eps-payment',
    title: 'EPS Payment',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__21-8a703d67-cbf0-42ff-82eb-b9978664b8d1.png'),
  },
  {
    id: 'mb-way',
    title: 'MB Way',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__22-8f549db3-8bc9-42b3-83e5-ec36a5c8e669.png'),
  },
  {
    id: 'przelewy',
    title: 'Przelewy',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__23-6a0baabc-bf07-4b04-9e8e-6d8279d10e3f.png'),
  },
  {
    id: 'sepa',
    title: 'SEPA',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__24-749605ee-2640-4804-b6f8-7d39d2365701.png'),
  },
  {
    id: 'kakao',
    title: 'Kakao',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__25-40d18b3b-5f3c-48cd-a54b-7da0d4a6fa7a.png'),
  },
  {
    id: 'payco',
    title: 'Payco',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__26-0ac2487c-42b3-4618-a5cd-1f2fb6191847.png'),
  },
  {
    id: 'pix',
    title: 'Pix',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__27-800cead9-6281-4a6a-809f-2d73cb50ca64.png'),
  },
  {
    id: 'upi',
    title: 'UPI',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__28-8ffafd7c-bbe4-4734-9066-f23a8e7a56ea.png'),
  },
  {
    id: 'paynow',
    title: 'PayNow',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__29-05b7c051-183a-429d-8180-7f284d47975a.png'),
  },
  {
    id: 'skrill',
    title: 'Skrill',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__13-9967164e-2bc7-479a-ad50-1e1c57a64da7.png'),
  },
  {
    id: 'never-pay',
    title: 'Never Pay',
    iconSource:
      require('../../assets/images/generated/ChatGPT_Image_27____._2026__.__12_17_54__1__14-1a96722b-f518-4c66-931b-c3749fa67376.png'),
  },
];

const TWO_FIELD_METHOD_IDS = new Set([
  'visa',
  'cad',
  'card',
  'card-usd',
  'korean-cards',
  'maestro',
  'cartes-bancaires',
  'klarna',
]);

function getMethodFormConfig(method: PayoutMethod): PayoutMethodFormConfig {
  if (TWO_FIELD_METHOD_IDS.has(method.id)) {
    return {
      field1Label: 'Name',
      field1Placeholder: 'Enter full name',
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
      field1Placeholder: 'Enter IBAN or payment ID',
    };
  }

  if (method.id === 'btc' || method.id === 'eth' || method.id === 'trc20') {
    return {
      field1Label: 'Wallet address',
      field1Placeholder: 'Enter wallet address',
    };
  }

  return {
    field1Label: 'Card number',
    field1Placeholder: '0000 0000 0000 0000',
  };
}

export function AddPayoutMethodScreen({ visible, onClose }: AddPayoutMethodScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedMethod, setSelectedMethod] = useState<PayoutMethod | null>(null);
  const [field1Value, setField1Value] = useState('');
  const [field2Value, setField2Value] = useState('');

  const closeForm = () => {
    setSelectedMethod(null);
    setField1Value('');
    setField2Value('');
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
            <Text style={styles.headerTitle}>ADD PAYOUT METHOD</Text>
            <View style={styles.backButtonPlaceholder} />
          </View>

          <View style={styles.shell}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
              {PAYOUT_METHODS.map(method => (
                <View key={method.id} style={styles.methodRow}>
                  <View style={styles.methodInfo}>
                    <Image source={method.iconSource} style={styles.methodIcon} resizeMode="contain" />
                    <Text style={styles.methodTitle}>{method.title}</Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      setSelectedMethod(method);
                    }}
                  >
                    <Image source={CONNECT_BUTTON_IMAGE} style={styles.connectButtonImage} resizeMode="contain" />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        </SafeAreaView>
      </ImageBackground>

      {selectedMethod ? (
        <Modal visible animationType="fade" transparent onRequestClose={closeForm}>
          <View style={styles.formOverlay}>
            <Pressable style={styles.formBackdrop} onPress={closeForm} />
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>{selectedMethod.title}</Text>
              {(() => {
                const config = getMethodFormConfig(selectedMethod);
                return (
                  <>
                    <Text style={styles.formLabel}>{config.field1Label}</Text>
                    <TextInput
                      value={field1Value}
                      onChangeText={setField1Value}
                      placeholder={config.field1Placeholder}
                      placeholderTextColor="rgba(190, 221, 255, 0.72)"
                      style={styles.formInput}
                    />
                    {config.field2Label ? (
                      <>
                        <Text style={styles.formLabel}>{config.field2Label}</Text>
                        <TextInput
                          value={field2Value}
                          onChangeText={setField2Value}
                          placeholder={config.field2Placeholder}
                          placeholderTextColor="rgba(190, 221, 255, 0.72)"
                          style={styles.formInput}
                          keyboardType="number-pad"
                        />
                      </>
                    ) : null}

                    <View style={styles.formButtonsRow}>
                      <Pressable style={styles.formCancelButton} onPress={closeForm}>
                        <Text style={styles.formCancelText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        style={styles.formSaveButton}
                        onPress={() => {
                          const field1 = field1Value.trim();
                          const field2 = field2Value.trim();
                          const secondRequired = Boolean(config.field2Label);
                          if (!field1 || (secondRequired && !field2)) {
                            Alert.alert('Required fields', 'Please fill all required fields.');
                            return;
                          }

                          Alert.alert('Connected', `${selectedMethod.title} payout method saved.`);
                          closeForm();
                        }}
                      >
                        <Text style={styles.formSaveText}>Save</Text>
                      </Pressable>
                    </View>
                  </>
                );
              })()}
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
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0.8,
    fontFamily: 'Belanosima-Regular',
  },
  shell: {
    flex: 1,
    marginHorizontal: 24,
    marginBottom: 0,
    marginTop: 30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(88, 186, 238, 0.72)',
    backgroundColor: 'rgba(15, 104, 154, 0.82)',
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingTop: 14,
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
    height: 50,
  },
  formOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  formBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  formCard: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#74C9FB',
    backgroundColor: '#0A568B',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    lineHeight: 28,
    fontFamily: 'Belanosima-Regular',
    marginBottom: 10,
    textAlign: 'center',
  },
  formLabel: {
    color: '#E6F5FF',
    fontSize: 18,
    lineHeight: 20,
    fontFamily: 'Belanosima-Regular',
    marginBottom: 6,
    marginTop: 6,
  },
  formInput: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#6BC4F7',
    backgroundColor: 'rgba(2, 56, 94, 0.78)',
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 20,
    fontFamily: 'Belanosima-Regular',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  formButtonsRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    columnGap: 10,
  },
  formCancelButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#77C8FA',
    backgroundColor: 'rgba(8, 74, 117, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCancelText: {
    color: '#DAEEFF',
    fontSize: 18,
    lineHeight: 20,
    fontFamily: 'Belanosima-Regular',
  },
  formSaveButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFE68C',
    backgroundColor: '#F2C30D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formSaveText: {
    color: '#5B3800',
    fontSize: 18,
    lineHeight: 20,
    fontFamily: 'Belanosima-Regular',
  },
});

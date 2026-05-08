import {
  Image,
  ImageBackground,
  ImageSourcePropType,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type ShopScreenProps = {
  visible: boolean;
  onClose: () => void;
  onPurchase: (pack: ShopPack) => void;
};

export type ShopPack = {
  id: string;
  title: string;
  coins: number;
  priceUsd: number;
  imageSource: ImageSourcePropType;
  accessibilityLabel: string;
};

const SHOP_PACKS: ShopPack[] = [
  {
    id: 'medium',
    title: 'Medium Pack',
    coins: 2500,
    priceUsd: 3.99,
    imageSource:
      require('../../assets/images/generated/pack-f9737c92-b0f3-44a0-ac62-4f20521232df.png'),
    accessibilityLabel: 'Medium pack for 3.99 dollars',
  },
  {
    id: 'small',
    title: 'Small Pack',
    coins: 1000,
    priceUsd: 1.99,
    imageSource:
      require('../../assets/images/generated/pack2-0b5f4d46-7f1b-48e0-b2ee-02c4d9468790.png'),
    accessibilityLabel: 'Small pack for 1.99 dollars',
  },
  {
    id: 'large',
    title: 'Large Pack',
    coins: 4500,
    priceUsd: 5.99,
    imageSource:
      require('../../assets/images/generated/pack3-d6f68071-b2b0-469c-92fe-c90ae50b2d94.png'),
    accessibilityLabel: 'Large pack for 5.99 dollars',
  },
  {
    id: 'extra',
    title: 'Extra Pack',
    coins: 7000,
    priceUsd: 7.99,
    imageSource:
      require('../../assets/images/generated/pack4-77eb943d-e488-4cc0-9b69-4217b2bdca9b.png'),
    accessibilityLabel: 'Extra pack for 7.99 dollars',
  },
];

const MEGA_PACK: ShopPack = {
  id: 'mega',
  title: 'Mega Pack',
  coins: 10000,
  priceUsd: 9.99,
  imageSource:
    require('../../assets/images/generated/pack5-1c33aef7-5459-4886-aceb-88f5d0ec8b47.png'),
  accessibilityLabel: 'Mega pack for 9.99 dollars',
};

export function ShopScreen({ visible, onClose, onPurchase }: ShopScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <ImageBackground
        source={require('../../assets/images/splash-bg-light.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
          <View style={[styles.header, { paddingTop: insets.top + 4, height: 76 + insets.top }]}>
            <Pressable
              style={styles.backButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Back from shop"
            >
              <Text style={styles.backButtonText}>{'‹'}</Text>
            </Pressable>
            <Text style={styles.headerTitle}>SHOP</Text>
            <View style={styles.backButtonPlaceholder} />
          </View>

          <View style={styles.shopShell}>
            <Text style={styles.packsTitle}>PACKS</Text>
            <View style={styles.titleDivider} />
            <ScrollView
              style={styles.packsScroll}
              contentContainerStyle={styles.packsContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.grid}>
                {SHOP_PACKS.map(pack => (
                  <Pressable
                    key={pack.id}
                    accessibilityRole="button"
                    accessibilityLabel={pack.accessibilityLabel}
                    onPress={() => onPurchase(pack)}
                  >
                    <Image source={pack.imageSource} style={styles.gridPackImage} resizeMode="contain" />
                  </Pressable>
                ))}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={MEGA_PACK.accessibilityLabel}
                onPress={() => onPurchase(MEGA_PACK)}
              >
                <Image source={MEGA_PACK.imageSource} style={styles.megaPackImage} resizeMode="contain" />
              </Pressable>
            </ScrollView>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </Modal>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 4,
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: '#84D5FF',
    backgroundColor: '#2C86C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 40,
    lineHeight: 40,
    fontFamily: 'Belanosima-Regular',
    marginTop: -4,
    marginLeft: -3,
  },
  backButtonPlaceholder: {
    width: 46,
    height: 46,
  },
  headerTitle: {
    color: '#F3F8FF',
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: 0.8,
    fontFamily: 'Belanosima-Regular',
    textShadowColor: 'rgba(19, 63, 112, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
  },
  shopShell: {
    flex: 1,
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: 'rgba(88, 186, 238, 0.72)',
    backgroundColor: 'rgba(15, 104, 154, 0.82)',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingTop: 12,
  },
  packsTitle: {
    color: '#EDEBFF',
    fontFamily: 'Belanosima-Regular',
    textAlign: 'center',
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: 1,
    textShadowColor: 'rgba(19, 63, 112, 0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
  },
  titleDivider: {
    height: 2,
    marginTop: 6,
    marginBottom: 10,
    marginHorizontal: 10,
    backgroundColor: 'rgba(143, 216, 255, 0.35)',
  },
  packsScroll: {
    flex: 1,
  },
  packsContent: {
    paddingBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
    marginBottom: 10,
  },
  gridPackImage: {
    width: 156,
    height: 182,
  },
  megaPackImage: {
    width: '100%',
    height: 112,
  },
});

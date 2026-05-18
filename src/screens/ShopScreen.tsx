import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  ImageSourcePropType,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ModalScreenHeader } from '../components/ModalScreenHeader';
import { IN_APP_PRODUCTS } from '../config/iap';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '../config/legal';
import { splashUnderlayForTheme } from '../constants/splashSurface';
import { restorePurchases, showPurchaseError } from '../services/iapService';
import { androidRasterImageProps } from '../utils/androidImageQuality';

type ShopScreenProps = {
  visible: boolean;
  onClose: () => void;
  onPurchase: (pack: ShopPack) => void | Promise<void>;
  isDarkMode?: boolean;
  isPurchasing?: boolean;
};

export type ShopPack = {
  id: string;
  title: string;
  coins: number;
  description: string;
  priceUsd: number;
  imageSource: ImageSourcePropType;
  accessibilityLabel: string;
};

const PACK_IMAGES: Record<string, ImageSourcePropType> = {
  crml_coins_1k: require('../../assets/images/shop/bonus-3days.png'),
  crml_coins_2k5: require('../../assets/images/shop/pack-small.png'),
  crml_coins_4k5: require('../../assets/images/shop/pack-medium.png'),
  crml_coins_7k: require('../../assets/images/shop/pack-large.png'),
  crml_coins_10k: require('../../assets/images/shop/pack-mega.png'),
};

function toShopPack(product: (typeof IN_APP_PRODUCTS)[number]): ShopPack {
  return {
    id: product.productId,
    title: product.title,
    coins: product.coins,
    description: product.description,
    priceUsd: product.priceUsd,
    imageSource: PACK_IMAGES[product.productId],
    accessibilityLabel: `${product.title} for ${product.priceUsd.toFixed(2)} dollars`,
  };
}

const SHOP_PACKS: ShopPack[] = IN_APP_PRODUCTS.slice(0, 4).map(toShopPack);
const MEGA_PACK: ShopPack = toShopPack(IN_APP_PRODUCTS[4]!);

async function openLegalUrl(url: string) {
  const canOpen = await Linking.canOpenURL(url);
  if (!canOpen) {
    Alert.alert('Error', 'Could not open link.');
    return;
  }
  await Linking.openURL(url);
}

const PRICE_TEXT_PROPS = Platform.select({
  android: { includeFontPadding: false, textAlignVertical: 'center' as const },
  ios: { paddingTop: 1 },
  default: {},
});

const PRICE_TEXT_VARIANT: TextStyle | undefined =
  Platform.OS === 'ios' ? { fontVariant: ['tabular-nums'] } : undefined;

function formatUsd(value: number) {
  return `$${value.toFixed(2)}`;
}

function ShopPricePill({
  priceUsd,
  isCompact,
  isTiny,
}: {
  priceUsd: number;
  isCompact: boolean;
  isTiny: boolean;
}) {
  return (
    <View style={[styles.pricePill, isCompact && styles.pricePillCompact]}>
      <View style={styles.pricePillRim} pointerEvents="none" />
      <View style={styles.pricePillFace} pointerEvents="none" />
      <View style={styles.pricePillGloss} pointerEvents="none" />
      <View style={styles.pricePillShade} pointerEvents="none" />
      <Text
        style={[
          styles.priceText,
          PRICE_TEXT_VARIANT,
          (isCompact || isTiny) && styles.priceTextTiny,
          styles.priceTextLayer,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
        {...PRICE_TEXT_PROPS}
      >
        {formatUsd(priceUsd)}
      </Text>
    </View>
  );
}

function ShopPackCard({
  pack,
  maxImageWidth,
  isTiny,
  isCompact,
  onPress,
}: {
  pack: ShopPack;
  maxImageWidth: number;
  isTiny: boolean;
  isCompact: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.packCard, pressed && styles.packCardPressed]}
      accessibilityRole="button"
      accessibilityLabel={pack.accessibilityLabel}
      onPress={onPress}
    >
      <View style={[styles.packCardInner, isCompact && styles.packCardInnerCompact]}>
        <View style={[styles.packImageWrap, isCompact && styles.packImageWrapCompact]}>
          <View
            style={[
              styles.packImageBox,
              { maxWidth: maxImageWidth },
            ]}
          >
            <Image
              source={pack.imageSource}
              style={styles.packImageFill}
              resizeMode="contain"
              {...androidRasterImageProps}
            />
          </View>
        </View>

        <View style={styles.packTextBlock}>
          <Text style={[styles.packTitle, (isCompact || isTiny) && styles.packTitleTiny]} numberOfLines={2}>
            {pack.title.toUpperCase()}
          </Text>
          <Text
            style={[styles.packDescription, (isCompact || isTiny) && styles.packDescriptionTiny]}
            numberOfLines={isCompact || isTiny ? 4 : 5}
          >
            {pack.description}
          </Text>
        </View>

        <View style={[styles.priceButtonClip, isCompact && styles.priceButtonClipCompact]}>
          <ShopPricePill priceUsd={pack.priceUsd} isCompact={isCompact} isTiny={isTiny} />
        </View>
      </View>
    </Pressable>
  );
}

function MegaPackCard({
  pack,
  isTiny,
  isCompact,
  onPress,
}: {
  pack: ShopPack;
  isTiny: boolean;
  isCompact: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.megaCard, pressed && styles.packCardPressed]}
      accessibilityRole="button"
      accessibilityLabel={pack.accessibilityLabel}
      onPress={onPress}
    >
      <View style={[styles.megaCardInner, isCompact && styles.megaCardInnerCompact]}>
        <View style={styles.megaImageWrap}>
          <View style={styles.megaImageBox}>
            <Image
              source={pack.imageSource}
              style={styles.megaImageFill}
              resizeMode="contain"
              {...androidRasterImageProps}
            />
          </View>
        </View>

        <View style={styles.megaTextCol}>
          <Text style={[styles.megaTitle, (isCompact || isTiny) && styles.megaTitleTiny]} numberOfLines={1}>
            {pack.title.toUpperCase()}
          </Text>
          <Text
            style={[styles.megaDescription, (isCompact || isTiny) && styles.packDescriptionTiny]}
            numberOfLines={isCompact || isTiny ? 4 : 5}
          >
            {pack.description}
          </Text>
          <View style={[styles.priceButtonClip, isCompact && styles.priceButtonClipCompact]}>
            <ShopPricePill priceUsd={pack.priceUsd} isCompact={isCompact} isTiny={isTiny} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export function ShopScreen({
  visible,
  onClose,
  onPurchase,
  isDarkMode = false,
  isPurchasing = false,
}: ShopScreenProps) {
  const { width: windowWidth } = useWindowDimensions();
  const isCompactWidth = windowWidth < 360;
  const isTinyWidth = windowWidth < 330;
  const isSmallWidth = isCompactWidth || isTinyWidth;

  const baseGridImageMaxWidth = isTinyWidth ? 104 : isCompactWidth ? 118 : 140;

  // Прикидываем реальную ширину контента внутри рамки,
  // чтобы на маленьких экранах картинки гарантированно ужимались и не упирались в края.
  const shopShellHorizontalMargins = 20 * 2;
  const shopShellHorizontalPadding = 16 * 2;
  const packsContentHorizontalPadding = 10 * 2;
  const gridItemHorizontalPadding = 4 * 2;
  const contentWidth = Math.max(
    0,
    windowWidth - shopShellHorizontalMargins - shopShellHorizontalPadding - packsContentHorizontalPadding,
  );
  const gridCellMaxWidth = Math.max(0, Math.floor(contentWidth / 2 - gridItemHorizontalPadding));

  const gridImageMaxWidth = Math.min(baseGridImageMaxWidth, gridCellMaxWidth);

  const compactShellPadding = isTinyWidth ? 8 : isCompactWidth ? 10 : 12;
  const compactShellBottomPadding = isTinyWidth ? 6 : isCompactWidth ? 8 : 10;
  const compactPacksBottomPadding = isTinyWidth ? 10 : isCompactWidth ? 12 : 18;
  const compactPacksTopPadding = isTinyWidth ? 2 : isCompactWidth ? 4 : 0;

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
          <ModalScreenHeader title="SHOP" onBack={onClose} backAccessibilityLabel="Back from shop" />

          <View
            style={[
              styles.shopShell,
              (isCompactWidth || isTinyWidth) && {
                paddingTop: compactShellPadding,
                paddingBottom: compactShellBottomPadding,
                marginTop: 8,
                marginBottom: 8,
              },
            ]}
          >
            <Text
              style={[
                styles.packsTitle,
                isSmallWidth && {
                  fontSize: isTinyWidth ? 20 : 18,
                },
              ]}
            >
              PACKS
            </Text>
            <View
              style={[
                styles.titleDivider,
                isSmallWidth && {
                  marginTop: 4,
                  marginBottom: isTinyWidth ? 6 : 8,
                },
              ]}
            />
            <ScrollView
              style={styles.packsScroll}
              contentContainerStyle={[
                styles.packsContent,
                isSmallWidth && {
                  paddingTop: compactPacksTopPadding,
                  paddingBottom: compactPacksBottomPadding,
                },
              ]}
              showsVerticalScrollIndicator={false}
            >
              <View
                style={[
                  styles.grid,
                  isSmallWidth && {
                    rowGap: isTinyWidth ? 6 : 8,
                    marginBottom: isTinyWidth ? 6 : 8,
                  },
                ]}
              >
                {SHOP_PACKS.map(pack => (
                  <View
                    key={pack.id}
                    style={[
                      styles.gridItem,
                      isSmallWidth && {
                        paddingBottom: isTinyWidth ? 2 : 4,
                      },
                    ]}
                  >
                    <ShopPackCard
                      pack={pack}
                      maxImageWidth={gridImageMaxWidth}
                      isTiny={isTinyWidth}
                      isCompact={isSmallWidth}
                      onPress={() => onPurchase(pack)}
                    />
                  </View>
                ))}
              </View>

              <MegaPackCard
                pack={MEGA_PACK}
                isTiny={isTinyWidth}
                isCompact={isSmallWidth}
                onPress={() => onPurchase(MEGA_PACK)}
              />
            </ScrollView>
          </View>

          <View style={styles.footerLinks}>
            <Pressable onPress={() => openLegalUrl(TERMS_OF_USE_URL)}>
              <Text style={styles.footerLinkText}>Terms of Use</Text>
            </Pressable>
            <Pressable onPress={() => openLegalUrl(PRIVACY_POLICY_URL)}>
              <Text style={styles.footerLinkText}>Privacy Policy</Text>
            </Pressable>
            <Pressable
              disabled={isPurchasing}
              onPress={async () => {
                try {
                  const restored = await restorePurchases();
                  Alert.alert(
                    'Restore',
                    restored.length > 0
                      ? 'Purchases restored successfully.'
                      : 'No purchases to restore.',
                  );
                } catch (error) {
                  showPurchaseError(error);
                }
              }}
            >
              <Text style={styles.footerLinkText}>Restore</Text>
            </Pressable>
          </View>

          {isPurchasing ? (
            <View style={styles.purchasingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color="#f5d04a" />
            </View>
          ) : null}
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
  shopShell: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 10,
    marginTop: 10,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: 'rgba(88, 186, 238, 0.72)',
    backgroundColor: 'rgba(15, 104, 154, 0.82)',
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  packsTitle: {
    color: '#EDEBFF',
    fontFamily: 'Belanosima-Regular',
    textAlign: 'center',
    fontSize: 28,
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
    paddingBottom: 18,
    paddingHorizontal: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 6,
    marginBottom: 8,
  },
  gridItem: {
    width: '48.5%',
    paddingHorizontal: 4,
    paddingBottom: 4,
    alignSelf: 'stretch',
  },
  packCard: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: 'rgba(10, 66, 102, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  packCardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  packCardInner: {
    flex: 1,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 220,
  },
  packCardInnerCompact: {
    minHeight: 204,
    paddingHorizontal: 7,
    paddingTop: 7,
    paddingBottom: 7,
  },
  packTextBlock: {
    flexGrow: 1,
    flexShrink: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 0,
  },
  packImageWrap: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
    overflow: 'hidden',
  },
  packImageWrapCompact: {
    marginBottom: 2,
  },
  packImageBox: {
    width: '100%',
    aspectRatio: 1,
    alignSelf: 'center',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  packImageFill: {
    width: '100%',
    height: '100%',
  },
  packTitle: {
    color: '#FFC84D',
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0.5,
    fontFamily: 'Belanosima-Regular',
    textAlign: 'center',
    textShadowColor: 'rgba(17, 59, 102, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
    marginBottom: 4,
  },
  packTitleTiny: {
    fontSize: 13,
    lineHeight: 15,
  },
  packDescription: {
    color: 'rgba(237, 235, 255, 0.88)',
    fontSize: 11,
    lineHeight: 14,
    fontFamily: 'Belanosima-Regular',
    textAlign: 'center',
    marginBottom: 0,
    marginTop: 2,
    alignSelf: 'stretch',
  },
  packDescriptionTiny: {
    fontSize: 10,
    lineHeight: 13,
  },
  priceButtonClip: {
    width: '90%',
    marginTop: 8,
    borderRadius: 24,
    overflow: 'hidden',
    alignSelf: 'center',
    backgroundColor: 'rgba(8, 52, 22, 0.45)',
    padding: 2,
  },
  priceButtonClipCompact: {
    width: '92%',
  },
  pricePill: {
    position: 'relative',
    width: '100%',
    minHeight: 46,
    paddingVertical: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 21,
    overflow: 'hidden',
    backgroundColor: '#5EC938',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.55)',
    borderLeftColor: 'rgba(255, 255, 255, 0.28)',
    borderRightColor: 'rgba(12, 72, 22, 0.35)',
    borderBottomColor: 'rgba(12, 72, 22, 0.55)',
    ...Platform.select({
      ios: {
        shadowColor: '#0a3010',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.28,
        shadowRadius: 3,
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  pricePillCompact: {
    minHeight: 44,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  pricePillRim: {
    ...StyleSheet.absoluteFill,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    margin: 1,
  },
  pricePillFace: {
    ...StyleSheet.absoluteFill,
    top: 3,
    bottom: 5,
    left: 4,
    right: 4,
    borderRadius: 17,
    backgroundColor: '#78E852',
    opacity: 0.95,
  },
  pricePillGloss: {
    position: 'absolute',
    top: 5,
    left: '12%',
    right: '12%',
    height: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.38)',
  },
  pricePillShade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: 'rgba(10, 62, 18, 0.22)',
  },
  megaCard: {
    borderRadius: 18,
    backgroundColor: 'rgba(10, 66, 102, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
    marginTop: 0,
  },
  megaCardInner: {
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  megaCardInnerCompact: {
    paddingHorizontal: 9,
    paddingVertical: 8,
    columnGap: 6,
  },
  megaImageWrap: {
    width: '44%',
    maxWidth: '44%',
    aspectRatio: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  megaImageBox: {
    width: '100%',
    height: '100%',
    maxWidth: '100%',
    maxHeight: '100%',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  megaImageFill: {
    width: '100%',
    height: '100%',
  },
  megaTextCol: {
    flex: 1,
    alignItems: 'center',
  },
  megaTitle: {
    color: '#FFC84D',
    fontSize: 21,
    lineHeight: 23,
    letterSpacing: 0.7,
    fontFamily: 'Belanosima-Regular',
    textAlign: 'center',
    textShadowColor: 'rgba(17, 59, 102, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
    marginBottom: 4,
  },
  megaTitleTiny: {
    fontSize: 20,
    lineHeight: 22,
  },
  megaDescription: {
    color: 'rgba(237, 235, 255, 0.88)',
    fontSize: 11,
    lineHeight: 14,
    fontFamily: 'Belanosima-Regular',
    textAlign: 'center',
    marginBottom: 10,
    alignSelf: 'stretch',
  },
  priceText: {
    color: '#143D12',
    fontSize: 19,
    lineHeight: 21,
    fontFamily: 'Belanosima-Regular',
    letterSpacing: 0,
    textAlign: 'center',
    width: '100%',
    textShadowColor: 'rgba(255, 255, 255, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 0.5,
  },
  priceTextLayer: {
    zIndex: 2,
  },
  priceTextTiny: {
    fontSize: 17,
    lineHeight: 19,
  },
  purchasingOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 16,
    rowGap: 4,
    marginBottom: 10,
    marginTop: 2,
    paddingHorizontal: 12,
  },
  footerLinkText: {
    color: '#CBEFFF',
    fontSize: 14,
    lineHeight: 16,
    fontFamily: 'Belanosima-Regular',
    textDecorationLine: 'underline',
    textShadowColor: 'rgba(13, 52, 98, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
});

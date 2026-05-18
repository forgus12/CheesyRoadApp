import { useMemo } from 'react';
import { Image, ImageBackground, Linking, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '../config/legal';
import { splashScreenStyles as styles } from '../styles/splashScreenStyles';
import { SPLASH_UNDERLAY_LIGHT } from '../constants/splashSurface';
import { gameAudio } from '../services/gameAudio';
import { androidRasterImageProps } from '../utils/androidImageQuality';

/** Реальные пиксели `mouse-coins-design.png` (sips); иначе контейнер уже арта — обрезка по краям при contain */
const MOUSE_NATURAL_W = 430;
const MOUSE_NATURAL_H = 468;
const START_BTN_ASPECT = 380 / 108;
const SPLASH_H_PAD = 18;
/** Масштаб лого относительно базового макета (300×170) */
const LOGO_SCALE = 1.5;
const LOGO_ASSET_W = 300;
const LOGO_ASSET_H = 170;
const LOGO_STYLE_MAX_W = LOGO_ASSET_W * LOGO_SCALE;
const LOGO_CAP_MAX_H = LOGO_ASSET_H * LOGO_SCALE;
/** Ниже этого порога — более плотные отступы контейнера */
const SPLASH_COMPACT_MAX_HEIGHT = 700;

type SplashLayoutSizes = {
  logoMaxH: number;
  disclaimerFont: number;
  disclaimerLineHeight: number;
  linksFont: number;
  linksLineHeight: number;
  /** Ширина арта = safe area (к краям) */
  mouseW: number;
  /** Высота арта при такой ширине (полный кадр) */
  mouseH: number;
  /** Видимая высота: при нехватке места обрезаем сверху, низ (монеты) в кадре */
  mouseClipH: number;
  startBtnW: number;
  startBtnH: number;
};

type SplashScreenProps = {
  onStartGame: () => void;
};

export function SplashScreen({ onStartGame }: SplashScreenProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = winH < SPLASH_COMPACT_MAX_HEIGHT;

  const layoutSizes = useMemo((): SplashLayoutSizes => {
    const fullContentW = Math.max(240, winW - insets.left - insets.right);
    const usableW = Math.max(240, fullContentW - SPLASH_H_PAD * 2);
    const disclaimerSmall = winH < SPLASH_COMPACT_MAX_HEIGHT;
    const disclaimerFont = disclaimerSmall ? 15 : 20;
    const disclaimerLineHeight = disclaimerSmall ? 18 : 26;
    const linksFont = disclaimerSmall ? 14 : 17;
    const linksLineHeight = disclaimerSmall ? 20 : 24;

    const footerBlock = 52;
    const containerVerticalPad = compact ? 8 + 12 : 14 + 28;

    const availableInner =
      winH - insets.top - insets.bottom - containerVerticalPad - footerBlock - 4;

    const startBtnW = Math.min(380, usableW);
    const startBtnH = startBtnW / START_BTN_ASPECT;
    /** Кнопка absolute внизу — зазор только против наложения; меньше = выше лимит мыши = шире арт на узком экране */
    const mouseBtnGap = 4;
    const mouseBottomBreathing = 2;

    let minMouseH = compact ? 72 : 100;
    let reservedUnderMouse = startBtnH + mouseBtnGap + minMouseH + mouseBottomBreathing;
    while (availableInner < reservedUnderMouse + 48 && minMouseH > 52) {
      minMouseH -= 8;
      reservedUnderMouse = startBtnH + mouseBtnGap + minMouseH + mouseBottomBreathing;
    }

    const logoWidthLimit = (Math.min(LOGO_STYLE_MAX_W, usableW) * LOGO_ASSET_H) / LOGO_ASSET_W;
    const logoHeightScreenFrac = fullContentW < 400 ? 0.12 * LOGO_SCALE : 0.14 * LOGO_SCALE;
    const logoMaxH = Math.min(
      LOGO_CAP_MAX_H,
      winH * logoHeightScreenFrac,
      logoWidthLimit,
      Math.max(36, availableInner - reservedUnderMouse),
    );

    const centerFlexHeight = Math.max(0, availableInner - logoMaxH);
    const verticalMouseCap = Math.max(
      0,
      centerFlexHeight - startBtnH - mouseBtnGap - mouseBottomBreathing,
    );

    /** Всегда на всю ширину safe area; если высоты мало — клип сверху, монеты у краёв остаются */
    const mouseW = fullContentW;
    const mouseH = (mouseW * MOUSE_NATURAL_H) / MOUSE_NATURAL_W;
    const heightBudget =
      verticalMouseCap > 0 ? verticalMouseCap : Math.max(72, mouseH * 0.36);
    const mouseClipH = Math.min(mouseH, Math.max(1, heightBudget));

    return {
      logoMaxH,
      disclaimerFont,
      disclaimerLineHeight,
      linksFont,
      linksLineHeight,
      mouseW,
      mouseH,
      mouseClipH,
      startBtnW,
      startBtnH,
    };
  }, [compact, winW, winH, insets.top, insets.bottom, insets.left, insets.right]);

  const openUrl = async (url: string) => {
    gameAudio.playUiClick();
    try {
      await Linking.openURL(url);
    } catch {
      // Ignore failed link open attempts.
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/splash-bg-light.png')}
      style={[styles.background, { backgroundColor: SPLASH_UNDERLAY_LIGHT }]}
      resizeMode="cover"
      {...androidRasterImageProps}
    >
      <SafeAreaView
        style={[styles.splashContainer, compact ? styles.splashLayoutCompact : styles.splashLayoutLarge]}
      >
        <View style={styles.splashTop}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={[styles.splashLogo, { maxHeight: layoutSizes.logoMaxH }]}
            resizeMode="contain"
            {...androidRasterImageProps}
          />
        </View>

        <View
          style={[styles.splashCenter, compact ? styles.splashCenterCompact : styles.splashCenterLarge]}
        >
          <View style={styles.mouseBleedWrap}>
            <View style={[styles.mouseClip, { height: layoutSizes.mouseClipH }]}>
              <Image
                source={require('../../assets/images/mouse-coins-design.png')}
                style={[styles.mouseImage, { width: layoutSizes.mouseW, height: layoutSizes.mouseH }]}
                resizeMode="contain"
                {...androidRasterImageProps}
              />
            </View>
          </View>

          <Pressable
            style={styles.startButtonWrapper}
            onPress={() => {
              gameAudio.playUiClick();
              onStartGame();
            }}
          >
            <Image
              source={require('../../assets/images/start-game-button-design.png')}
              style={{ width: layoutSizes.startBtnW, height: layoutSizes.startBtnH }}
              resizeMode="contain"
              {...androidRasterImageProps}
            />
          </Pressable>
        </View>

        <View
          style={[styles.splashBottom, compact ? styles.splashBottomCompact : styles.splashBottomLarge]}
        >
          <Text
            style={[
              styles.disclaimerText,
              {
                fontSize: layoutSizes.disclaimerFont,
                lineHeight: layoutSizes.disclaimerLineHeight,
              },
            ]}
          >
            {'By tapping "Start Game" you confirm that you are 18+ and'}
          </Text>
          <Text
            style={[
              styles.linksText,
              {
                fontSize: layoutSizes.linksFont,
                lineHeight: layoutSizes.linksLineHeight,
              },
            ]}
          >
            our{' '}
            <Text style={styles.linkText} onPress={() => openUrl(TERMS_OF_USE_URL)}>
              Terms Of Use
            </Text>{' '}
            &{' '}
            <Text style={styles.linkText} onPress={() => openUrl(PRIVACY_POLICY_URL)}>
              Privacy Policy
            </Text>
          </Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

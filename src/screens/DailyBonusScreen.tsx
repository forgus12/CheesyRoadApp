import { useMemo } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SPLASH_UNDERLAY_LIGHT } from '../constants/splashSurface';
import { gameAudio } from '../services/gameAudio';
import { dailyBonusScreenStyles as styles } from '../styles/dailyBonusScreenStyles';
import { androidRasterImageProps } from '../utils/androidImageQuality';

const TITLE_IMAGE = require('../../assets/images/daily-bonus-title.png');
const ILLUSTRATION_IMAGE = require('../../assets/images/daily-bonus-illustration.png');
const CTA_IMAGE = require('../../assets/images/daily-bonus-cta-button.png');
/** Та же монета, что на дорожке — для плашки с суммой */
const COIN_ICON = require('../../assets/images/generated/ChatGPT_Image_23____._2026__.__14_01_21-Photoroom_2-74c73632-57d3-47c7-a244-6c7c1b256864.png');

const TITLE_ASPECT = 1878 / 512;
const ILLUSTRATION_ASPECT = 545 / 512;
const CTA_ASPECT = 2592 / 512;

type DailyBonusScreenProps = {
  rewardAmount: number;
  onCollect: () => void;
};

export function DailyBonusScreen({ rewardAmount, onCollect }: DailyBonusScreenProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const layout = useMemo(() => {
    const scrollHorizontalPad = 16 * 2;
    const usableW = Math.max(
      0,
      winW - scrollHorizontalPad - insets.left - insets.right,
    );
    const cardMaxW = Math.min(400, usableW);
    const innerW = Math.max(0, cardMaxW - 32);

    const titleW = Math.min(innerW + 8, Math.max(0, cardMaxW - 8));
    const titleH = titleW > 0 ? titleW / TITLE_ASPECT : 0;

    const maxIllusH = Math.min(winH * 0.34, 280);
    let illusW = Math.min(innerW, 360);
    let illusH = illusW > 0 ? illusW / ILLUSTRATION_ASPECT : 0;
    if (illusH > maxIllusH && maxIllusH > 0) {
      illusH = maxIllusH;
      illusW = illusH * ILLUSTRATION_ASPECT;
    }

    const ctaW = Math.min(innerW, 320);
    const ctaH = ctaW > 0 ? ctaW / CTA_ASPECT : 0;

    return { cardMaxW, innerW, titleW, titleH, illusW, illusH, ctaW, ctaH };
  }, [winW, winH, insets.left, insets.right]);

  const handleCollect = () => {
    gameAudio.playUiClick();
    onCollect();
  };

  return (
    <ImageBackground
      source={require('../../assets/images/splash-bg-light.png')}
      style={[styles.background, { backgroundColor: SPLASH_UNDERLAY_LIGHT }]}
      resizeMode="cover"
      {...androidRasterImageProps}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={[styles.card, { maxWidth: layout.cardMaxW, width: '100%' }]}>
            <Image
              source={TITLE_IMAGE}
              style={[styles.titleImage, { width: layout.titleW, height: layout.titleH }]}
              resizeMode="contain"
              accessibilityRole="image"
              accessibilityLabel="Daily bonus"
              {...androidRasterImageProps}
            />

            <Text style={styles.subtitle} accessibilityRole="text">
              We give you daily bonus!
            </Text>

            <Image
              source={ILLUSTRATION_IMAGE}
              style={[styles.illustrationImage, { width: layout.illusW, height: layout.illusH }]}
              resizeMode="contain"
              {...androidRasterImageProps}
            />

            {rewardAmount > 0 ? (
              <View style={styles.rewardPill} accessibilityRole="text" accessibilityLabel={`${rewardAmount} coins`}>
                <Image source={COIN_ICON} style={styles.rewardCoin} resizeMode="contain" {...androidRasterImageProps} />
                <Text style={styles.rewardPillText}>{rewardAmount.toLocaleString()}</Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [styles.ctaPressable, pressed && styles.ctaPressablePressed]}
              accessibilityRole="button"
              accessibilityLabel={
                rewardAmount > 0
                  ? `Get free gold, claim ${rewardAmount.toLocaleString()} coins`
                  : 'Get free gold, claim daily bonus'
              }
              onPress={handleCollect}
            >
              <Image
                source={CTA_IMAGE}
                style={[styles.ctaImage, { width: layout.ctaW, height: layout.ctaH }]}
                resizeMode="contain"
                {...androidRasterImageProps}
              />
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

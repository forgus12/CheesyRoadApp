import LinearGradient from 'react-native-linear-gradient';
import { Image, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

type HeaderButtonConfig = {
  key: HeaderButtonKey;
  style: ViewStyle;
};

export type HeaderButtonKey = 'Settings' | 'Store' | 'Trophy' | 'Balance' | 'Wheel' | 'Exchange';

type GameHeaderProps = {
  onButtonPress: (buttonName: HeaderButtonKey) => void;
  isDarkTheme?: boolean;
  balance: number;
};

/** Matches splash-bg-dark.png — fills the gap when cropping the header PNG’s light bottom band */
const HEADER_DARK_THEME_FILL = '#0A2F45';
const BALANCE_BG_IMAGE =
  require('../../assets/images/generated/svgviewer-png-output__1_-6b8635b9-c5dc-44aa-8cca-63fb9cb017ca.png');

export function GameHeader({ onButtonPress, isDarkTheme, balance }: GameHeaderProps) {
  return (
    <View style={[styles.headerWrapper, isDarkTheme && styles.headerWrapperDark]}>
      <Image
        source={require('../../assets/images/game-header-clean.png')}
        style={styles.headerBackgroundImage}
        resizeMode="cover"
      />
      {isDarkTheme ? (
        <LinearGradient
          pointerEvents="none"
          colors={[
            'rgba(10, 47, 69, 0)',
            'rgba(10, 47, 69, 0.5)',
            'rgba(10, 47, 69, 0.97)',
            HEADER_DARK_THEME_FILL,
          ]}
          locations={[0, 0.28, 0.62, 1]}
          style={styles.headerDarkBottomGradient}
        />
      ) : null}

      {headerButtons.map(button => (
        <Pressable
          key={button.key}
          style={[styles.headerHitArea, button.style]}
          onPress={() => onButtonPress(button.key)}
        />
      ))}
      <View pointerEvents="none" style={styles.balanceBadge}>
        <Image source={BALANCE_BG_IMAGE} style={styles.balanceBadgeBackground} resizeMode="contain" />
        <Text
          style={styles.balanceText}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.72}
        >
          {balance.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    width: '100%',
    aspectRatio: 700 / 274,
    maxHeight: 170,
    minHeight: 142,
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerWrapperDark: {
    backgroundColor: HEADER_DARK_THEME_FILL,
  },
  headerBackgroundImage: {
    position: 'absolute',
    top: -2,
    left: 0,
    width: '100%',
    height: '102%',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  /**
   * PNG has a tall light-cyan block (~lower third) meant for light splash; mask it on dark theme.
   * Gradient keeps the transition softer than a flat overlay.
   */
  headerDarkBottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '44%',
    zIndex: 1,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerHitArea: {
    position: 'absolute',
    borderRadius: 14,
    zIndex: 2,
  },
  headerSettingsHitArea: {
    top: 49,
    left: 26,
    width: 36,
    height: 36,
  },
  headerStoreHitArea: {
    top: 49,
    left: 67,
    width: 36,
    height: 36,
  },
  headerTrophyHitArea: {
    top: 49,
    left: 109,
    width: 36,
    height: 36,
  },
  headerBalanceHitArea: {
    top: '31%',
    left: '36%',
    width: '27%',
    height: '34%',
  },
  headerWheelHitArea: {
    top: 49,
    right: 118,
    width: 36,
    height: 36,
  },
  headerExchangeHitArea: {
    top: '32%',
    right: '5%',
    width: '21%',
    height: '33%',
  },
  balanceBadge: {
    position: 'absolute',
    top: '40%',
    left: '33%',
    width: '27%',
    aspectRatio: 240 / 72,
    justifyContent: 'center',
    zIndex: 2,
  },
  balanceBadgeBackground: {
    ...StyleSheet.absoluteFill,
    width: '120%',
    height: '100%',
  },
  balanceText: {
    paddingLeft: 16,
    paddingRight: 26,
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 16,
    lineHeight: 18,
    textAlign: 'center',
    includeFontPadding: false,
    textShadowColor: 'rgba(7, 28, 63, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

const headerButtons: HeaderButtonConfig[] = [
  { key: 'Settings', style: styles.headerSettingsHitArea },
  { key: 'Store', style: styles.headerStoreHitArea },
  { key: 'Trophy', style: styles.headerTrophyHitArea },
  { key: 'Balance', style: styles.headerBalanceHitArea },
  { key: 'Wheel', style: styles.headerWheelHitArea },
  { key: 'Exchange', style: styles.headerExchangeHitArea },
];

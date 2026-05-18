import { useMemo } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type HeaderButtonKey = 'Settings' | 'Store' | 'Trophy' | 'Balance' | 'Wheel' | 'Exchange';

type GameHeaderProps = {
  onButtonPress: (buttonName: HeaderButtonKey) => void;
  isDarkTheme?: boolean;
  balance: number;
};

const DESIGN_WIDTH = 430;
const ICON_PX_BASE = 36;
const ICON_GAP_BASE = 8;

const BALANCE_BG_IMAGE =
  require('../../assets/images/generated/svgviewer-png-output__1_-6b8635b9-c5dc-44aa-8cca-63fb9cb017ca.png');

const HEADER_BACKGROUND = require('../../assets/images/game-header-clean.png');

const HEADER_BUTTON_IMAGES: Partial<Record<HeaderButtonKey, ImageSourcePropType>> = {
  Settings: require('../../assets/images/header/header-settings.png'),
  Store: require('../../assets/images/header/header-store.png'),
  Trophy: require('../../assets/images/header/header-trophy.png'),
  Wheel: require('../../assets/images/header/header-wheel.png'),
  Exchange: require('../../assets/images/header/header-exchange.png'),
};

type HitSlop = { top: number; bottom: number; left: number; right: number };

const HEADER_HIT_SLOP: Record<HeaderButtonKey, HitSlop> = {
  Settings: { top: 12, bottom: 12, left: 8, right: 8 },
  Store: { top: 12, bottom: 12, left: 8, right: 8 },
  Trophy: { top: 12, bottom: 12, left: 8, right: 8 },
  Balance: { top: 12, right: 12, bottom: 12, left: 12 },
  Wheel: { top: 12, right: 12, bottom: 12, left: 12 },
  Exchange: { top: 12, right: 12, bottom: 12, left: 12 },
};

function HeaderIconPressable({
  name,
  onPress,
  iconSize,
  slotWidth,
}: {
  name: Exclude<HeaderButtonKey, 'Balance'>;
  onPress: () => void;
  iconSize: number;
  /** Ширина тап-зоны; по умолчанию квадрат `iconSize` (для Exchange — ~в 2 раза шире). */
  slotWidth?: number;
}) {
  const source = HEADER_BUTTON_IMAGES[name];
  if (!source) {
    return null;
  }

  const hitSlop = HEADER_HIT_SLOP[name];
  const w = slotWidth ?? iconSize;
  const slotStyle = { width: w, height: iconSize } as const;
  const imageStyle = { width: w, height: iconSize } as const;
  return (
    <Pressable
      style={[styles.iconButton, slotStyle]}
      onPress={onPress}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={name}
    >
      <Image source={source} style={imageStyle} resizeMode="contain" />
    </Pressable>
  );
}

export function GameHeader({ onButtonPress, balance }: GameHeaderProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  const { iconSize, iconGap, exchangeSlotWidth, balanceMaxWidth, padH, balanceFontSize } = useMemo(() => {
    const scale = Math.min(1.15, Math.max(0.68, windowWidth / DESIGN_WIDTH));
    const icon = Math.round(Math.min(40, Math.max(26, ICON_PX_BASE * scale)));
    const gap = Math.max(4, Math.round(ICON_GAP_BASE * scale));
    const usableW = windowWidth - Math.max(6, Math.round(10 * scale)) * 2;
    const colW = usableW / 3;
    const balMax = Math.min(220, Math.round(colW * 1.05));
    const horizontal = Math.max(6, Math.round(10 * scale));
    const balFs = Math.max(13, Math.round(16 * (icon / ICON_PX_BASE)));
    const exchangeW = Math.round(icon * 2);
    return {
      iconSize: icon,
      iconGap: gap,
      exchangeSlotWidth: exchangeW,
      balanceMaxWidth: balMax,
      padH: horizontal,
      balanceFontSize: balFs,
    };
  }, [windowWidth]);

  return (
    <View style={styles.headerBar}>
      <Image source={HEADER_BACKGROUND} style={styles.headerBackgroundImage} resizeMode="cover" />

      <View style={[styles.headerRow, { paddingTop: insets.top, paddingHorizontal: padH }]} pointerEvents="box-none">
        <View style={[styles.zone, styles.zoneLeft, { gap: iconGap }]}>
          <HeaderIconPressable name="Settings" iconSize={iconSize} onPress={() => onButtonPress('Settings')} />
          <HeaderIconPressable name="Store" iconSize={iconSize} onPress={() => onButtonPress('Store')} />
          <HeaderIconPressable name="Trophy" iconSize={iconSize} onPress={() => onButtonPress('Trophy')} />
        </View>

        <View style={styles.zoneCenter} pointerEvents="box-none">
          <Pressable
            style={styles.balanceTap}
            onPress={() => onButtonPress('Balance')}
            hitSlop={HEADER_HIT_SLOP.Balance}
            accessibilityRole="button"
            accessibilityLabel="Balance"
          >
            <View pointerEvents="none" style={[styles.balanceBadge, { maxWidth: balanceMaxWidth }]}>
              <Image source={BALANCE_BG_IMAGE} style={styles.balanceBadgeBackground} resizeMode="contain" />
              <Text
                style={[
                  styles.balanceText,
                  {
                    fontSize: balanceFontSize,
                    lineHeight: Math.round(balanceFontSize * 1.15),
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {balance.toFixed(2)}
              </Text>
            </View>
          </Pressable>
        </View>

        <View style={[styles.zone, styles.zoneRight, { gap: iconGap }]}>
          {/*
            Слева 3 иконки и 2 gap = 3*icon + 2*gap; справа wheel + exchange (2*icon) + 1 gap = 3*icon + gap.
            Невидимый спейсер компенсирует недостающий gap, чтобы блок справа по ширине совпадал с левым.
          */}
          <View pointerEvents="none" style={{ width: iconGap, flexShrink: 0 }} />
          <HeaderIconPressable name="Wheel" iconSize={iconSize} onPress={() => onButtonPress('Wheel')} />
          <HeaderIconPressable
            name="Exchange"
            iconSize={iconSize}
            slotWidth={exchangeSlotWidth}
            onPress={() => onButtonPress('Exchange')}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBar: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    paddingBottom: 10,
    backgroundColor: 'transparent',
  },
  headerBackgroundImage: {
    ...StyleSheet.absoluteFill,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    zIndex: 2,
  },
  zone: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  zoneLeft: {
    justifyContent: 'flex-start',
  },
  zoneRight: {
    justifyContent: 'flex-end',
  },
  zoneCenter: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceTap: {
    maxWidth: '100%',
    alignItems: 'center',
    transform: [{ translateX: -10 }],
  },
  balanceBadge: {
    position: 'relative',
    width: '100%',
    aspectRatio: 240 / 72,
    justifyContent: 'center',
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
    textAlign: 'center',
    includeFontPadding: false,
    textShadowColor: 'rgba(7, 28, 63, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

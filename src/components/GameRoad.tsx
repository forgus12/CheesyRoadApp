import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import { Animated, Image, StyleProp, StyleSheet, Text, TextStyle, View } from 'react-native';
import {
  MOUSE_HEIGHT,
  MOUSE_WIDTH,
  ROAD_CELL_HEIGHT,
  ROAD_EFFECTIVE_CELL_STEP,
  ROAD_JUMP_EXTRA_WIDTH,
  ROAD_CELL_OVERLAP,
  ROAD_CELL_WIDTH,
} from '../constants/game';
import { androidRasterImageProps } from '../utils/androidImageQuality';

/** Неподвижная мышь на дорожке (между прыжками). */
const RUNNER_IMAGE = require('../../assets/images/game-mouse-runner.png');
const JUMP_IMAGE = require('../../assets/images/game-mouse-jump.png');
const DEATH_IMAGE = require('../../assets/images/game-mouse-death.png');
/** Натуральные пиксели game-mouse-death.png */
const DEATH_NATURAL_W = 767;
const DEATH_NATURAL_H = 512;
const DEATH_DISPLAY_H = 140;
const DEATH_DISPLAY_W = (DEATH_DISPLAY_H * DEATH_NATURAL_W) / DEATH_NATURAL_H;
const DEATH_MOUSE_LEFT = 32 + (MOUSE_WIDTH - DEATH_DISPLAY_W) / 2;
const TRAP_IMAGE_URI =
  require('../../assets/images/generated/ChatGPT_Image_23____._2026__.__14_01_21-Photoroom_2-ffd68489-f2d2-429d-98a2-7e6360102c3a.png');
const COIN_IMAGE_URI =
  require('../../assets/images/generated/ChatGPT_Image_23____._2026__.__14_01_21-Photoroom_2-74c73632-57d3-47c7-a244-6c7c1b256864.png');
const CHEESE_IMAGE_URI =
  require('../../assets/images/generated/cheese-2fba0ce4-3c67-4b5d-97e8-cf9a51b7b3d4.png');

type GameRoadProps = {
  mouseProgress: Animated.Value;
  mouseBounce: Animated.Value;
  mouseSquash: Animated.Value;
  /** Спрайт прыжка на время анимации шага */
  useJumpSprite: boolean;
  isLose: boolean;
  currentStep: number;
  multipliers: number[];
};

type GradientMultiplierTextProps = {
  value: string;
  textStyle: StyleProp<TextStyle>;
};

function GradientMultiplierText({ value, textStyle }: GradientMultiplierTextProps) {
  return (
    <MaskedView
      style={styles.gradientMultiplierMask}
      maskElement={
        <Text numberOfLines={1} style={[textStyle, styles.gradientMaskText]}>
          {value}
        </Text>
      }
    >
      <LinearGradient
        colors={['#FBE8FE', '#CAB6FD']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
      >
        <Text numberOfLines={1} style={[textStyle, styles.gradientTextPlaceholder]}>
          {value}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
}

export function GameRoad({
  mouseProgress,
  mouseBounce,
  mouseSquash,
  useJumpSprite,
  isLose,
  currentStep,
  multipliers,
}: GameRoadProps) {
  const roadCellCount = multipliers.length;
  const roadStripWidth = ROAD_CELL_WIDTH + ROAD_EFFECTIVE_CELL_STEP * (roadCellCount - 1);

  const formatMultiplier = (value: number) => {
    if (Number.isInteger(value)) {
      return value.toString();
    }
    return value.toFixed(2).replace(/\.?0+$/, '');
  };

  const getMultiplierTextByStep = (step: number) => {
    const safeStep = Math.max(0, Math.min(step, multipliers.length - 1));
    return `x${formatMultiplier(multipliers[safeStep])}`;
  };

  const fullTrackDistance =
    (ROAD_EFFECTIVE_CELL_STEP + ROAD_JUMP_EXTRA_WIDTH) * (roadCellCount - 1);
  const travelDistance = fullTrackDistance;

  return (
    <View style={styles.roadWrapper}>
      <View style={styles.roadClipper} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.roadStrip,
            {
              width: roadStripWidth,
              height: ROAD_CELL_HEIGHT,
              transform: [
                {
                  translateX: Animated.multiply(mouseProgress, -travelDistance),
                },
              ],
            },
          ]}
        >
          {Array.from({ length: roadCellCount }).map((_, index) => (
            <View
              key={`road-cell-${index}`}
              style={[
                styles.roadCellWrapper,
                index === 0 ? styles.firstRoadCell : styles.nextRoadCell,
                { width: ROAD_CELL_WIDTH, height: ROAD_CELL_HEIGHT },
              ]}
            >
              <Image
                source={
                  index === 0
                    ? require('../../assets/images/game-road-tile-start.png')
                    : require('../../assets/images/game-road-tile.png')
                }
                style={styles.roadCell}
                resizeMode="contain"
              />
              {index > 0 && index < roadCellCount - 1 ? (
                <Image
                  source={index < currentStep ? COIN_IMAGE_URI : TRAP_IMAGE_URI}
                  style={index < currentStep ? styles.cellCoinImage : styles.cellTrapImage}
                  resizeMode="contain"
                />
              ) : null}
              {index === roadCellCount - 1 ? (
                <Image source={CHEESE_IMAGE_URI} style={styles.cellCheeseImage} resizeMode="contain" />
              ) : null}
            </View>
          ))}
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={[
            styles.multiplierStrip,
            {
              width: roadStripWidth,
              transform: [
                {
                  translateX: Animated.multiply(mouseProgress, -travelDistance),
                },
              ],
            },
          ]}
        >
          {multipliers.map((_, index) => (
            <View
              key={`multiplier-${index}`}
              style={[
                styles.multiplierCell,
                index === 0 ? styles.firstRoadCell : styles.nextRoadCell,
                { width: ROAD_CELL_WIDTH },
              ]}
            >
              {index > 0 ? (
                <View style={index === currentStep ? styles.hiddenMultiplierText : undefined}>
                  <GradientMultiplierText
                    value={getMultiplierTextByStep(index)}
                    textStyle={styles.multiplierText}
                  />
                </View>
              ) : null}
            </View>
          ))}
        </Animated.View>
      </View>

      {isLose ? (
        <Image
          source={DEATH_IMAGE}
          style={[
            styles.deathMouse,
            {
              width: DEATH_DISPLAY_W,
              height: DEATH_DISPLAY_H,
            },
          ]}
          resizeMode="contain"
          {...androidRasterImageProps}
        />
      ) : (
        <Animated.Image
          source={useJumpSprite ? JUMP_IMAGE : RUNNER_IMAGE}
          style={[
            styles.runnerMouse,
            {
              width: MOUSE_WIDTH,
              height: MOUSE_HEIGHT,
              transform: [{ translateY: mouseBounce }, { scaleY: mouseSquash }],
            },
          ]}
          resizeMode="contain"
          {...androidRasterImageProps}
        />
      )}

      {currentStep > 0 ? (
        <View pointerEvents="none" style={styles.activeMultiplierWrapper}>
          <GradientMultiplierText
            value={getMultiplierTextByStep(currentStep)}
            textStyle={styles.activeMultiplierText}
          />
        </View>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  roadWrapper: {
    width: '100%',
    marginTop: 14,
    minHeight: 248,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  roadClipper: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  roadStrip: {
    position: 'absolute',
    left: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  roadCell: {
    width: '100%',
    height: '100%',
    alignSelf: 'center',
  },
  roadCellWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstRoadCell: {
    marginLeft: 0,
  },
  nextRoadCell: {
    marginLeft: -ROAD_CELL_OVERLAP,
  },
  multiplierStrip: {
    position: 'absolute',
    left: 0,
    bottom: 200,
    flexDirection: 'row',
    alignItems: 'center',
  },
  multiplierCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  multiplierText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  hiddenMultiplierText: {
    opacity: 0,
  },
  runnerMouse: {
    position: 'absolute',
    left: 32,
    bottom: 102,
  },
  deathMouse: {
    position: 'absolute',
    left: DEATH_MOUSE_LEFT,
    bottom: 72,
  },
  activeMultiplierWrapper: {
    position: 'absolute',
    left: 32,
    width: MOUSE_WIDTH,
    bottom: 270,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeMultiplierText: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  gradientMultiplierMask: {
    flexShrink: 0,
    alignSelf: 'center',
  },
  gradientMaskText: {
    color: '#000000',
  },
  gradientTextPlaceholder: {
    opacity: 0,
  },
  cellTrapImage: {
    position: 'absolute',
    bottom: 96,
    width: 58,
    height: 58,
  },
  cellCoinImage: {
    position: 'absolute',
    bottom: 98,
    width: 50,
    height: 50,
  },
  cellCheeseImage: {
    position: 'absolute',
    left: '50%',
    bottom: 96,
    width: 58,
    height: 58,
    transform: [{ translateX: -29 }],
  },
});

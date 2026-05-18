import { Image, ImageBackground, Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ModalScreenHeader } from '../components/ModalScreenHeader';
import { splashUnderlayForTheme } from '../constants/splashSurface';
import { leaderboardScreenStyles as styles } from '../styles/leaderboardScreenStyles';
import { androidRasterImageProps } from '../utils/androidImageQuality';

type LeaderboardScreenProps = {
  visible: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
};

type LeaderboardEntry = {
  id: string;
  name: string;
  amount: string;
  rankLabel: string;
  isYou?: boolean;
  trophyType: 'gold' | 'silver' | 'bronze';
};

const GOLD_TROPHY_IMAGE =
  require('../../assets/images/generated/ChatGPT_Image_31____._2026__.__12_48_20__1__1-adc9b825-e5d2-447f-a700-ed73f564c1d1.png');
const SILVER_TROPHY_IMAGE =
  require('../../assets/images/generated/_______-fe9c92e7-988e-4465-927d-ee2e26e7ff6c.png');
const BRONZE_TROPHY_IMAGE =
  require('../../assets/images/generated/_____-3d71060c-7830-4953-ad80-8bc01a56fe3e.png');

const topLeaderboard: LeaderboardEntry[] = [
  { id: '1', name: 'voidDrifter', amount: '$ 100,000', rankLabel: '1', trophyType: 'gold' },
  { id: '2', name: 'AshenPulse', amount: '$ 85,000', rankLabel: '2', trophyType: 'silver' },
  { id: '3', name: 'NeonFalcon', amount: '$ 80,000', rankLabel: '3', trophyType: 'bronze' },
];

const MAX_LEADERBOARD_USERS = 100;
const lowerLeaderboardNames = [
  'CrimsonOrbit',
  'HexaNova',
  'SilentRift',
  'TurboMantis',
  'EchoBlaze',
  'IronPulse',
  'PixelWarden',
  'NovaRacer',
  'VortexFox',
  'ShadowSpark',
];

const lowerLeaderboard: LeaderboardEntry[] = Array.from(
  { length: Math.max(MAX_LEADERBOARD_USERS - topLeaderboard.length, 0) },
  (_, index) => {
    const rank = topLeaderboard.length + index + 1;
    const baseName = lowerLeaderboardNames[index % lowerLeaderboardNames.length];
    const suffix = Math.floor(index / lowerLeaderboardNames.length) + 1;
    const amountValue = Math.max(100, 10000 - index * 100);

    return {
      id: String(rank),
      name: `${baseName}${suffix}`,
      amount: `$ ${amountValue.toLocaleString()}`,
      rankLabel: `#${rank}`,
      trophyType: 'bronze',
    };
  },
);

const youEntry: LeaderboardEntry = {
  id: 'you',
  name: 'You',
  amount: '$ 1,000',
  rankLabel: '#0',
  trophyType: 'bronze',
  isYou: true,
};

const getAmountValue = (amount: string) => Number(amount.replace(/[^0-9]/g, ''));
const youAmountValue = getAmountValue(youEntry.amount);
const leaderboardWithoutYou = [...topLeaderboard, ...lowerLeaderboard];
const betterThanYouCount = leaderboardWithoutYou.filter(
  entry => getAmountValue(entry.amount) > youAmountValue,
).length;
const youRank = Math.min(betterThanYouCount + 1, MAX_LEADERBOARD_USERS);
const youEntryWithRank: LeaderboardEntry = {
  ...youEntry,
  rankLabel: `#${youRank}`,
};
const lowerLeaderboardWithYou: LeaderboardEntry[] = lowerLeaderboard.map(entry => {
  const rank = Number(entry.rankLabel.replace('#', ''));
  if (rank === youRank) {
    return youEntryWithRank;
  }
  return entry;
});

const getTrophySource = (trophyType: LeaderboardEntry['trophyType']) => {
  if (trophyType === 'gold') {
    return GOLD_TROPHY_IMAGE;
  }
  if (trophyType === 'silver') {
    return SILVER_TROPHY_IMAGE;
  }
  return BRONZE_TROPHY_IMAGE;
};

function LeaderboardRow({ item }: { item: LeaderboardEntry }) {
  return (
    <View style={styles.rowCard}>
      <Image source={getTrophySource(item.trophyType)} style={styles.trophy} resizeMode="contain" />
      <Text style={[styles.playerName, item.isYou && styles.playerNameYou]} numberOfLines={1}>
        {item.name}
      </Text>
      <View style={styles.amountPill}>
        <Text style={styles.amountText}>{item.amount}</Text>
        <Text style={styles.amountHint}>Withdrawal Amount</Text>
      </View>
      <View style={styles.rankBox}>
        <Text style={styles.rankValue}>{item.rankLabel}</Text>
        <Text style={styles.rankHint}>Number</Text>
      </View>
    </View>
  );
}

export function LeaderboardScreen({ visible, onClose, isDarkMode = false }: LeaderboardScreenProps) {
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
          <ModalScreenHeader
            title="LEADERBOARD"
            onBack={onClose}
            backAccessibilityLabel="Back from leaderboard"
          />

          <View style={styles.boardShell}>
            <ScrollView
              style={styles.boardScroll}
              contentContainerStyle={styles.boardContent}
              showsVerticalScrollIndicator={false}
            >
              {topLeaderboard.map(entry => (
                <LeaderboardRow key={entry.id} item={entry} />
              ))}

              <View style={styles.divider} />

              {lowerLeaderboardWithYou.map(entry => (
                <LeaderboardRow key={entry.id} item={entry} />
              ))}
            </ScrollView>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </Modal>
  );
}

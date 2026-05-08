import { Image, ImageBackground, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { leaderboardScreenStyles as styles } from '../styles/leaderboardScreenStyles';

type LeaderboardScreenProps = {
  visible: boolean;
  onClose: () => void;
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

const lowerLeaderboard: LeaderboardEntry[] = [
  { id: '4', name: 'CrimsonOrbit', amount: '$ 10,000', rankLabel: '#4', trophyType: 'bronze' },
  { id: '5', name: 'HexaNova', amount: '$ 9,000', rankLabel: '#5', trophyType: 'bronze' },
  { id: '6', name: 'SilentRift', amount: '$ 8,000', rankLabel: '#6', trophyType: 'bronze' },
  { id: '7', name: 'TurboMantis', amount: '$ 7,000', rankLabel: '#7', trophyType: 'bronze' },
  { id: '8', name: 'EchoBlaze', amount: '$ 6,000', rankLabel: '#8', trophyType: 'bronze' },
];

const youEntry: LeaderboardEntry = {
  id: 'you',
  name: 'You',
  amount: '$ 1,000',
  rankLabel: '#54',
  trophyType: 'bronze',
  isYou: true,
};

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

export function LeaderboardScreen({ visible, onClose }: LeaderboardScreenProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <ImageBackground
        source={require('../../assets/images/splash-bg-light.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Back from leaderboard"
            >
              <Text style={styles.backButtonText}>{'‹'}</Text>
            </Pressable>
            <Text style={styles.headerTitle}>LEADERBOARDS</Text>
            <View style={styles.backButtonPlaceholder} />
          </View>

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

              {lowerLeaderboard.map(entry => (
                <LeaderboardRow key={entry.id} item={entry} />
              ))}

              <LeaderboardRow item={youEntry} />
            </ScrollView>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </Modal>
  );
}

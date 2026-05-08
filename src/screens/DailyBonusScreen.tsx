import { Image, ImageBackground, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gameAudio } from '../services/gameAudio';
import { dailyBonusScreenStyles as styles } from '../styles/dailyBonusScreenStyles';
type DailyBonusScreenProps = {
  rewardAmount: number;
  onCollect: () => void;
};

export function DailyBonusScreen({ rewardAmount, onCollect }: DailyBonusScreenProps) {
  return (
    <ImageBackground
      source={require('../../assets/images/splash-bg-light.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Pressable
            style={styles.bonusButton}
            accessibilityRole="button"
            accessibilityLabel={`Collect daily bonus ${rewardAmount} coins`}
            onPress={() => {
              gameAudio.playUiClick();
              onCollect();
            }}
          >
            <Image
              source={require('../../assets/images/daily-bonus-screen.png')}
              style={styles.bonusImage}
              resizeMode="contain"
            />
          </Pressable>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

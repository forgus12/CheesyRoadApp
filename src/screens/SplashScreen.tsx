import { Image, ImageBackground, Linking, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { splashScreenStyles as styles } from '../styles/splashScreenStyles';
import { gameAudio } from '../services/gameAudio';

type SplashScreenProps = {
  onStartGame: () => void;
};

export function SplashScreen({ onStartGame }: SplashScreenProps) {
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
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.splashContainer}>
        <View style={styles.splashTop}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.splashLogo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.splashCenter}>
          <Image
            source={require('../../assets/images/mouse-coins-design.png')}
            style={styles.mouseImage}
            resizeMode="contain"
          />

          <Pressable
            style={styles.startButtonWrapper}
            onPress={() => {
              gameAudio.playUiClick();
              onStartGame();
            }}
          >
            <Image
              source={require('../../assets/images/start-game-button-design.png')}
              style={styles.startButtonImage}
              resizeMode="contain"
            />
          </Pressable>
        </View>

        <View style={styles.splashBottom}>
          <Text style={styles.disclaimerText}>
            By tapping "Let's Play" you confirm that you are 18+ and
          </Text>
          <Text style={styles.linksText}>
            our{' '}
            <Text style={styles.linkText} onPress={() => openUrl('https://example.com/terms')}>
              Terms Of Use
            </Text>{' '}
            &{' '}
            <Text style={styles.linkText} onPress={() => openUrl('https://example.com/privacy')}>
              Privacy Policy
            </Text>
          </Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

import { useEffect, useState } from 'react';
import { Image, ImageBackground, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loadingScreenStyles as styles } from '../styles/loadingScreenStyles';
import { splashUnderlayForTheme } from '../constants/splashSurface';
import { androidRasterImageProps } from '../utils/androidImageQuality';

type LoadingScreenProps = {
  isDarkMode: boolean;
  onFinishLoading: () => void;
};

const splashTextImages = [
  require('../../assets/images/splash-text-1.png'),
  require('../../assets/images/splash-text-2.png'),
  require('../../assets/images/splash-text-3.png'),
  require('../../assets/images/splash-text-4.png'),
  require('../../assets/images/splash-text-5.png'),
  require('../../assets/images/splash-text-6.png'),
  require('../../assets/images/splash-text-7.png'),
];

export function LoadingScreen({ isDarkMode, onFinishLoading }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0.08);
  const [splashTextSource] = useState(
    () => splashTextImages[Math.floor(Math.random() * splashTextImages.length)],
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(previous => {
        if (previous >= 1) {
          clearInterval(interval);
          return 1;
        }

        return Math.min(previous + 0.05, 1);
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 1) {
      onFinishLoading();
    }
  }, [progress, onFinishLoading]);

  return (
    <ImageBackground
      source={
        isDarkMode
          ? require('../../assets/images/splash-bg-dark.png')
          : require('../../assets/images/splash-bg-light.png')
      }
      style={[styles.background, { backgroundColor: splashUnderlayForTheme(isDarkMode) }]}
      resizeMode="cover"
      {...androidRasterImageProps}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.topContent}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
            {...androidRasterImageProps}
          />
          <Image source={splashTextSource} style={styles.splashText} resizeMode="contain" {...androidRasterImageProps} />
        </View>

        <View style={styles.bottomContent}>
          <Image
            source={require('../../assets/images/splash-loading-text.png')}
            style={styles.loadingImage}
            resizeMode="contain"
            {...androidRasterImageProps}
          />
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={['#FBE8FE', '#FBE8FE', '#CAB6FD']}
              locations={[0, 0.66, 1]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.progressFill, { width: `${progress * 100}%` }]}
            />
          </View>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

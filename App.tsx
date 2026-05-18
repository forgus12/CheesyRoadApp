import { useCallback, useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DailyBonusScreen } from './src/screens/DailyBonusScreen';
import { GameScreen } from './src/screens/GameScreen';
import { LoadingScreen } from './src/screens/LoadingScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { enableResponsiveTypography } from './src/utils/responsiveTypography';
import { initializeAnalytics } from './src/services/analyticsService';
import { gameAudio } from './src/services/gameAudio';
import { teardownIap } from './src/services/iapService';
import { warnIfAndroidAssetScaleIsLow } from './src/utils/androidImageQuality';

const DAILY_BONUS_REWARD = 1000;

function App() {
  enableResponsiveTypography();

  const isDarkMode = useColorScheme() === 'dark';
  const [isLoading, setIsLoading] = useState(true);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isDailyBonusOpen, setIsDailyBonusOpen] = useState(false);
  const [initialBalance, setInitialBalance] = useState(0);

  useEffect(() => {
    initializeAnalytics();
    gameAudio.initialize();
    return () => {
      gameAudio.teardown();
      teardownIap();
    };
  }, []);

  useEffect(() => {
    warnIfAndroidAssetScaleIsLow(
      [
        require('./assets/images/splash-bg-light.png'),
        require('./assets/images/splash-bg-dark.png'),
        require('./assets/images/logo.png'),
        require('./assets/images/mouse-coins-design.png'),
        require('./assets/images/start-game-button-design.png'),
        require('./assets/images/start-game-button-user.png'),
        require('./assets/images/generated/payout-connect-button.png'),
        require('./assets/images/generated/payout-save-button.png'),
        require('./assets/images/generated/exchange-add-payout.png'),
        require('./assets/images/generated/exchange-play-to-start.png'),
        require('./assets/images/generated/exchange-primary-button.png'),
        require('./assets/images/exchange-please-wait-illustration.png'),
        require('./assets/images/daily-bonus-title.png'),
        require('./assets/images/daily-bonus-illustration.png'),
        require('./assets/images/daily-bonus-cta-button.png'),
      ],
      'core-ui',
    );
  }, []);

  useEffect(() => {
    gameAudio.setMusicMode(isGameStarted ? 'game' : 'menu');
  }, [isGameStarted]);
  const handleFinishLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      {isLoading ? (
        <LoadingScreen
          isDarkMode={isDarkMode}
          onFinishLoading={handleFinishLoading}
        />
      ) : isDailyBonusOpen ? (
        <DailyBonusScreen
          rewardAmount={DAILY_BONUS_REWARD}
          onCollect={() => {
            setInitialBalance(previousBalance => previousBalance + DAILY_BONUS_REWARD);
            setIsDailyBonusOpen(false);
            setIsGameStarted(true);
          }}
        />
      ) : isGameStarted ? (
        <GameScreen initialBalance={initialBalance} />
      ) : (
        <SplashScreen
          onStartGame={() => {
            setIsDailyBonusOpen(true);
          }}
        />
      )}
    </SafeAreaProvider>
  );
}

export default App;

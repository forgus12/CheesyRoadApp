import { useCallback, useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DailyBonusScreen } from './src/screens/DailyBonusScreen';
import { GameScreen } from './src/screens/GameScreen';
import { LoadingScreen } from './src/screens/LoadingScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { gameAudio } from './src/services/gameAudio';

const DAILY_BONUS_REWARD = 1000;

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isLoading, setIsLoading] = useState(true);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isDailyBonusOpen, setIsDailyBonusOpen] = useState(false);
  const [initialBalance, setInitialBalance] = useState(1000);

  useEffect(() => {
    gameAudio.initialize();
    return () => {
      gameAudio.teardown();
    };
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

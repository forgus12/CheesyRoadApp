import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type GameControlsProps = {
  onStart: () => void;
  onCollect: () => void;
  onReset: () => void;
};

type ControlButtonProps = {
  title: string;
  variant: 'start' | 'collect' | 'reset';
  onPress: () => void;
};

function ControlButton({ title, variant, onPress }: ControlButtonProps) {
  if (variant === 'start') {
    return (
      <Pressable style={styles.startButton} onPress={onPress} accessibilityRole="button">
        <Image
          source={require('../../assets/images/start-game-button-user.png')}
          style={styles.startButtonImage}
          resizeMode="contain"
        />
      </Pressable>
    );
  }

  return (
    <Pressable style={[styles.controlButton, styles[variant]]} onPress={onPress}>
      <Text style={styles.controlButtonText}>{title}</Text>
    </Pressable>
  );
}

export function GameControls({ onStart, onCollect, onReset }: GameControlsProps) {
  return (
    <View style={styles.gameControls}>
      <ControlButton title="COLLECT" variant="collect" onPress={onCollect} />
      <ControlButton title="START" variant="start" onPress={onStart} />
      <ControlButton title="RESET" variant="reset" onPress={onReset} />
    </View>
  );
}

const styles = StyleSheet.create({
  gameControls: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  start: {
    backgroundColor: '#1CB357',
  },
  startButton: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonImage: {
    width: '100%',
    height: '100%',
  },
  collect: {
    backgroundColor: '#ECAD1A',
  },
  reset: {
    backgroundColor: '#206FCC',
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 16,
    fontFamily: 'Belanosima-Regular',
  },
});

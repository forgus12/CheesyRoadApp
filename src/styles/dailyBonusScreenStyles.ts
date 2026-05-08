import { StyleSheet } from 'react-native';

export const dailyBonusScreenStyles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  content: {
    width: '100%',
    alignItems: 'center',
  },
  bonusButton: {
    width: '100%',
    maxWidth: 386,
  },
  bonusImage: {
    width: '100%',
    aspectRatio: 386 / 594,
  },
});

import { StyleSheet } from 'react-native';

export const loadingScreenStyles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingBottom: 42,
  },
  topContent: {
    alignItems: 'center',
    marginTop: 42,
    width: '100%',
  },
  logo: {
    width: '100%',
    maxWidth: 468,
    aspectRatio: 468 / 183,
    marginBottom: 10,
  },
  splashText: {
    width: '100%',
    maxWidth: 382,
    aspectRatio: 382 / 97,
  },
  bottomContent: {
    alignItems: 'center',
    marginBottom: 28,
  },
  loadingImage: {
    width: 150,
    height: 34,
    marginBottom: 16,
    shadowColor: '#3E2A8D',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.45,
    shadowRadius: 3,
    elevation: 4,
  },
  progressTrack: {
    width: '90%',
    maxWidth: 382,
    height: 27,
    backgroundColor: 'rgba(17, 63, 106, 0.65)',
    borderRadius: 7,
    padding: 2,
    overflow: 'hidden',
    shadowColor: '#0B4D7E',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 5,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
    shadowColor: '#6B47D8',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
});

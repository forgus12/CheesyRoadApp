import { StyleSheet } from 'react-native';

export const splashScreenStyles = StyleSheet.create({
  background: {
    flex: 1,
  },
  splashContainer: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 24,
  },
  splashTop: {
    alignItems: 'center',
    width: '100%',
  },
  splashLogo: {
    width: '100%',
    maxWidth: 300,
    height: 170,
  },
  splashCenter: {
    position: 'relative',
    alignItems: 'center',
    width: '100%',
    marginTop: -24,
    paddingBottom: 54,
  },
  mouseImage: {
    width: 497,
    height: 448,
    marginBottom: 8,
  },
  startButtonWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  startButtonImage: {
    width: '100%',
    maxWidth: 380,
    height: 108,
  },
  splashBottom: {
    alignItems: 'center',
    width: '100%',
    marginTop: 8,
  },
  disclaimerText: {
    color: '#D9E6F5',
    textAlign: 'center',
    fontFamily: 'Belanosima-Regular',
    fontSize: 20,
    lineHeight: 20,
    fontWeight: '400',
    letterSpacing: 0,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    maxWidth: 340,
  },
  linksText: {
    color: '#D9E6F5',
    textAlign: 'center',
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    marginTop: 2,
  },
  linkText: {
    color: '#F2F6FF',
    textDecorationLine: 'underline',
  },
});

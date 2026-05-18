import { StyleSheet } from 'react-native';

export const splashScreenStyles = StyleSheet.create({
  background: {
    flex: 1,
  },
  splashContainer: {
    flex: 1,
    alignItems: 'stretch',
  },
  /** Большие экраны: как до адаптива */
  splashLayoutLarge: {
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingBottom: 28,
  },
  /** Маленькие экраны */
  splashLayoutCompact: {
    paddingTop: 8,
    paddingBottom: 12,
  },
  splashTop: {
    alignItems: 'center',
    width: '100%',
    flexShrink: 0,
    paddingHorizontal: 18,
  },
  splashLogo: {
    width: '100%',
    maxWidth: 450,
    aspectRatio: 300 / 170,
  },
  splashCenter: {
    position: 'relative',
    alignItems: 'center',
    width: '100%',
  },
  splashCenterLarge: {
    flex: 1,
    minHeight: 0,
    marginTop: -24,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  splashCenterCompact: {
    flex: 1,
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    justifyContent: 'center',
    marginTop: 0,
    paddingBottom: 38,
  },
  mouseBleedWrap: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 4,
  },
  mouseClip: {
    width: '100%',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  mouseImage: {},
  startButtonWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  splashBottom: {
    alignItems: 'center',
    width: '100%',
    flexShrink: 0,
    paddingBottom: 4,
    paddingHorizontal: 18,
  },
  splashBottomLarge: {
    marginTop: 8,
  },
  splashBottomCompact: {
    marginTop: 4,
  },
  disclaimerText: {
    color: '#D9E6F5',
    textAlign: 'center',
    fontFamily: 'Belanosima-Regular',
    fontSize: 20,
    lineHeight: 26,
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

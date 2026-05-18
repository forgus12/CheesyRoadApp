import LinearGradient from 'react-native-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ModalScreenHeaderProps = {
  title: string;
  onBack: () => void;
  backAccessibilityLabel?: string;
};

export function ModalScreenHeader({
  title,
  onBack,
  backAccessibilityLabel = 'Back',
}: ModalScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const headerHeight = insets.top + 68;
  const isLongTitle = title.length > 12;
  const isVeryLongTitle = title.length > 16;

  return (
    <View style={[styles.headerWrapper, { height: headerHeight }]}>
      <LinearGradient
        pointerEvents="none"
        colors={['#0A5E8D', '#0D77AE', '#0E8FCC']}
        locations={[0, 0.42, 1]}
        style={styles.headerBackground}
      />

      <View style={[styles.headerContent, { paddingTop: insets.top }]}>
        <Pressable
          style={styles.backButton}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backAccessibilityLabel}
        >
          <Text style={styles.backButtonText}>{'‹'}</Text>
        </Pressable>
        <Text
          style={[
            styles.headerTitle,
            isLongTitle && styles.headerTitleLong,
            isVeryLongTitle && styles.headerTitleVeryLong,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.82}
        >
          {title}
        </Text>
        <View style={styles.backButtonPlaceholder} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: '#0B6FA5',
  },
  headerBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    height: '100%',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: '#9EDFFF',
    backgroundColor: '#2F86C5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#103F6E',
    shadowOpacity: 0.35,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 34,
    fontFamily: 'Belanosima-Regular',
    marginTop: -3,
    marginLeft: -2,
  },
  backButtonPlaceholder: {
    width: 42,
    height: 42,
  },
  headerTitle: {
    flex: 1,
    marginHorizontal: 10,
    color: '#ECEBFF',
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 0.6,
    textAlign: 'center',
    fontFamily: 'Belanosima-Regular',
    textShadowColor: 'rgba(19, 63, 112, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  headerTitleLong: {
    fontSize: 22,
    lineHeight: 26,
  },
  headerTitleVeryLong: {
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.4,
  },
});

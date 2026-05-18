import { useMemo } from 'react';
import {
  Modal,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CloseButton } from './CloseButton';
import { androidRasterImageProps } from '../utils/androidImageQuality';

const MODAL_BG = '#3b6b91';
const FOOTER_BG = '#2a4d69';
/** Натуральное соотношение PNG (ширина / высота). */
const ILLUSTRATION_ASPECT = 663 / 512;
const CARD_MAX_WIDTH = 400;
const CARD_PAD_H = 16 * 2;
const OUTER_PAD_H = 20 * 2;

const PLEASE_WAIT_ILLUSTRATION = require('../../assets/images/exchange-please-wait-illustration.png');

type ExchangeFeedbackModalProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
};

export function ExchangeFeedbackModal({ visible, onClose, title, message }: ExchangeFeedbackModalProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const illustrationSize = useMemo(() => {
    const cardInnerW = Math.min(CARD_MAX_WIDTH, windowWidth - OUTER_PAD_H) - CARD_PAD_H;
    const maxW = Math.max(120, Math.min(240, cardInnerW * 0.88));
    const maxH = Math.max(96, Math.min(180, windowHeight * 0.22));
    let w = maxW;
    let h = w / ILLUSTRATION_ASPECT;
    if (h > maxH) {
      h = maxH;
      w = h * ILLUSTRATION_ASPECT;
    }
    return { width: Math.round(w), height: Math.round(h) };
  }, [windowWidth, windowHeight]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay} accessibilityViewIsModal>
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'top', 'bottom']}>
          <View style={styles.centerWrap}>
            <View style={styles.card}>
              <View style={styles.header}>
                <Text style={styles.title} accessibilityRole="header">
                  {title}
                </Text>
                <CloseButton style={styles.closeButton} onPress={onClose} />
              </View>

              <View style={styles.headerDivider} />

              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                bounces={false}
              >
                <View style={styles.illustrationWrap}>
                  <Image
                    source={PLEASE_WAIT_ILLUSTRATION}
                    style={illustrationSize}
                    resizeMode="contain"
                    accessibilityIgnoresInvertColors
                    {...androidRasterImageProps}
                  />
                </View>

                <View style={styles.footerBox}>
                  <Text style={styles.footerText}>{message}</Text>
                </View>
              </ScrollView>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
    justifyContent: 'center',
  },
  safeArea: { flex: 1, justifyContent: 'center' },
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  card: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
    borderRadius: 20,
    backgroundColor: MODAL_BG,
    overflow: 'hidden',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  header: {
    paddingRight: 44,
    paddingLeft: 8,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Bold',
    fontSize: 22,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  headerDivider: {
    height: 1,
    marginTop: 12,
    marginBottom: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    marginHorizontal: -4,
  },
  scroll: { maxHeight: '100%' },
  scrollContent: {
    paddingBottom: 4,
    alignItems: 'center',
  },
  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  footerBox: {
    marginTop: 8,
    width: '100%',
    borderRadius: 14,
    backgroundColor: FOOTER_BG,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  footerText: {
    color: '#FFFFFF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 17,
    lineHeight: 22,
    textAlign: 'center',
  },
});

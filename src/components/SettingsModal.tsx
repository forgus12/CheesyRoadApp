import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Linking,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

export type GameSettings = {
  sound: number; // 0..1
  music: number; // 0..1
  vibration: boolean;
  notifications: boolean;
};

type SettingsModalProps = {
  visible: boolean;
  value: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
  privacyUrl?: string;
  termsUrl?: string;
};

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function SettingsSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  const trackWidthRef = useRef(1);
  const [trackWidth, setTrackWidth] = useState(1);
  const valueRef = useRef(value);
  const dragStartValueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const knobSize = 16;
  const knobRadius = knobSize / 2;

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          dragStartValueRef.current = valueRef.current;
        },
        onPanResponderMove: (_, gestureState) => {
          const width = trackWidthRef.current || 1;
          const next = clamp01(dragStartValueRef.current + gestureState.dx / width);
          onChangeRef.current(next);
        },
      }),
    [],
  );

  const knobLeft = value * trackWidth - knobRadius;

  return (
    <View style={styles.sliderBlock}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View
        style={styles.sliderTrackWrap}
        onLayout={e => {
          const w = Math.max(1, Math.round(e.nativeEvent.layout.width));
          trackWidthRef.current = w;
          setTrackWidth(w);
        }}
        {...panResponder.panHandlers}
      >
        <View style={styles.sliderTrackBase} />
        <View style={[styles.sliderTrackFill, { width: `${Math.round(value * 100)}%` }]} />
        <View style={[styles.sliderKnob, { left: knobLeft }]} />
      </View>
    </View>
  );
}

export function SettingsModal({
  visible,
  value,
  onChange,
  onClose,
  privacyUrl = 'https://example.com/privacy',
  termsUrl = 'https://example.com/terms',
}: SettingsModalProps) {
  const openUrl = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      // Ignore failed link open attempts.
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modalCard} onPress={event => event.stopPropagation()}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>SETTINGS</Text>
            <Pressable style={styles.closeButton} onPress={onClose} hitSlop={10}>
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.sectionCard}>
            <SettingsSlider
              label="Sound"
              value={value.sound}
              onChange={next => onChange({ ...value, sound: next })}
            />
            <View style={styles.sliderDivider} />
            <SettingsSlider
              label="Music"
              value={value.music}
              onChange={next => onChange({ ...value, music: next })}
            />
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.toggleRow}>
              <Text style={styles.rowLabel}>Vibration</Text>
              <Switch
                value={value.vibration}
                onValueChange={next => onChange({ ...value, vibration: next })}
                trackColor={{ false: '#2A5E73', true: '#F0B51A' }}
                thumbColor={value.vibration ? '#FFE28A' : '#D4E8F3'}
              />
            </View>
            <View style={styles.toggleDivider} />
            <View style={styles.toggleRow}>
              <Text style={styles.rowLabel}>Notifications</Text>
              <Switch
                value={value.notifications}
                onValueChange={next => onChange({ ...value, notifications: next })}
                trackColor={{ false: '#2A5E73', true: '#F0B51A' }}
                thumbColor={value.notifications ? '#FFE28A' : '#D4E8F3'}
              />
            </View>
          </View>

          <View style={styles.linksRow}>
            <Pressable hitSlop={8} onPress={() => openUrl(privacyUrl)}>
              <Text style={styles.linkText}>Privacy Policy</Text>
            </Pressable>
            <Pressable hitSlop={8} onPress={() => openUrl(termsUrl)}>
              <Text style={styles.linkText}>Terms Of Use</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalCard: {
    width: '88%',
    maxWidth: 420,
    borderRadius: 18,
    backgroundColor: '#0E5D87',
    borderWidth: 2,
    borderColor: 'rgba(120, 204, 255, 0.85)',
    padding: 14,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(5, 111, 170, 0.85)',
    borderWidth: 2,
    borderColor: 'rgba(120, 204, 255, 0.75)',
    marginBottom: 12,
  },
  headerTitle: {
    color: '#EAF7FF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 28,
    lineHeight: 30,
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 45, 83, 0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  closeButton: {
    position: 'absolute',
    right: 10,
    top: 8,
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#E45B4B',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 18,
    fontFamily: 'Belanosima-Regular',
    marginTop: -1,
  },
  sectionCard: {
    borderRadius: 16,
    backgroundColor: 'rgba(3, 78, 112, 0.75)',
    borderWidth: 2,
    borderColor: 'rgba(120, 204, 255, 0.55)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  sliderBlock: {
    width: '100%',
  },
  rowLabel: {
    color: '#E8F6FF',
    fontFamily: 'Belanosima-Regular',
    fontSize: 18,
    lineHeight: 20,
    marginBottom: 8,
  },
  sliderTrackWrap: {
    width: '100%',
    height: 18,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrackBase: {
    height: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(5, 43, 62, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(155, 225, 255, 0.25)',
  },
  sliderTrackFill: {
    position: 'absolute',
    left: 0,
    height: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(120, 204, 255, 0.45)',
  },
  sliderKnob: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F0B51A',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.65)',
  },
  sliderDivider: {
    height: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleDivider: {
    height: 1,
    backgroundColor: 'rgba(155, 225, 255, 0.18)',
    marginVertical: 12,
  },
  linksRow: {
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  linkText: {
    color: 'rgba(224, 241, 255, 0.85)',
    fontFamily: 'Belanosima-Regular',
    fontSize: 14,
    lineHeight: 16,
  },
});


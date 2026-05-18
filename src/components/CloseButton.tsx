import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { gameAudio } from '../services/gameAudio';

type CloseButtonProps = {
  onPress: () => void;
  /** Дополнительный стиль (обычно — позиционирование внутри родителя). */
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  /** Воспроизводить UI-клик при нажатии (по умолчанию — да). */
  playSound?: boolean;
  hitSlop?: PressableProps['hitSlop'];
};

/**
 * Единый «крестик» закрытия для модалок и оверлеев.
 * Внешний вид совпадает с кнопкой в модальном окне «PLEASE WAIT»
 * (см. `ExchangeFeedbackModal`) и должен использоваться во всех местах,
 * где нужно закрыть модальное окно/экран крестиком.
 */
export function CloseButton({
  onPress,
  style,
  accessibilityLabel = 'Close',
  playSound = true,
  hitSlop = 8,
}: CloseButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}
      onPress={() => {
        if (playSound) {
          gameAudio.playUiClick();
        }
        onPress();
      }}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={styles.icon}>×</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#E74C3C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  icon: {
    color: '#FFFFFF',
    fontSize: 26,
    lineHeight: 28,
    marginTop: -2,
    fontWeight: '600',
  },
});

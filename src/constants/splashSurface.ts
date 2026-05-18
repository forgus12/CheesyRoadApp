/**
 * Сплошная подложка под splash PNG — близка к доминанте ассетов, чтобы при открытии
 * Modal / первом кадре ImageBackground не было вспышки до отрисовки текстуры.
 */
export const SPLASH_UNDERLAY_LIGHT = '#4A9EDE';
export const SPLASH_UNDERLAY_DARK = '#0B2844';

export function splashUnderlayForTheme(isDarkMode: boolean): string {
  return isDarkMode ? SPLASH_UNDERLAY_DARK : SPLASH_UNDERLAY_LIGHT;
}

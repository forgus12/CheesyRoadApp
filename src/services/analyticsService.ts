import { APPMETRICA_API_KEY, START_IO_APP_ID } from '../config/analytics';

let initialized = false;

/**
 * Инициализация аналитики и рекламы по ТЗ.
 * После подключения нативных SDK (AppMetrica, Start.io) вызовите их activate/init здесь,
 * используя ключи из config/analytics.ts.
 */
export function initializeAnalytics(): void {
  if (initialized) {
    return;
  }
  initialized = true;

  if (__DEV__) {
    // eslint-disable-next-line no-console
    console.log('[Analytics] AppMetrica key configured:', APPMETRICA_API_KEY.slice(0, 8) + '…');
    // eslint-disable-next-line no-console
    console.log('[Analytics] Start.io App ID:', START_IO_APP_ID);
  }
}

export function reportEvent(eventName: string, params?: Record<string, string | number>): void {
  if (__DEV__) {
    // eslint-disable-next-line no-console
    console.log('[Analytics]', eventName, params ?? {});
  }
}

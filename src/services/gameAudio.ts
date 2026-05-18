import { AppState, type AppStateStatus } from 'react-native';

type SoundInstance = {
  setNumberOfLoops: (loops: number) => void;
  setVolume: (volume: number) => void;
  isPlaying: () => boolean;
  play: () => void;
  pause: () => void;
  stop: (callback?: () => void) => void;
  release: () => void;
};

type SoundConstructor = {
  new (filename: string, basePath: string, onLoad?: (error: unknown) => void): SoundInstance;
  setCategory: (category: string) => void;
  MAIN_BUNDLE: string;
};

type MusicMode = 'menu' | 'game';
type SoundEffectId = 'uiClick' | 'step' | 'win' | 'lose' | 'wheelSpin';

const MUSIC_TRACK_FILES: Record<MusicMode, string> = {
  menu: 'menu_music.mp3',
  game: 'game_music.mp3',
};

const EFFECT_FILES: Record<SoundEffectId, string> = {
  uiClick: 'ui_click.wav',
  step: 'step_jump.wav',
  win: 'win_collect.mp3',
  lose: 'lose_trap.mp3',
  wheelSpin: 'wheel_spin.wav',
};

class GameAudioService {
  private musicSounds = new Map<MusicMode, SoundInstance>();
  private effectSounds = new Map<SoundEffectId, SoundInstance>();
  private loadingMusicModes = new Set<MusicMode>();
  private loadingEffects = new Set<SoundEffectId>();
  private activeLoopEffects = new Set<SoundEffectId>();
  private pendingLoopStartTimers = new Map<SoundEffectId, ReturnType<typeof setTimeout>>();
  private appStateSubscription: { remove: () => void } | null = null;
  private desiredMusicMode: MusicMode = 'menu';
  private isMusicEnabled = true;
  private musicVolume = 0.55;
  private effectsVolume = 0.7;
  private isSoundUnavailable = false;
  private hasShownLinkingWarning = false;

  initialize() {
    if (!this.appStateSubscription) {
      this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
    }
    this.loadMusic(this.desiredMusicMode);
  }

  setMusicMode(mode: MusicMode) {
    this.desiredMusicMode = mode;
    this.loadMusic(mode);
    this.syncMusicPlayback();
  }

  setMusicVolume(nextVolume: number) {
    this.musicVolume = this.clamp01(nextVolume);
    this.musicSounds.forEach(sound => sound.setVolume(this.musicVolume));
    this.isMusicEnabled = this.musicVolume > 0.01;
    this.syncMusicPlayback();
  }

  setEffectsVolume(nextVolume: number) {
    this.effectsVolume = this.clamp01(nextVolume);
    this.effectSounds.forEach(sound => sound.setVolume(this.effectsVolume));
  }

  playUiClick() {
    this.playEffect('uiClick');
  }

  playStep() {
    this.playEffect('step');
  }

  playWin() {
    this.playEffect('win');
  }

  playLose() {
    this.playEffect('lose');
  }

  startWheelSpin() {
    this.playLoopEffect('wheelSpin');
  }

  stopWheelSpin() {
    this.stopLoopEffect('wheelSpin');
  }

  teardown() {
    this.musicSounds.forEach(sound => sound.release());
    this.musicSounds.clear();
    this.effectSounds.forEach(sound => sound.release());
    this.effectSounds.clear();
    this.activeLoopEffects.clear();
    this.pendingLoopStartTimers.forEach(timer => clearTimeout(timer));
    this.pendingLoopStartTimers.clear();
    this.loadingMusicModes.clear();
    this.loadingEffects.clear();

    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
  }

  private loadMusic(mode: MusicMode) {
    const Sound = this.getSoundModule();
    if (!Sound) {
      return;
    }

    if (this.musicSounds.has(mode) || this.loadingMusicModes.has(mode)) {
      return;
    }

    this.loadingMusicModes.add(mode);
    const sound = new Sound(MUSIC_TRACK_FILES[mode], Sound.MAIN_BUNDLE, error => {
      this.loadingMusicModes.delete(mode);
      if (error) {
        sound.release();
        return;
      }

      sound.setNumberOfLoops(-1);
      sound.setVolume(this.musicVolume);
      this.musicSounds.set(mode, sound);
      this.syncMusicPlayback();
    });
  }

  private loadEffect(effectId: SoundEffectId) {
    const Sound = this.getSoundModule();
    if (!Sound) {
      return;
    }

    if (this.effectSounds.has(effectId) || this.loadingEffects.has(effectId)) {
      return;
    }

    this.loadingEffects.add(effectId);
    const sound = new Sound(EFFECT_FILES[effectId], Sound.MAIN_BUNDLE, error => {
      this.loadingEffects.delete(effectId);
      if (error) {
        sound.release();
        return;
      }

      sound.setVolume(this.effectsVolume);
      this.effectSounds.set(effectId, sound);
    });
  }

  private playEffect(effectId: SoundEffectId) {
    if (this.effectsVolume <= 0.01) {
      return;
    }

    const existing = this.effectSounds.get(effectId);
    if (existing) {
      existing.stop(() => {
        existing.play();
      });
      return;
    }

    this.loadEffect(effectId);
    const warmupDelayMs = 150;
    setTimeout(() => {
      const loaded = this.effectSounds.get(effectId);
      if (!loaded) {
        return;
      }
      loaded.stop(() => {
        loaded.play();
      });
    }, warmupDelayMs);
  }

  private playLoopEffect(effectId: SoundEffectId) {
    if (this.effectsVolume <= 0.01) {
      return;
    }
    this.activeLoopEffects.add(effectId);
    const pendingTimer = this.pendingLoopStartTimers.get(effectId);
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      this.pendingLoopStartTimers.delete(effectId);
    }

    const existing = this.effectSounds.get(effectId);
    if (existing) {
      existing.setNumberOfLoops(-1);
      if (!existing.isPlaying()) {
        existing.play();
      }
      return;
    }

    this.loadEffect(effectId);
    const warmupDelayMs = 150;
    const timer = setTimeout(() => {
      this.pendingLoopStartTimers.delete(effectId);
      if (!this.activeLoopEffects.has(effectId)) {
        return;
      }
      const loaded = this.effectSounds.get(effectId);
      if (!loaded) {
        return;
      }
      loaded.setNumberOfLoops(-1);
      loaded.stop(() => {
        if (!this.activeLoopEffects.has(effectId)) {
          return;
        }
        loaded.play();
      });
    }, warmupDelayMs);
    this.pendingLoopStartTimers.set(effectId, timer);
  }

  private stopLoopEffect(effectId: SoundEffectId) {
    this.activeLoopEffects.delete(effectId);
    const pendingTimer = this.pendingLoopStartTimers.get(effectId);
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      this.pendingLoopStartTimers.delete(effectId);
    }

    const existing = this.effectSounds.get(effectId);
    if (!existing) {
      return;
    }
    if (existing.isPlaying()) {
      existing.pause();
    }
    existing.stop();
  }

  private syncMusicPlayback() {
    this.musicSounds.forEach((sound, mode) => {
      const shouldPlay = this.isMusicEnabled && mode === this.desiredMusicMode;
      if (shouldPlay) {
        if (!sound.isPlaying()) {
          sound.play();
        }
      } else if (sound.isPlaying()) {
        sound.pause();
      }
    });
  }

  private handleAppStateChange = (state: AppStateStatus) => {
    if (state === 'active') {
      this.syncMusicPlayback();
      return;
    }

    this.musicSounds.forEach(sound => {
      if (sound.isPlaying()) {
        sound.pause();
      }
    });
  };

  private clamp01(value: number) {
    return Math.max(0, Math.min(1, value));
  }

  private getSoundModule(): SoundConstructor | null {
    if (this.isSoundUnavailable) {
      return null;
    }

    try {
      const module = require('react-native-sound') as { default?: SoundConstructor } | SoundConstructor;
      const Sound = (module as { default?: SoundConstructor }).default ?? (module as SoundConstructor);
      Sound.setCategory('Playback');
      return Sound;
    } catch {
      this.isSoundUnavailable = true;
      if (!this.hasShownLinkingWarning) {
        this.hasShownLinkingWarning = true;
        console.warn(
          '[gameAudio] react-native-sound не связан с iOS/Android нативной частью. ' +
            'Выполни pod install (iOS) и пересобери приложение.',
        );
      }
      return null;
    }
  }
}

export const gameAudio = new GameAudioService();

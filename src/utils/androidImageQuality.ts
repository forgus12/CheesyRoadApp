import { Image, PixelRatio, Platform } from 'react-native';

export const androidRasterImageProps =
  Platform.OS === 'android'
    ? ({
        fadeDuration: 0,
        resizeMethod: 'resize',
      } as const)
    : ({} as const);

export function warnIfAndroidAssetScaleIsLow(assetModules: number[], scope: string) {
  if (!__DEV__ || Platform.OS !== 'android') {
    return;
  }

  const deviceScale = PixelRatio.get();
  const warnedByAsset = new Set<string>();

  assetModules.forEach(assetModule => {
    const source = Image.resolveAssetSource(assetModule);
    if (!source) {
      return;
    }

    const scale = source.scale ?? 1;
    const assetKey = source.uri ?? String(assetModule);
    if (warnedByAsset.has(assetKey)) {
      return;
    }

    if (scale < deviceScale) {
      warnedByAsset.add(assetKey);
      // Runtime-warning: on dense Android displays @3x can still be upscaled and look blurry.
      console.warn(
        `[image-quality][${scope}] Android device scale ${deviceScale.toFixed(
          2,
        )} is higher than resolved asset scale ${scale.toFixed(2)}: ${assetKey}`,
      );
    }
  });
}

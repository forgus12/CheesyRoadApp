import React from 'react';
import {
  Dimensions,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
} from 'react-native';

const BASE_SCREEN_WIDTH = 390;
const MIN_SCALE = 0.86;
const MAX_SCALE = 1.18;

let isTypographyAdaptationEnabled = false;

const clamp = (value: number, min: number, max: number) => {
  return Math.min(max, Math.max(min, value));
};

const getScreenScale = () => {
  const { width } = Dimensions.get('window');
  return clamp(width / BASE_SCREEN_WIDTH, MIN_SCALE, MAX_SCALE);
};

const scaleNumericTypographyValue = (value: number, scale: number) => {
  return Math.round(value * scale * 100) / 100;
};

const createScaledTypographyStyle = (
  style: StyleProp<TextStyle>,
  scale: number,
): TextStyle | undefined => {
  const flattenedStyle = StyleSheet.flatten(style);
  if (!flattenedStyle) {
    return undefined;
  }

  const scaledStyle: TextStyle = { ...flattenedStyle };

  if (typeof flattenedStyle.fontSize === 'number') {
    scaledStyle.fontSize = scaleNumericTypographyValue(flattenedStyle.fontSize, scale);
  }

  if (typeof flattenedStyle.lineHeight === 'number') {
    scaledStyle.lineHeight = scaleNumericTypographyValue(flattenedStyle.lineHeight, scale);
  }

  if (typeof flattenedStyle.letterSpacing === 'number') {
    scaledStyle.letterSpacing = scaleNumericTypographyValue(
      flattenedStyle.letterSpacing,
      scale,
    );
  }

  return scaledStyle;
};

const patchTypographyComponentRender = (component: typeof Text | typeof TextInput) => {
  const originalRender = component.render;

  component.render = function renderWithResponsiveTypography(...args) {
    const renderedElement = originalRender.call(this, ...args);
    if (!React.isValidElement(renderedElement)) {
      return renderedElement;
    }

    const scaledStyle = createScaledTypographyStyle(
      renderedElement.props.style,
      getScreenScale(),
    );
    if (!scaledStyle) {
      return renderedElement;
    }

    return React.cloneElement(renderedElement, {
      style: scaledStyle,
    });
  };
};

export const enableResponsiveTypography = () => {
  if (isTypographyAdaptationEnabled) {
    return;
  }

  patchTypographyComponentRender(Text);
  patchTypographyComponentRender(TextInput);

  isTypographyAdaptationEnabled = true;
};

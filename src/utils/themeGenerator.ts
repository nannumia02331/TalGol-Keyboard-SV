import {
  BuiltInSoundProfile,
  KeyboardTheme,
  KeyboardTopShape,
  KeyShapeType,
  LayoutBackgroundConfig,
  PressAnimationType,
  PressEffectType,
  SuggestionIconStyle,
  TalGolState,
  ToolbarOutlineStyle,
} from '../types/keyboard';
import { applyThemeToScope, saveAsThemeWithScope } from './themeLayoutTargeting';

export type GeneratorShapeMode = 'rounded' | 'square' | 'arch';

export interface GeneratorAnimationOption {
  id: string;
  label: string;
  pressAnimation: PressAnimationType;
  pressEffect: PressEffectType;
  cssAnimClass: string;
}

export interface GeneratorBackgroundPreset {
  id: string;
  label: string;
  config: LayoutBackgroundConfig;
}

export interface ThemeGeneratorDraft {
  theme: KeyboardTheme;
  shapeMode: GeneratorShapeMode;
  heightPercent: number; // 75 - 140 (100 = 48px)
  horizontalGapPx: number; // 0 - 16
  verticalGapPx: number; // 0 - 16
  fontSizePx: number; // 12 - 24
  animationId: string;
  pressAnimation: PressAnimationType;
  pressEffect: PressEffectType;
  topShape: KeyboardTopShape;
  toolbarOutlineEnabled: boolean;
  toolbarOutlineStyle: ToolbarOutlineStyle;
  soundProfile: BuiltInSoundProfile;
}

export const GENERATOR_KEY_COLORS: Array<{ hex: string; label: string }> = [
  { hex: '#1D63FF', label: 'Royal Blue' },
  { hex: '#7C3AED', label: 'Cosmic Violet' },
  { hex: '#EC4899', label: 'Neon Pink' },
  { hex: '#F59E0B', label: 'Amber Gold' },
  { hex: '#22C55E', label: 'Emerald Green' },
  { hex: '#06B6D4', label: 'Electric Cyan' },
];

export const GENERATOR_TEXT_COLORS: Array<{ hex: string; label: string }> = [
  { hex: '#FFFFFF', label: 'Crisp White' },
  { hex: '#0F172A', label: 'Deep Obsidian' },
  { hex: '#FACC15', label: 'Sunny Yellow' },
  { hex: '#22D3EE', label: 'Aqua Cyan' },
  { hex: '#F472B6', label: 'Blossom Pink' },
  { hex: '#A3E635', label: 'Neon Lime' },
];

export const GENERATOR_BG_PRESETS: GeneratorBackgroundPreset[] = [
  {
    id: 'cosmic_aurora',
    label: 'Cosmic Aurora',
    config: {
      type: 'gradient',
      solidColor: '#0F172A',
      gradientFrom: '#06B6D4',
      gradientTo: '#7C3AED',
      gradientAngle: 120,
      overlayOpacity: 0.25,
    },
  },
  {
    id: 'deep_indigo',
    label: 'Deep Indigo',
    config: {
      type: 'gradient',
      solidColor: '#0B1120',
      gradientFrom: '#1E1B4B',
      gradientTo: '#312E81',
      gradientAngle: 145,
      overlayOpacity: 0.2,
    },
  },
  {
    id: 'cyber_sunset',
    label: 'Cyber Sunset',
    config: {
      type: 'gradient',
      solidColor: '#1E1B4B',
      gradientFrom: '#EC4899',
      gradientTo: '#4F46E5',
      gradientAngle: 135,
      overlayOpacity: 0.25,
    },
  },
  {
    id: 'emerald_lagoon',
    label: 'Emerald Lagoon',
    config: {
      type: 'gradient',
      solidColor: '#064E3B',
      gradientFrom: '#0EA5E9',
      gradientTo: '#10B981',
      gradientAngle: 135,
      overlayOpacity: 0.22,
    },
  },
  {
    id: 'obsidian_glass',
    label: 'Obsidian Glass',
    config: {
      type: 'solid',
      solidColor: '#0F172A',
      gradientFrom: '#0F172A',
      gradientTo: '#1E293B',
      gradientAngle: 160,
      overlayOpacity: 0.2,
    },
  },
  {
    id: 'nebula_flow',
    label: 'Nebula Glow',
    config: {
      type: 'animation',
      solidColor: '#1E1B4B',
      gradientFrom: '#0EA5E9',
      gradientTo: '#A855F7',
      gradientAngle: 125,
      animationStyle: 'aurora',
      overlayOpacity: 0.2,
    },
  },
];

export const GENERATOR_ANIMATION_OPTIONS: GeneratorAnimationOption[] = [
  {
    id: 'bounce',
    label: 'Bounce',
    pressAnimation: 'bounce',
    pressEffect: 'glass_press',
    cssAnimClass: 'animate-talgol-bounce',
  },
  {
    id: 'spring_pop',
    label: 'Spring Pop',
    pressAnimation: 'spring_pop',
    pressEffect: 'magic_sparkle',
    cssAnimClass: 'animate-talgol-spring',
  },
  {
    id: 'jelly',
    label: 'Jelly',
    pressAnimation: 'jelly',
    pressEffect: 'jelly_bounce',
    cssAnimClass: 'animate-talgol-jelly',
  },
  {
    id: 'neon_glow',
    label: 'Neon Glow',
    pressAnimation: 'pulse_zoom',
    pressEffect: 'neon_glow',
    cssAnimClass: 'animate-talgol-spring',
  },
  {
    id: 'rainbow_ripple',
    label: 'Rainbow Ripple',
    pressAnimation: 'ripple_press',
    pressEffect: 'rainbow_ripple',
    cssAnimClass: 'animate-talgol-ripple_press',
  },
  {
    id: 'elastic_snap',
    label: 'Elastic Snap',
    pressAnimation: 'elastic_snap',
    pressEffect: 'rubber_pop',
    cssAnimClass: 'animate-talgol-elastic_snap',
  },
  {
    id: 'flip_x',
    label: '3D Flip',
    pressAnimation: 'flip_x',
    pressEffect: 'flip_3d_fx',
    cssAnimClass: 'animate-talgol-flip-x',
  },
  {
    id: 'none',
    label: 'None',
    pressAnimation: 'none',
    pressEffect: 'none',
    cssAnimClass: '',
  },
];

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export function normalizeHex(hex: string | undefined, fallback = '#1D63FF'): string {
  if (!hex) return fallback;
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toUpperCase();
  }
  return fallback;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = normalizeHex(hex).slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function toHexRgb(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((n) => clampByte(n).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

export function mixHexColors(hexA: string, hexB: string, weightB: number): string {
  const w = Math.max(0, Math.min(1, weightB));
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  return toHexRgb(
    r1 * (1 - w) + r2 * w,
    g1 * (1 - w) + g2 * w,
    b1 * (1 - w) + b2 * w
  );
}

export function heightPercentToRowHeightPx(percent: number): number {
  const clamped = Math.max(75, Math.min(140, Math.round(percent)));
  return Math.max(36, Math.min(68, Math.round((clamped / 100) * 48)));
}

export function rowHeightPxToPercent(rowHeightPx: number): number {
  const pct = Math.round((rowHeightPx / 48) * 100);
  return Math.max(75, Math.min(140, pct));
}

export function applyShapePresetToTheme(
  theme: KeyboardTheme,
  shapeMode: GeneratorShapeMode
): KeyboardTheme {
  let keyShape: KeyShapeType = 'standard';
  let cornerRadius = 9;

  if (shapeMode === 'square') {
    keyShape = 'rectangle';
    cornerRadius = 3;
  } else if (shapeMode === 'arch') {
    keyShape = 'wave_arch';
    cornerRadius = 12;
  }

  return {
    ...theme,
    keyShape,
    keyStyle: {
      ...theme.keyStyle,
      cornerRadius,
    },
  };
}

export function applyKeyColorToTheme(theme: KeyboardTheme, rawHex: string): KeyboardTheme {
  const keyColor = normalizeHex(rawHex, '#1D63FF');
  const gradTop = mixHexColors(keyColor, '#FFFFFF', 0.16);
  const gradBottom = mixHexColors(keyColor, '#0B1120', 0.32);
  const specialBg = mixHexColors(keyColor, '#4338CA', 0.42);
  const depthColor = mixHexColors(keyColor, '#020617', 0.55);
  const borderColor = mixHexColors(keyColor, '#93C5FD', 0.45);

  return {
    ...theme,
    specialKeyBgColor: specialBg,
    keyStyle: {
      ...theme.keyStyle,
      backgroundColor: keyColor,
      useGradient: true,
      gradientFrom: gradTop,
      gradientTo: gradBottom,
      gradientAngle: 165,
      keyDepthColor: depthColor,
      borderColor,
      shadowColor: `${keyColor}66`,
    },
  };
}

export function applyTextColorToTheme(theme: KeyboardTheme, rawHex: string): KeyboardTheme {
  const textColor = normalizeHex(rawHex, '#FFFFFF');
  return {
    ...theme,
    specialKeyTextColor: textColor,
    keyStyle: {
      ...theme.keyStyle,
      textColor,
    },
  };
}

export function applyFontSizeToTheme(theme: KeyboardTheme, fontSizePx: number): KeyboardTheme {
  const clamped = Math.max(12, Math.min(24, Math.round(fontSizePx)));
  return {
    ...theme,
    keyStyle: {
      ...theme.keyStyle,
      fontSize: clamped,
    },
  };
}

export function applyIconStyleToTheme(
  theme: KeyboardTheme,
  iconStyle: SuggestionIconStyle
): KeyboardTheme {
  return {
    ...theme,
    recommendedIconStyle: iconStyle,
    suggestionBar: {
      ...theme.suggestionBar,
      iconStyle,
    },
  };
}

export function createDefaultGeneratorDraft(): ThemeGeneratorDraft {
  const baseKeyColor = '#1D63FF';
  const baseTheme: KeyboardTheme = {
    id: 'theme-generator-draft',
    name: 'Cosmic Studio Theme',
    source: 'custom',
    category: 'Custom',
    isFavorite: false,
    keyShape: 'standard',
    recommendedTopShape: 'rounded',
    recommendedIconStyle: 'duotone',
    defaultBackground: { ...GENERATOR_BG_PRESETS[0].config },
    perLayoutBackgrounds: {},
    keyStyle: {
      backgroundColor: baseKeyColor,
      textColor: '#FFFFFF',
      cornerRadius: 9,
      fontSize: 16,
      shadowColor: 'rgba(29, 99, 255, 0.45)',
      shadowRadius: 8,
      textShadowColor: 'rgba(15, 23, 42, 0.45)',
      textShadowRadius: 2,
      glossy: true,
      customCss: '',
      useGradient: true,
      gradientFrom: mixHexColors(baseKeyColor, '#FFFFFF', 0.18),
      gradientTo: mixHexColors(baseKeyColor, '#1E1B4B', 0.35),
      gradientAngle: 165,
      borderWidth: 1,
      borderColor: 'rgba(147, 197, 253, 0.6)',
      backdropBlurPx: 4,
      keyDepth3dPx: 2,
      keyDepthColor: '#0F1E5A',
      opacity: 1,
      fontWeight: 700,
    },
    perKeyStyles: {},
    specialKeyBgColor: '#5B21B6',
    specialKeyTextColor: '#FFFFFF',
    accentColor: '#16A34A',
    suggestionBar: {
      backgroundColor: 'rgba(30, 27, 75, 0.92)',
      textColor: '#FFFFFF',
      animation: 'shimmer',
      iconStyle: 'duotone',
      mediaType: 'none',
    },
    applicableLayouts: [],
  };

  return {
    theme: baseTheme,
    shapeMode: 'rounded',
    heightPercent: 100,
    horizontalGapPx: 8,
    verticalGapPx: 8,
    fontSizePx: 16,
    animationId: 'bounce',
    pressAnimation: 'bounce',
    pressEffect: 'glass_press',
    topShape: 'rounded',
    toolbarOutlineEnabled: true,
    toolbarOutlineStyle: 'aurora_silk',
    soundProfile: 'mechanical',
  };
}

export function commitGeneratorDraftApply(
  prev: TalGolState,
  draft: ThemeGeneratorDraft,
  scope: 'all' | 'single',
  selectedLayoutIds: string[],
  customThemeId?: string
): { nextState: TalGolState; appliedTheme: KeyboardTheme } {
  const existingCustomMatch = prev.themes.find(
    (t) => t.id === draft.theme.id && t.id !== 'theme-generator-draft'
  );
  const finalId =
    existingCustomMatch?.id ||
    customThemeId ||
    `theme-generated-${Date.now()}`;

  const preparedTheme: KeyboardTheme = {
    ...draft.theme,
    id: finalId,
    source: 'custom',
    recommendedTopShape: draft.topShape,
    keyStyle: {
      ...draft.theme.keyStyle,
      fontSize: draft.fontSizePx,
    },
  };

  const scopedState = applyThemeToScope(prev, preparedTheme, scope, selectedLayoutIds);

  const nextState: TalGolState = {
    ...scopedState,
    size: {
      ...scopedState.size,
      rowHeightPx: heightPercentToRowHeightPx(draft.heightPercent),
      horizontalGapPx: draft.horizontalGapPx,
      verticalGapPx: draft.verticalGapPx,
      fontSizePx: draft.fontSizePx,
    },
    effect: {
      ...scopedState.effect,
      pressEffectEnabled: draft.pressEffect !== 'none',
      pressEffect: draft.pressEffect,
      letterPressEffect: draft.pressEffect,
      pressAnimation: draft.pressAnimation,
      keyboardTopShape: draft.topShape,
      toolbarOutline: scopedState.effect.toolbarOutline
        ? {
            ...scopedState.effect.toolbarOutline,
            enabled: draft.toolbarOutlineEnabled,
            style: draft.toolbarOutlineStyle,
          }
        : undefined,
    },
    sound: {
      ...scopedState.sound,
      defaultProfile: draft.soundProfile,
    },
  };

  return { nextState, appliedTheme: preparedTheme };
}

export function commitGeneratorDraftSaveAs(
  prev: TalGolState,
  draft: ThemeGeneratorDraft,
  newName: string,
  scope: 'all' | 'single',
  selectedLayoutIds: string[],
  customId?: string
): { nextState: TalGolState; createdTheme: KeyboardTheme } {
  const baseTheme: KeyboardTheme = {
    ...draft.theme,
    recommendedTopShape: draft.topShape,
    keyStyle: {
      ...draft.theme.keyStyle,
      fontSize: draft.fontSizePx,
    },
  };
  return saveAsThemeWithScope(prev, baseTheme, newName, scope, selectedLayoutIds, customId);
}

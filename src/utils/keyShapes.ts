import React from 'react';
import {
  KeyboardKey,
  KeyShapeType,
  KeyVisualStyle,
  PopupEffectType,
  PopupShapeStyle,
} from '../types/keyboard';

export interface KeyShapeMeta {
  id: KeyShapeType;
  label: string;
  desc: string;
  recommendedRadius: number;
}

export const KEY_SHAPE_OPTIONS: KeyShapeMeta[] = [
  { id: 'standard', label: 'সাধারণ', desc: 'মসৃণ ক্লাসিক রাউন্ডেড', recommendedRadius: 8 },
  { id: 'folder_tab', label: 'ফোল্ডার ট্যাব', desc: 'বাম-উঁচু ট্যাব ও কাটা কোণা (স্ক্রিনশট স্টাইল)', recommendedRadius: 4 },
  { id: 'pill_round', label: 'পিল / রাউন্ড', desc: 'ক্যাপসুল ও গোল ফাংশনাল কী', recommendedRadius: 22 },
  { id: 'rectangle', label: 'আয়তক্ষেত্র', desc: 'তীক্ষ্ণ কোণা, ফুল-গ্রিড লুক', recommendedRadius: 2 },
  { id: 'keycap_3d', label: '3D কীক্যাপ', desc: 'গভীর থ্রিডি হার্ডওয়্যার কীক্যাপ', recommendedRadius: 8 },
  { id: 'soft_3d', label: 'সফট ৩ডি', desc: 'পেলব কুশন থ্রিডি ও সফট হাইলাইট', recommendedRadius: 10 },
  { id: 'typewriter', label: 'টাইপরাইটার', desc: 'গোল রেট্রো রিং কী ও পিল স্পেস', recommendedRadius: 24 },
  { id: 'pixel_3d', label: 'পিক্সেল 3D', desc: 'ক্রিস্প ৮-বিট বেভেল পিক্সেল শ্যাডো', recommendedRadius: 0 },
  { id: 'cyber_tab', label: 'সাইবার ট্যাব', desc: 'কাটা-কোণা ফিউচারিস্টিক কী', recommendedRadius: 4 },
  { id: 'squircle_pro', label: 'স্কুইরকল প্রো', desc: 'প্রিমিয়াম স্মুথ আর্চ কর্নার', recommendedRadius: 14 },
  { id: 'chamfer_gem', label: 'ডায়মন্ড বেভেল', desc: 'চার কোণা কাটা রত্ন আকৃতি', recommendedRadius: 2 },
  { id: 'floating_glass', label: 'গ্লাস ফ্লোটিং', desc: 'ভাসমান স্বচ্ছ কাঁচের রিম', recommendedRadius: 13 },
  { id: 'neon_frame', label: 'নিওন ফ্রেম', desc: 'উজ্জ্বল হোলো আউটলাইন ফ্রেম', recommendedRadius: 10 },
  { id: 'leaf_petal', label: 'লিফ পেটাল', desc: 'পাতার মতো দুই কোণা বাঁকানো স্টাইল', recommendedRadius: 16 },
  { id: 'hex_bevel', label: 'হেক্সা স্লাইস', desc: 'ষড়ভুজ অ্যাঙ্গেলড জ্যামিতিক শেপ', recommendedRadius: 4 },
  { id: 'macaron_cushion', label: 'ম্যাকারন কুশন', desc: 'গ্লসি ডুয়াল-রিম নরম পিলো কী', recommendedRadius: 18 },
  { id: 'crystal_notch', label: 'ক্রিস্টাল নচ', desc: 'চারপাশে খোদাই করা প্রিজম বর্ডার', recommendedRadius: 4 },
  { id: 'wave_arch', label: 'ওয়েভ আর্চ', desc: 'উপরে গম্বুজ আর্চ ও নিচে সমতল বেস', recommendedRadius: 14 },
];

export interface ResolvedKeyShapeStyles {
  borderRadius: string;
  clipPath?: string;
  polygonOutlinePoints?: string;
  polygonOutlineStroke?: string;
  borderOverride?: string;
  boxShadowExtra?: string;
  backgroundOverlay?: string;
  extraDepthPx?: number;
}

export function getKeyShapeStylePatch(
  shape: KeyShapeType | undefined,
  keyStyle: KeyVisualStyle,
  accentColor: string,
  key?: KeyboardKey,
  isPressed = false
): ResolvedKeyShapeStyles {
  const s = shape ?? 'standard';
  const r = keyStyle.cornerRadius ?? 8;
  const isSpecial = Boolean(key?.role && key.role !== 'char');
  const isSpace = key?.role === 'space';
  const customBorderCol = keyStyle.borderColor || 'rgba(148,163,184,0.58)';

  switch (s) {
    case 'folder_tab': {
      // Exact folder-tab chamfer silhouette from reference screenshot:
      // Raised left tab along top edge stepping down onto right shoulder, plus 4-corner chamfers
      const poly = isSpace
        ? 'polygon(3% 0%, 44% 0%, 49% 14%, 97% 14%, 100% 24%, 100% 84%, 96% 100%, 4% 100%, 0% 84%, 0% 14%)'
        : 'polygon(10% 0%, 45% 0%, 56% 14%, 90% 14%, 100% 24%, 100% 86%, 89% 100%, 11% 100%, 0% 86%, 0% 12%)';
      const svgPts = isSpace
        ? '3,1 44,1 49,14 97,14 99,24 99,84 96,99 4,99 1,84 1,14'
        : '10,1 45,1 56,14 90,14 99,24 99,86 89,99 11,99 1,86 1,12';
      return {
        borderRadius: '2px',
        clipPath: poly,
        polygonOutlinePoints: svgPts,
        polygonOutlineStroke:
          keyStyle.borderWidth && keyStyle.borderWidth > 0 ? keyStyle.borderColor || accentColor : customBorderCol,
        borderOverride: 'none',
        boxShadowExtra: isPressed
          ? 'inset 0 2px 6px rgba(0,0,0,0.45)'
          : 'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -2px 6px rgba(0,0,0,0.28)',
      };
    }

    case 'rectangle':
      return {
        borderRadius: `${Math.min(4, r)}px`,
      };

    case 'pill_round':
      return {
        borderRadius: '9999px',
        boxShadowExtra: isSpecial ? 'inset 0 1px 0 rgba(255,255,255,0.28)' : undefined,
      };

    case 'keycap_3d':
      return {
        borderRadius: `${Math.max(5, Math.min(14, r))}px`,
        extraDepthPx: isPressed ? 1 : 4,
        borderOverride:
          keyStyle.borderWidth && keyStyle.borderWidth > 0
            ? undefined
            : '1px solid rgba(255,255,255,0.22)',
        boxShadowExtra:
          'inset 0 2px 0 rgba(255,255,255,0.34), inset 0 -2px 0 rgba(0,0,0,0.2)',
      };

    case 'soft_3d':
      return {
        borderRadius: `${Math.max(8, r)}px`,
        extraDepthPx: isPressed ? 1 : 3,
        boxShadowExtra:
          'inset 0 2px 4px rgba(255,255,255,0.42), inset 0 -2px 4px rgba(15,23,42,0.16), 0 3px 6px rgba(15,23,42,0.18)',
      };

    case 'typewriter':
      return {
        borderRadius: isSpace ? '9999px' : '9999px',
        borderOverride: `2px solid ${keyStyle.borderColor || 'rgba(226,232,240,0.72)'}`,
        boxShadowExtra:
          'inset 0 1.5px 0 rgba(255,255,255,0.45), 0 2px 0 rgba(15,23,42,0.45)',
      };

    case 'pixel_3d':
      return {
        borderRadius: '0px',
        borderOverride: `2px solid ${keyStyle.borderColor || 'rgba(15,23,42,0.55)'}`,
        boxShadowExtra: isPressed
          ? 'inset 1px 1px 0 rgba(0,0,0,0.35)'
          : 'inset -2px -2px 0 rgba(0,0,0,0.28), inset 2px 2px 0 rgba(255,255,255,0.32), 2px 2px 0 rgba(0,0,0,0.4)',
      };

    case 'cyber_tab':
      return {
        borderRadius: '4px',
        clipPath: isSpace
          ? 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))'
          : 'polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 7px 100%, 0 calc(100% - 7px))',
        polygonOutlinePoints: isSpace
          ? '1,1 96,1 99,18 99,99 4,99 1,82'
          : '1,1 86,1 99,18 99,99 14,99 1,82',
        polygonOutlineStroke: `${accentColor}AA`,
        borderOverride: 'none',
        boxShadowExtra: `inset 0 0 0 1px ${accentColor}66`,
      };

    case 'squircle_pro':
      return {
        borderRadius: `${Math.max(12, Math.min(20, r + 4))}px`,
        boxShadowExtra: 'inset 0 1px 1px rgba(255,255,255,0.35)',
      };

    case 'chamfer_gem':
      return {
        borderRadius: '2px',
        clipPath:
          'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)',
        polygonOutlinePoints: '14,1 86,1 99,18 99,82 86,99 14,99 1,82 1,18',
        polygonOutlineStroke: customBorderCol,
        borderOverride: 'none',
      };

    case 'floating_glass':
      return {
        borderRadius: `${Math.max(10, r)}px`,
        borderOverride: '1px solid rgba(255,255,255,0.38)',
        boxShadowExtra:
          'inset 0 1px 1px rgba(255,255,255,0.48), 0 6px 14px rgba(15,23,42,0.24)',
      };

    case 'neon_frame':
      return {
        borderRadius: `${Math.max(8, r)}px`,
        borderOverride: `1.5px solid ${accentColor}`,
        boxShadowExtra: `0 0 8px ${accentColor}77, inset 0 0 6px ${accentColor}33`,
      };

    case 'leaf_petal': {
      const large = Math.max(12, Math.min(24, r + 6));
      const small = Math.max(3, Math.round(r * 0.35));
      return {
        borderRadius: `${large}px ${small}px ${large}px ${small}px`,
        borderOverride: `1px solid ${keyStyle.borderColor || 'rgba(255,255,255,0.26)'}`,
        boxShadowExtra:
          'inset 0 1px 2px rgba(255,255,255,0.35), 0 2px 5px rgba(15,23,42,0.2)',
      };
    }

    case 'hex_bevel': {
      const poly = isSpace
        ? 'polygon(4% 0%, 96% 0%, 100% 50%, 96% 100%, 4% 100%, 0% 50%)'
        : 'polygon(12% 0%, 88% 0%, 100% 50%, 88% 100%, 12% 100%, 0% 50%)';
      const svgPts = isSpace
        ? '4,1 96,1 99,50 96,99 4,99 1,50'
        : '12,1 88,1 99,50 88,99 12,99 1,50';
      return {
        borderRadius: '2px',
        clipPath: poly,
        polygonOutlinePoints: svgPts,
        polygonOutlineStroke:
          keyStyle.borderWidth && keyStyle.borderWidth > 0 ? keyStyle.borderColor || accentColor : `${accentColor}99`,
        borderOverride: 'none',
        boxShadowExtra: 'inset 0 1px 0 rgba(255,255,255,0.22)',
      };
    }

    case 'macaron_cushion':
      return {
        borderRadius: `${Math.max(14, Math.min(24, r + 8))}px`,
        extraDepthPx: isPressed ? 1 : 4,
        borderOverride: '1.5px solid rgba(255,255,255,0.48)',
        boxShadowExtra:
          'inset 0 3px 6px rgba(255,255,255,0.5), inset 0 -3px 5px rgba(15,23,42,0.18), 0 4px 10px rgba(15,23,42,0.2)',
      };

    case 'crystal_notch': {
      const poly = isSpace
        ? 'polygon(0% 18%, 4% 0%, 96% 0%, 100% 18%, 100% 82%, 96% 100%, 4% 100%, 0% 82%)'
        : 'polygon(0% 18%, 14% 0%, 86% 0%, 100% 18%, 100% 82%, 86% 100%, 14% 100%, 0% 82%)';
      const svgPts = isSpace
        ? '1,18 4,1 96,1 99,18 99,82 96,99 4,99 1,82'
        : '1,18 14,1 86,1 99,18 99,82 86,99 14,99 1,82';
      return {
        borderRadius: '3px',
        clipPath: poly,
        polygonOutlinePoints: svgPts,
        polygonOutlineStroke: `rgba(255,255,255,0.52)`,
        borderOverride: 'none',
        boxShadowExtra: `inset 0 2px 6px rgba(255,255,255,0.22), 0 0 8px ${accentColor}33`,
      };
    }

    case 'wave_arch': {
      const archTop = Math.max(14, Math.min(26, r + 8));
      const baseBottom = Math.max(4, Math.round(r * 0.45));
      return {
        borderRadius: `${archTop}px ${archTop}px ${baseBottom}px ${baseBottom}px`,
        extraDepthPx: isPressed ? 1 : 3,
        borderOverride: `1px solid ${keyStyle.borderColor || 'rgba(255,255,255,0.26)'}`,
        boxShadowExtra:
          'inset 0 2px 0 rgba(255,255,255,0.34), inset 0 -1px 0 rgba(0,0,0,0.22)',
      };
    }

    case 'standard':
    default:
      return {
        borderRadius: `${r}px`,
      };
  }
}

export interface PopupShapeMeta {
  id: PopupShapeStyle;
  label: string;
  desc: string;
  accentStyle?: 'bloom' | 'hud' | 'liquid' | 'clay' | 'aurora' | 'flip' | 'crown' | 'comic' | 'neon' | 'glass' | 'classic';
}

export const POPUP_SHAPE_OPTIONS: PopupShapeMeta[] = [
  { id: 'auto', label: 'অটো (কী অনুযায়ী)', desc: 'এক্টিভ কী-শেপের সাথে মিলিয়ে পপ-আপ দেখাবে', accentStyle: 'classic' },
  { id: 'magnetic_bloom', label: 'ম্যাগনেটিক ব্লুম', desc: 'হ্যালো রিং, স্প্রিং গ্লো ও স্টাইলিশ বাবল কার্ভ', accentStyle: 'bloom' },
  { id: 'cyber_hud', label: 'সাইবার HUD', desc: 'কাটা-কোণা নিওন স্ক্যানার ও কর্নার লেজার ফ্রেম', accentStyle: 'hud' },
  { id: 'liquid_drop', label: 'লিকুইড ড্রপ', desc: 'পানির ফোঁটার মতো স্টাইলিশ পিন ও গ্লসি টপ', accentStyle: 'liquid' },
  { id: 'clay_3d', label: 'ক্লে ৩ডি পপ', desc: 'নরম ফোলা থ্রিডি কুশন ও গভীর ড্রপ শ্যাডো', accentStyle: 'clay' },
  { id: 'aurora_glass', label: 'অরোরা গ্লাস', desc: 'বহুরঙা স্বচ্ছ কাঁচ ও রেইনবো প্রিজম বর্ডার', accentStyle: 'aurora' },
  { id: 'retro_flip', label: 'রেট্রো ফ্লিপ কার্ড', desc: 'ফ্লিপবোর্ড মেকানিক্যাল ডুয়াল-টোন কীক্যাপ', accentStyle: 'flip' },
  { id: 'sparkle_crown', label: 'স্পার্কেল ক্রাউন', desc: 'সোনালি তারকা-মুকুট হাইলাইট ও প্রিমিয়াম রিম', accentStyle: 'crown' },
  { id: 'comic_pop', label: 'কমিক পপ বোল্ড', desc: 'বোল্ড ব্ল্যাক স্ট্রোক ও অফসেট পপ-আর্ট শ্যাডো', accentStyle: 'comic' },
  { id: 'teardrop_3d', label: 'টিয়ারড্রপ ৩ডি', desc: 'ফোঁটা আকৃতির থ্রিডি ক্যাপ', accentStyle: 'liquid' },
  { id: 'glass_pill', label: 'ফ্রস্টেড গ্লাস', desc: 'ব্লার স্বচ্ছ কাঁচের পপ-আপ কার্ড', accentStyle: 'glass' },
  { id: 'neon_card', label: 'নিওন রিম কার্ড', desc: 'উজ্জ্বল নিয়নের বর্ডার ও গ্লো', accentStyle: 'neon' },
  { id: 'large_rounded', label: 'লার্জ রাউন্ডেড', desc: 'কী-এর ওপর লম্বা গোলাকার আর্চ পপ-আপ', accentStyle: 'classic' },
  { id: 'pill_circle', label: 'পিল / গোল', desc: 'গোল বা ক্যাপসুল বাবল পপ-আপ', accentStyle: 'classic' },
  { id: 'rectangle', label: 'আয়তক্ষেত্র', desc: 'ক্লাসিক তীক্ষ্ণ আয়তাকার পপ-আপ', accentStyle: 'classic' },
  { id: 'large_rectangle', label: 'লার্জ রেক্ট্যাঙ্গেল', desc: 'কী-এর সাথে যুক্ত লম্বা আয়তাকার পপ-আপ', accentStyle: 'classic' },
  { id: 'normal', label: 'সাধারণ', desc: 'স্ট্যান্ডার্ড ভাসমান রাউন্ডেড কার্ড', accentStyle: 'classic' },
];

export const POPUP_ANIMATION_OPTIONS: Array<{
  id: NonNullable<import('../types/keyboard').EffectSettings['popupAnimation']>;
  label: string;
  desc: string;
}> = [
  { id: 'spring_pop', label: 'স্প্রিং পপ', desc: 'দ্রুত ও বাউন্সি এন্ট্রান্স' },
  { id: 'elastic_bounce', label: 'ইলাস্টিক বাউন্স', desc: 'জেলি ওভারশুট অ্যানিমেশন' },
  { id: 'slide_glide', label: 'সিল্ক গ্লাইড', desc: 'নিচ থেকে স্মুথভাবে ভেসে ওঠা' },
  { id: 'flip_3d', label: '৩ডি ফ্লিপ', desc: 'থ্রিডি রোটেট হয়ে প্রদর্শন' },
  { id: 'zoom_glow', label: 'জুম গ্লো', desc: 'আলো ছড়িয়ে জুম-ইন হওয়া' },
  { id: 'none', label: 'সাধারণ (স্থির)', desc: 'অ্যানিমেশন ছাড়া তাৎক্ষণিক' },
];

export function getPopupAnimationClass(
  animation: import('../types/keyboard').EffectSettings['popupAnimation'] | undefined
): string {
  const anim = animation ?? 'spring_pop';
  if (anim === 'none') return '';
  return `animate-talgol-popup-${anim}`;
}

export function resolveEffectivePopupShape(
  popupShapeStyle: PopupShapeStyle | undefined,
  keyShape: KeyShapeType | undefined,
  popupEffect: PopupEffectType
): Exclude<PopupShapeStyle, 'auto'> {
  if (popupShapeStyle && popupShapeStyle !== 'auto') {
    return popupShapeStyle;
  }
  if (
    popupEffect === 'magnetic_bloom' ||
    popupEffect === 'cyber_hud' ||
    popupEffect === 'liquid_drop' ||
    popupEffect === 'clay_3d' ||
    popupEffect === 'aurora_glass' ||
    popupEffect === 'retro_flip' ||
    popupEffect === 'sparkle_crown' ||
    popupEffect === 'comic_pop' ||
    popupEffect === 'teardrop_3d' ||
    popupEffect === 'glass_pill' ||
    popupEffect === 'neon_card'
  ) {
    return popupEffect;
  }
  if (keyShape === 'rectangle' || keyShape === 'pixel_3d' || keyShape === 'folder_tab' || keyShape === 'hex_bevel') {
    return 'cyber_hud';
  }
  if (keyShape === 'pill_round' || keyShape === 'typewriter' || keyShape === 'macaron_cushion') {
    return 'clay_3d';
  }
  if (keyShape === 'floating_glass' || keyShape === 'crystal_notch') return 'aurora_glass';
  if (keyShape === 'neon_frame') return 'neon_card';
  if (keyShape === 'soft_3d' || keyShape === 'squircle_pro' || keyShape === 'wave_arch' || keyShape === 'leaf_petal') {
    return 'magnetic_bloom';
  }
  return 'magnetic_bloom';
}

export function getPopupPresentationConfig(
  effectiveShape: Exclude<PopupShapeStyle, 'auto'>,
  popupColor: string,
  popupScale: number,
  accentColor: string,
  hasPopupImage: boolean,
  popupPosition: import('../types/keyboard').PopupPositionType = 'above',
  popupOffsetY: number = 0
): {
  positionClass: string;
  shapeClass: string;
  inlineStyle: React.CSSProperties;
  badgeIcon?: 'sparkle' | 'hud' | 'drop';
} {
  let posClassPrefix = '-top-14 left-1/2';
  let baseTransform = `translateX(-50%) scale(${popupScale})`;

  if (popupPosition === 'high_float') {
    posClassPrefix = '-top-20 left-1/2';
    baseTransform = `translateX(-50%) scale(${popupScale})`;
  } else if (popupPosition === 'top_left') {
    posClassPrefix = '-top-14 left-0';
    baseTransform = `translateX(-15%) scale(${popupScale})`;
  } else if (popupPosition === 'top_right') {
    posClassPrefix = '-top-14 right-0';
    baseTransform = `translateX(15%) scale(${popupScale})`;
  } else if (popupPosition === 'center') {
    posClassPrefix = 'top-1/2 left-1/2';
    baseTransform = `translate(-50%, -50%) scale(${popupScale})`;
  }

  const cssVarScale: React.CSSProperties = {
    ['--talgol-popup-scale' as string]: String(popupScale),
    ...(popupOffsetY ? { marginTop: `${-popupOffsetY}px` } : {}),
  };

  switch (effectiveShape) {
    case 'magnetic_bloom':
      return {
        positionClass: `${posClassPrefix} min-w-[46px] h-12 px-3`,
        shapeClass: 'rounded-2xl border border-white/55',
        inlineStyle: {
          ...cssVarScale,
          background: hasPopupImage
            ? popupColor
            : `linear-gradient(145deg, ${popupColor}, ${accentColor})`,
          boxShadow: `0 8px 22px ${accentColor}75, 0 0 0 3px ${accentColor}26, inset 0 1px 0 rgba(255,255,255,0.55)`,
          transform: baseTransform,
        },
        badgeIcon: 'sparkle',
      };
    case 'cyber_hud':
      return {
        positionClass: `${posClassPrefix} min-w-[46px] h-11 px-3`,
        shapeClass: 'rounded-[6px]',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: hasPopupImage ? '#070B14' : '#09111E',
          color: '#A5F3FC',
          border: `1.8px solid ${accentColor}`,
          clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
          boxShadow: `0 0 16px ${accentColor}99, inset 0 0 10px ${accentColor}38`,
          transform: baseTransform,
        },
        badgeIcon: 'hud',
      };
    case 'liquid_drop':
      return {
        positionClass: `${posClassPrefix} min-w-[46px] h-12 px-3 pb-1`,
        shapeClass: 'rounded-t-full rounded-b-[14px] border border-white/60',
        inlineStyle: {
          ...cssVarScale,
          background: hasPopupImage
            ? popupColor
            : `radial-gradient(circle at 30% 22%, rgba(255,255,255,0.58), transparent 44%), linear-gradient(160deg, ${popupColor} 0%, ${accentColor} 100%)`,
          boxShadow: `0 10px 22px rgba(2,6,23,0.42), inset 0 2px 4px rgba(255,255,255,0.65)`,
          transform: baseTransform,
        },
        badgeIcon: 'drop',
      };
    case 'clay_3d':
      return {
        positionClass: `${posClassPrefix} min-w-[48px] h-12 px-3`,
        shapeClass: 'rounded-[20px] border-2 border-white/80',
        inlineStyle: {
          ...cssVarScale,
          background: hasPopupImage ? popupColor : '#FFFFFF',
          color: hasPopupImage ? '#FFFFFF' : '#0F172A',
          boxShadow: `0 8px 18px rgba(15,23,42,0.28), 0 4px 0 ${accentColor}AA, inset 0 3px 4px rgba(255,255,255,0.95)`,
          transform: baseTransform,
        },
      };
    case 'aurora_glass':
      return {
        positionClass: `${posClassPrefix} min-w-[48px] h-11 px-3`,
        shapeClass: 'rounded-2xl backdrop-blur-md border border-white/60',
        inlineStyle: {
          ...cssVarScale,
          background: hasPopupImage
            ? 'rgba(15, 23, 42, 0.36)'
            : 'linear-gradient(135deg, rgba(45,212,191,0.72), rgba(99,102,241,0.72), rgba(236,72,153,0.72))',
          boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4), inset 0 1px 1px rgba(255,255,255,0.65)',
          transform: baseTransform,
        },
        badgeIcon: 'sparkle',
      };
    case 'retro_flip':
      return {
        positionClass: `${posClassPrefix} min-w-[46px] h-12 px-3`,
        shapeClass: 'rounded-lg border border-slate-300/60',
        inlineStyle: {
          ...cssVarScale,
          background: hasPopupImage
            ? popupColor
            : 'linear-gradient(180deg, #1E293B 0%, #1E293B 48%, #0F172A 52%, #1E293B 100%)',
          borderBottom: `3px solid ${accentColor}`,
          boxShadow: '0 8px 16px rgba(2,6,23,0.5), inset 0 1px 0 rgba(255,255,255,0.25)',
          transform: baseTransform,
        },
      };
    case 'sparkle_crown':
      return {
        positionClass: `${posClassPrefix} min-w-[48px] h-12 px-3`,
        shapeClass: 'rounded-2xl',
        inlineStyle: {
          ...cssVarScale,
          background: hasPopupImage
            ? popupColor
            : 'linear-gradient(145deg, #271A06 0%, #452C0A 60%, #1E1405 100%)',
          color: '#FEF3C7',
          border: '1.8px solid #FACC15',
          boxShadow: '0 6px 20px rgba(250, 204, 21, 0.45), inset 0 1px 0 rgba(254, 240, 138, 0.6)',
          transform: baseTransform,
        },
        badgeIcon: 'sparkle',
      };
    case 'comic_pop':
      return {
        positionClass: `${posClassPrefix} min-w-[46px] h-11 px-3`,
        shapeClass: 'rounded-xl',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: hasPopupImage ? popupColor : '#FACC15',
          color: hasPopupImage ? '#FFFFFF' : '#0F172A',
          border: '2.5px solid #0F172A',
          boxShadow: `3px 3px 0 #0F172A, 0 6px 14px ${accentColor}44`,
          transform: baseTransform,
        },
      };
    case 'rectangle':
      return {
        positionClass: `${posClassPrefix} min-w-[40px] h-10 px-2.5`,
        shapeClass: 'rounded-[3px] shadow-lg border border-white/25',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'large_rectangle':
      return {
        positionClass: `${posClassPrefix} min-w-[44px] h-14 px-3 pb-3`,
        shapeClass: 'rounded-t-[4px] rounded-b-none shadow-xl border border-white/30',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'large_rounded':
      return {
        positionClass: `${posClassPrefix} min-w-[46px] h-14 px-3 pb-2.5`,
        shapeClass: 'rounded-t-2xl rounded-b-lg shadow-xl border border-white/30',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'pill_circle':
      return {
        positionClass: `${posClassPrefix} min-w-[42px] h-[42px] px-2.5`,
        shapeClass: 'rounded-full shadow-xl border border-white/30',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'teardrop_3d':
      return {
        positionClass: `${posClassPrefix} min-w-[42px] h-11 px-2.5`,
        shapeClass: 'rounded-t-full rounded-b-lg shadow-2xl border border-white/35',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'glass_pill':
      return {
        positionClass: `${posClassPrefix} min-w-[42px] h-10 px-3`,
        shapeClass: 'rounded-2xl backdrop-blur-md border border-white/40 shadow-xl',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: hasPopupImage ? 'rgba(15, 23, 42, 0.35)' : 'rgba(15, 23, 42, 0.72)',
          transform: baseTransform,
        },
      };
    case 'neon_card':
      return {
        positionClass: `${posClassPrefix} min-w-[42px] h-10 px-3`,
        shapeClass: 'rounded-xl shadow-2xl',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: hasPopupImage ? '#09090D' : popupColor,
          border: `2px solid ${accentColor}`,
          boxShadow: `0 0 14px ${accentColor}AA`,
          transform: baseTransform,
        },
      };
    case 'normal':
    default:
      return {
        positionClass: `${posClassPrefix} min-w-[40px] h-10 px-2.5`,
        shapeClass: 'rounded-xl shadow-lg border border-white/20',
        inlineStyle: {
          ...cssVarScale,
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
  }
}

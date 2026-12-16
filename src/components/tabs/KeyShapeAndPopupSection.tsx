import React, { useRef, useState } from 'react';
import { Check, Image as ImageIcon, RotateCcw, Sparkles, Trash2, Upload } from 'lucide-react';
import {
  KeyboardTheme,
  KeyImageScaleType,
  KeyShapeType,
  PopupAnimationType,
  PopupShapeStyle,
  TalGolState,
} from '../../types/keyboard';
import { getKeyImageObjectStyle, KEY_IMAGE_SCALE_OPTIONS } from '../../utils/keyImageScale';
import {
  getPopupAnimationClass,
  getPopupPresentationConfig,
  KEY_SHAPE_OPTIONS,
  POPUP_ANIMATION_OPTIONS,
  POPUP_SHAPE_OPTIONS,
  resolveEffectivePopupShape,
} from '../../utils/keyShapes';
import { fileToDataUrl } from '../../utils/storage';

interface KeyShapeAndPopupSectionProps {
  state: TalGolState;
  activeTheme: KeyboardTheme;
  mode?: 'all' | 'key_only' | 'popup_only';
  onSelectKeyShape: (shape: KeyShapeType, recommendedRadius: number) => void;
  onChangeCornerRadius: (radius: number) => void;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const FolderTabKeySvg: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: string;
  stroke?: string;
}> = ({ x, y, w, h, fill = '#161C24', stroke = '#64748B' }) => {
  const x1 = x + w * 0.1;
  const x2 = x + w * 0.45;
  const x3 = x + w * 0.56;
  const x4 = x + w * 0.9;
  const xR = x + w;
  const y1 = y + h * 0.14;
  const y2 = y + h * 0.24;
  const yB = y + h;
  const yCham = y + h * 0.85;
  const xBl = x + w * 0.11;
  const xBr = x + w * 0.89;
  const pts = `${x1},${y} ${x2},${y} ${x3},${y1} ${x4},${y1} ${xR},${y2} ${xR},${yCham} ${xBr},${yB} ${xBl},${yB} ${x},${yCham} ${x},${y1}`;
  return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="0.75" strokeLinejoin="round" />;
};

const HexBevelKeySvg: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: string;
  stroke?: string;
}> = ({ x, y, w, h, fill = '#FFFFFF', stroke = '#64748B' }) => {
  const dx = Math.min(2.4, w * 0.14);
  const ym = y + h / 2;
  const pts = `${x + dx},${y} ${x + w - dx},${y} ${x + w},${ym} ${x + w - dx},${y + h} ${x + dx},${y + h} ${x},${ym}`;
  return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="0.75" />;
};

export const KeyShapeThumbnail: React.FC<{
  shape: KeyShapeType;
  selected: boolean;
  heightClass?: string;
}> = ({
  shape,
  selected,
  heightClass = 'h-24',
}) => {
  const accent = selected ? '#10B981' : '#94A3B8';

  if (shape === 'folder_tab') {
    return (
      <svg viewBox="0 0 120 90" className={`w-full ${heightClass} rounded-xl bg-slate-900/90 p-1`}>
        <rect x="3" y="3" width="114" height="84" rx="11" fill="#0B0F14" />
        {Array.from({ length: 10 }).map((_, i) => (
          <FolderTabKeySvg key={`ft1-${i}`} x={8 + i * 10.6} y={9} w={8.8} h={14.5} stroke="#475569" />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <FolderTabKeySvg key={`ft2-${i}`} x={13 + i * 10.6} y={27} w={8.8} h={14.5} stroke="#475569" />
        ))}
        <FolderTabKeySvg x={8} y={45} w={14} h={15} fill="#1E293B" stroke="#38BDF8" />
        {Array.from({ length: 7 }).map((_, i) => (
          <FolderTabKeySvg key={`ft3-${i}`} x={24 + i * 10.4} y={45} w={8.6} h={15} stroke="#475569" />
        ))}
        <FolderTabKeySvg x={98} y={45} w={14} h={15} fill="#1E293B" stroke="#38BDF8" />
        <FolderTabKeySvg x={8} y={64} w={12} h={16} fill="#1E293B" stroke="#64748B" />
        <FolderTabKeySvg x={22} y={64} w={9} h={16} stroke="#475569" />
        <FolderTabKeySvg x={33} y={64} w={52} h={16} fill="#131922" stroke="#64748B" />
        <line x1="51" y1="72.5" x2="67" y2="72.5" stroke="#EC4899" strokeWidth="1.7" strokeLinecap="round" />
        <FolderTabKeySvg x={87} y={64} w={9} h={16} stroke="#475569" />
        <FolderTabKeySvg x={98} y={64} w={14} h={16} fill="#1E293B" stroke="#22C55E" />
      </svg>
    );
  }

  if (shape === 'hex_bevel') {
    return (
      <svg viewBox="0 0 120 90" className={`w-full ${heightClass} rounded-xl bg-slate-200/75 p-1`}>
        <rect x="3" y="3" width="114" height="84" rx="12" fill="#0F172A" />
        {Array.from({ length: 10 }).map((_, i) => (
          <HexBevelKeySvg key={`hx1-${i}`} x={8 + i * 10.6} y={9} w={8.6} h={14.5} fill="#1E293B" stroke="#38BDF8" />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <HexBevelKeySvg key={`hx2-${i}`} x={13 + i * 10.6} y={27} w={8.6} h={14.5} fill="#1E293B" stroke="#38BDF8" />
        ))}
        <HexBevelKeySvg x={8} y={45} w={14} h={15} fill="#334155" stroke="#38BDF8" />
        {Array.from({ length: 7 }).map((_, i) => (
          <HexBevelKeySvg key={`hx3-${i}`} x={24 + i * 10.4} y={45} w={8.6} h={15} fill="#1E293B" stroke="#38BDF8" />
        ))}
        <HexBevelKeySvg x={98} y={45} w={14} h={15} fill="#334155" stroke="#38BDF8" />
        <HexBevelKeySvg x={8} y={64} w={12} h={16} fill="#334155" stroke="#38BDF8" />
        <HexBevelKeySvg x={22} y={64} w={9} h={16} fill="#1E293B" stroke="#38BDF8" />
        <HexBevelKeySvg x={33} y={64} w={52} h={16} fill="#1E293B" stroke="#38BDF8" />
        <HexBevelKeySvg x={87} y={64} w={9} h={16} fill="#1E293B" stroke="#38BDF8" />
        <HexBevelKeySvg x={98} y={64} w={14} h={16} fill="#334155" stroke="#38BDF8" />
      </svg>
    );
  }

  if (shape === 'leaf_petal') {
    return (
      <svg viewBox="0 0 120 90" className={`w-full ${heightClass} rounded-xl bg-slate-200/75 p-1`}>
        <rect x="3" y="3" width="114" height="84" rx="12" fill="#ECFDF5" />
        {Array.from({ length: 10 }).map((_, i) => (
          <path
            key={`lp1-${i}`}
            d={`M${8 + i * 10.6 + 4},9 H${8 + i * 10.6 + 8.4} V${19} Q${8 + i * 10.6 + 8.4},23.5 ${8 + i * 10.6 + 4},23.5 H${8 + i * 10.6} V13 Q${8 + i * 10.6},9 ${8 + i * 10.6 + 4},9 Z`}
            fill="#FFFFFF"
            stroke="#10B981"
            strokeWidth="0.7"
          />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <path
            key={`lp2-${i}`}
            d={`M${13 + i * 10.6 + 4},27 H${13 + i * 10.6 + 8.4} V37 Q${13 + i * 10.6 + 8.4},41.5 ${13 + i * 10.6 + 4},41.5 H${13 + i * 10.6} V31 Q${13 + i * 10.6},27 ${13 + i * 10.6 + 4},27 Z`}
            fill="#FFFFFF"
            stroke="#10B981"
            strokeWidth="0.7"
          />
        ))}
        <rect x={8} y={45} width={14} height={15} rx={4} fill="#D1FAE5" stroke="#10B981" strokeWidth="0.8" />
        {Array.from({ length: 7 }).map((_, i) => (
          <path
            key={`lp3-${i}`}
            d={`M${24 + i * 10.4 + 4},45 H${24 + i * 10.4 + 8.4} V55.5 Q${24 + i * 10.4 + 8.4},60 ${24 + i * 10.4 + 4},60 H${24 + i * 10.4} V49.5 Q${24 + i * 10.4},45 ${24 + i * 10.4 + 4},45 Z`}
            fill="#FFFFFF"
            stroke="#10B981"
            strokeWidth="0.7"
          />
        ))}
        <rect x={98} y={45} width={14} height={15} rx={4} fill="#D1FAE5" stroke="#10B981" strokeWidth="0.8" />
        <rect x={8} y={64} width={12} height={16} rx={4} fill="#D1FAE5" stroke="#10B981" strokeWidth="0.8" />
        <rect x={22} y={64} width={9} height={16} rx={3} fill="#FFFFFF" stroke="#10B981" strokeWidth="0.7" />
        <path d="M40,64 H85 V73 Q85,80 78,80 H33 V71 Q33,64 40,64 Z" fill="#FFFFFF" stroke="#10B981" strokeWidth="0.9" />
        <line x1="51" y1="72" x2="67" y2="72" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" />
        <rect x={87} y={64} width={9} height={16} rx={3} fill="#FFFFFF" stroke="#10B981" strokeWidth="0.7" />
        <rect x={98} y={64} width={14} height={16} rx={4} fill="#D1FAE5" stroke="#10B981" strokeWidth="0.8" />
      </svg>
    );
  }

  if (shape === 'typewriter') {
    return (
      <svg viewBox="0 0 120 90" className={`w-full ${heightClass} rounded-xl bg-slate-200/75 p-1`}>
        <rect x="3" y="3" width="114" height="84" rx="12" fill="#E2E8F0" />
        {Array.from({ length: 10 }).map((_, i) => (
          <circle
            key={`r1-${i}`}
            cx={12 + i * 10.6}
            cy={15}
            r={3.8}
            fill="#FFFFFF"
            stroke="#475569"
            strokeWidth="1.2"
          />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <circle
            key={`r2-${i}`}
            cx={17 + i * 10.6}
            cy={31}
            r={3.8}
            fill="#FFFFFF"
            stroke="#475569"
            strokeWidth="1.2"
          />
        ))}
        <circle cx={14} cy={49} r={5.4} fill="#CBD5E1" stroke="#475569" strokeWidth="1.3" />
        {Array.from({ length: 7 }).map((_, i) => (
          <circle
            key={`r3-${i}`}
            cx={27 + i * 10.6}
            cy={49}
            r={3.8}
            fill="#FFFFFF"
            stroke="#475569"
            strokeWidth="1.2"
          />
        ))}
        <circle cx={106} cy={49} r={5.4} fill="#CBD5E1" stroke="#475569" strokeWidth="1.3" />
        <circle cx={14} cy={69} r={5.2} fill="#CBD5E1" stroke="#475569" strokeWidth="1.3" />
        <circle cx={26} cy={69} r={3.6} fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
        <rect
          x={34}
          y={62}
          width={52}
          height={13}
          rx={6.5}
          fill="#FFFFFF"
          stroke="#475569"
          strokeWidth="1.4"
        />
        <line x1="52" y1="68.5" x2="68" y2="68.5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx={94} cy={69} r={3.6} fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
        <circle cx={106} cy={69} r={5.2} fill="#CBD5E1" stroke="#475569" strokeWidth="1.3" />
      </svg>
    );
  }

  const rx =
    shape === 'rectangle' || shape === 'pixel_3d' || shape === 'chamfer_gem' || shape === 'crystal_notch'
      ? 0.8
      : shape === 'pill_round' || shape === 'macaron_cushion'
      ? 5.5
      : shape === 'squircle_pro' || shape === 'wave_arch'
      ? 4.4
      : shape === 'cyber_tab'
      ? 1.5
      : 2.5;

  const isPixel = shape === 'pixel_3d';
  const is3D = shape === 'keycap_3d' || shape === 'soft_3d' || shape === 'macaron_cushion' || shape === 'wave_arch';
  const isNeon = shape === 'neon_frame';
  const isGlass = shape === 'floating_glass' || shape === 'crystal_notch';
  const stroke = isPixel
    ? '#334155'
    : isNeon
    ? '#06B6D4'
    : shape === 'macaron_cushion'
    ? '#F472B6'
    : shape === 'wave_arch'
    ? '#6366F1'
    : isGlass
    ? '#FFFFFF'
    : shape === 'cyber_tab'
    ? '#64748B'
    : '#CBD5E1';

  return (
    <svg viewBox="0 0 120 90" className={`w-full ${heightClass} rounded-xl bg-slate-200/75 p-1`}>
      <rect
        x="3"
        y="3"
        width="114"
        height="84"
        rx="12"
        fill={
          isNeon
            ? '#0F172A'
            : shape === 'macaron_cushion'
            ? '#FCE7F3'
            : shape === 'crystal_notch'
            ? '#1E293B'
            : isGlass
            ? '#CBD5E1'
            : '#E2E8F0'
        }
      />

      {/* Row 1 (10 keys) */}
      {Array.from({ length: 10 }).map((_, i) => (
        <g key={`k1-${i}`}>
          {is3D && (
            <rect
              x={8 + i * 10.6}
              y={10.5}
              width={8.4}
              height={15}
              rx={rx}
              fill={shape === 'macaron_cushion' ? '#F9A8D4' : '#94A3B8'}
              opacity={0.65}
            />
          )}
          <rect
            x={8 + i * 10.6}
            y={9}
            width={8.4}
            height={14.5}
            rx={rx}
            fill={isNeon ? '#1E293B' : isGlass ? 'rgba(255,255,255,0.72)' : '#FFFFFF'}
            stroke={stroke}
            strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
          />
        </g>
      ))}

      {/* Row 2 (9 keys) */}
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={`k2-${i}`}>
          {is3D && (
            <rect
              x={13 + i * 10.6}
              y={28.5}
              width={8.4}
              height={15}
              rx={rx}
              fill={shape === 'macaron_cushion' ? '#F9A8D4' : '#94A3B8'}
              opacity={0.65}
            />
          )}
          <rect
            x={13 + i * 10.6}
            y={27}
            width={8.4}
            height={14.5}
            rx={rx}
            fill={isNeon ? '#1E293B' : isGlass ? 'rgba(255,255,255,0.72)' : '#FFFFFF'}
            stroke={stroke}
            strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
          />
        </g>
      ))}

      {/* Row 3 (Shift + 7 + Backspace) */}
      <rect
        x={8}
        y={45}
        width={14}
        height={15}
        rx={shape === 'pill_round' || shape === 'macaron_cushion' ? 7 : rx}
        fill={isNeon ? '#1E293B' : shape === 'macaron_cushion' ? '#FBCFE8' : '#CBD5E1'}
        stroke={stroke}
        strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
      />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect
          key={`k3-${i}`}
          x={24 + i * 10.4}
          y={45}
          width={8.4}
          height={15}
          rx={rx}
          fill={isNeon ? '#1E293B' : isGlass ? 'rgba(255,255,255,0.72)' : '#FFFFFF'}
          stroke={stroke}
          strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
        />
      ))}
      <rect
        x={98}
        y={45}
        width={14}
        height={15}
        rx={shape === 'pill_round' || shape === 'macaron_cushion' ? 7 : rx}
        fill={isNeon ? '#1E293B' : shape === 'macaron_cushion' ? '#FBCFE8' : '#CBD5E1'}
        stroke={stroke}
        strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
      />

      {/* Row 4 (Special + Spacebar + Special) */}
      <rect
        x={8}
        y={64}
        width={12}
        height={16}
        rx={shape === 'pill_round' || shape === 'macaron_cushion' ? 6 : rx}
        fill={isNeon ? '#1E293B' : shape === 'macaron_cushion' ? '#FBCFE8' : '#CBD5E1'}
        stroke={stroke}
        strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
      />
      <rect
        x={22}
        y={64}
        width={9}
        height={16}
        rx={shape === 'pill_round' || shape === 'macaron_cushion' ? 4.5 : rx}
        fill={isNeon ? '#1E293B' : '#FFFFFF'}
        stroke={stroke}
        strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
      />
      <rect
        x={33}
        y={64}
        width={52}
        height={16}
        rx={shape === 'pill_round' || shape === 'squircle_pro' || shape === 'macaron_cushion' ? 8 : rx}
        fill={isNeon ? '#1E293B' : isGlass ? 'rgba(255,255,255,0.8)' : '#FFFFFF'}
        stroke={stroke}
        strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
      />
      <line x1="51" y1="72" x2="67" y2="72" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      <rect
        x={87}
        y={64}
        width={9}
        height={16}
        rx={shape === 'pill_round' || shape === 'macaron_cushion' ? 4.5 : rx}
        fill={isNeon ? '#1E293B' : '#FFFFFF'}
        stroke={stroke}
        strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
      />
      <rect
        x={98}
        y={64}
        width={14}
        height={16}
        rx={shape === 'pill_round' || shape === 'macaron_cushion' ? 7 : rx}
        fill={isNeon ? '#1E293B' : shape === 'macaron_cushion' ? '#FBCFE8' : '#CBD5E1'}
        stroke={stroke}
        strokeWidth={isPixel || isNeon ? 1.1 : 0.75}
      />

      {shape === 'cyber_tab' && (
        <polygon points="104,64 112,64 112,72" fill="#94A3B8" opacity="0.7" />
      )}
    </svg>
  );
};

const PopupShapePreviewGraphic: React.FC<{
  shape: PopupShapeStyle;
  activeKeyShape: KeyShapeType;
}> = ({ shape, activeKeyShape }) => {
  const effective =
    shape === 'auto'
      ? resolveEffectivePopupShape('auto', activeKeyShape, 'bubble')
      : shape;

  const isLargeTall = effective === 'large_rectangle' || effective === 'large_rounded';
  const popupRx =
    effective === 'rectangle' || effective === 'large_rectangle'
      ? 2
      : effective === 'pill_circle' || effective === 'teardrop_3d'
      ? 11
      : effective === 'large_rounded'
      ? 9
      : 6;

  return (
    <svg viewBox="0 0 156 68" className="w-full h-16">
      {/* Left side: base key + popup preview */}
      <rect x="6" y="38" width="14" height="20" rx="4" fill="#CBD5E1" opacity="0.55" />
      <rect x="24" y="38" width="16" height="20" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
      <rect x="44" y="38" width="14" height="20" rx="4" fill="#CBD5E1" opacity="0.55" />

      {isLargeTall ? (
        <rect
          x="21"
          y="7"
          width="22"
          height="51"
          rx={effective === 'large_rectangle' ? 2 : 9}
          fill="#FFFFFF"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
      ) : (
        <rect
          x="21"
          y="8"
          width="22"
          height="24"
          rx={popupRx}
          fill={effective === 'neon_card' ? '#0F172A' : '#FFFFFF'}
          stroke={effective === 'neon_card' ? '#06B6D4' : '#22C55E'}
          strokeWidth="1.4"
        />
      )}
      <line x1="28" y1="20" x2="36" y2="20" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" />

      {/* Right side: Sub-key popup strip */}
      <rect x="80" y="38" width="14" height="20" rx="4" fill="#CBD5E1" opacity="0.55" />
      <rect x="98" y="38" width="16" height="20" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
      <rect x="118" y="38" width="14" height="20" rx="4" fill="#CBD5E1" opacity="0.55" />

      <rect
        x="79"
        y="9"
        width="55"
        height="22"
        rx={popupRx}
        fill={effective === 'neon_card' ? '#0F172A' : '#FFFFFF'}
        stroke={effective === 'neon_card' ? '#06B6D4' : '#22C55E'}
        strokeWidth="1.4"
      />
      <rect x="83" y="12" width="13" height="16" rx={Math.max(1, popupRx - 2)} fill="#E2E8F0" />
      <rect x="100" y="11.5" width="14" height="17" rx={Math.max(1, popupRx - 2)} fill="#22C55E" />
      <rect x="117" y="12" width="13" height="16" rx={Math.max(1, popupRx - 2)} fill="#E2E8F0" />
    </svg>
  );
};

export const KeyShapeAndPopupSection: React.FC<KeyShapeAndPopupSectionProps> = ({
  state,
  activeTheme,
  mode = 'all',
  onSelectKeyShape,
  onChangeCornerRadius,
  onUpdateState,
}) => {
  const popupImgRef = useRef<HTMLInputElement | null>(null);
  const [popupAnimNonce, setPopupAnimNonce] = useState(0);
  const currentKeyShape: KeyShapeType = activeTheme.keyShape ?? 'standard';
  const currentPopupStyle: PopupShapeStyle = state.effect.popupShapeStyle ?? 'auto';
  const currentPopupAnim: PopupAnimationType = state.effect.popupAnimation ?? 'spring_pop';
  const activeKeyShapeLabel =
    KEY_SHAPE_OPTIONS.find((k) => k.id === currentKeyShape)?.label ?? 'সাধারণ';
  const cornerRadius = activeTheme.keyStyle.cornerRadius ?? 8;

  const handlePopupImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    onUpdateState((prev) => ({
      ...prev,
      effect: {
        ...prev.effect,
        popupImageUrl: dataUrl,
        popupImageScale: prev.effect.popupImageScale ?? 'center_crop',
      },
      settings: {
        ...prev.settings,
        keyPopupPreview: true,
      },
    }));
    e.target.value = '';
  };

  const updateEffectField = (patch: Partial<TalGolState['effect']>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: {
        ...prev.effect,
        ...patch,
      },
    }));
  };

  const resolvedPopupEffective = resolveEffectivePopupShape(
    currentPopupStyle,
    currentKeyShape,
    state.effect.popupEffect
  );
  const previewConfig = getPopupPresentationConfig(
    resolvedPopupEffective,
    state.effect.popupColor,
    1,
    activeTheme.accentColor,
    Boolean(state.effect.popupImageUrl)
  );

  return (
    <div className="space-y-6">
      {/* 1. Key Shape Grid + Corner Radius */}
      {(mode === 'all' || mode === 'key_only') && (
      <div className="bg-emerald-50/45 border border-emerald-200 rounded-2xl p-6 space-y-5">
        <h3 className="text-base font-bold text-slate-900">কী-গুলোর শেপ</h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {KEY_SHAPE_OPTIONS.map((opt) => {
            const active = currentKeyShape === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectKeyShape(opt.id, opt.recommendedRadius)}
                className={`rounded-2xl p-2 transition-all text-left flex flex-col items-center ${
                  active
                    ? 'border-2 border-emerald-600 bg-emerald-50/40 shadow-xs'
                    : 'border border-slate-200 bg-slate-50/50 hover:border-slate-300'
                }`}
              >
                <KeyShapeThumbnail shape={opt.id} selected={active} />
                <div className="mt-2 flex items-center justify-center gap-1.5">
                  {active && (
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <span
                    className={`text-xs font-bold ${
                      active ? 'text-emerald-700' : 'text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Key Corner Radius Slider directly below Key Shapes */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-sm font-bold text-slate-900">কী কর্নার রেডিয়াস</h4>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm font-bold font-mono-tabular text-teal-600">
                {cornerRadius} dp
              </span>
              <button
                type="button"
                onClick={() => onChangeCornerRadius(10)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                title="Reset corner radius to 10 dp"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={24}
            step={1}
            value={cornerRadius}
            onChange={(e) => onChangeCornerRadius(Number(e.target.value))}
            aria-label="Key Corner Radius"
            className="w-full accent-teal-600 cursor-pointer"
          />
        </div>
      </div>
      )}

      {/* 2. Popup & Sub-Key Shape Section + Popup Background Image */}
      {(mode === 'all' || mode === 'popup_only') && (
      <div className="bg-fuchsia-50/45 border border-fuchsia-200 rounded-2xl p-6 space-y-5">
        <h3 className="text-base font-bold text-slate-900">পপ-আপ ও সাব-কী শেপ</h3>

        {/* Full-Width AUTO Banner Card */}
        {(() => {
          const isAuto = currentPopupStyle === 'auto';
          return (
            <button
              type="button"
              onClick={() => updateEffectField({ popupShapeStyle: 'auto' })}
              className={`w-full rounded-2xl p-3 flex items-center justify-between gap-3 text-left transition-all ${
                isAuto
                  ? 'border-2 border-emerald-600 bg-emerald-50/45 shadow-xs'
                  : 'border border-slate-200 bg-slate-50/70 hover:border-slate-300'
              }`}
            >
              <div className="w-36 shrink-0">
                <PopupShapePreviewGraphic shape="auto" activeKeyShape={currentKeyShape} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-sm font-bold ${
                      isAuto ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    অটো (কী অনুযায়ী)
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold tracking-wider">
                    AUTO
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{activeKeyShapeLabel}</div>
              </div>
              {isAuto && (
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })()}

        {/* Grid of Explicit Popup & Sub-Key Styles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {POPUP_SHAPE_OPTIONS.filter((opt) => opt.id !== 'auto').map((opt) => {
            const active = currentPopupStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPopupAnimNonce((n) => n + 1);
                  onUpdateState((prev) => ({
                    ...prev,
                    effect: {
                      ...prev.effect,
                      popupShapeStyle: opt.id,
                      popupEffect:
                        opt.id === 'magnetic_bloom' ||
                        opt.id === 'cyber_hud' ||
                        opt.id === 'liquid_drop' ||
                        opt.id === 'clay_3d' ||
                        opt.id === 'aurora_glass' ||
                        opt.id === 'retro_flip' ||
                        opt.id === 'sparkle_crown' ||
                        opt.id === 'comic_pop' ||
                        opt.id === 'teardrop_3d' ||
                        opt.id === 'neon_card'
                          ? (opt.id as TalGolState['effect']['popupEffect'])
                          : prev.effect.popupEffect === 'none'
                          ? 'bubble'
                          : prev.effect.popupEffect,
                    },
                    settings: {
                      ...prev.settings,
                      keyPopupPreview: true,
                    },
                  }));
                }}
                className={`rounded-2xl p-2.5 flex flex-col items-center transition-all ${
                  active
                    ? 'border-2 border-emerald-600 bg-emerald-50/45 shadow-xs'
                    : 'border border-slate-200 bg-slate-100/70 hover:border-slate-300'
                }`}
              >
                <PopupShapePreviewGraphic shape={opt.id} activeKeyShape={currentKeyShape} />
                <div className="mt-1.5 flex items-center gap-1.5">
                  {active && (
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <span
                    className={`text-xs font-bold ${
                      active ? 'text-emerald-700' : 'text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Stylish Pop-Up Entrance Animation Picker */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-slate-900">
              পপ-আপ অ্যানিমেশন স্টাইল
            </h4>
            <button
              type="button"
              onClick={() => setPopupAnimNonce((n) => n + 1)}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              Test Animation
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {POPUP_ANIMATION_OPTIONS.map((anim) => {
              const active = currentPopupAnim === anim.id;
              return (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => {
                    updateEffectField({ popupAnimation: anim.id });
                    setPopupAnimNonce((n) => n + 1);
                  }}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900 ring-1 ring-emerald-500'
                      : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 text-slate-800'
                  }`}
                >
                  <div className="text-xs font-bold">{anim.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Popup Key Background Image & Scale Type */}
        <div className="pt-4 border-t border-slate-100 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                <ImageIcon className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Pop-up Key Background Image
              </h4>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => popupImgRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                {state.effect.popupImageUrl ? 'Change Popup Image' : 'Set Popup Image'}
              </button>
              {state.effect.popupImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    updateEffectField({ popupImageUrl: undefined, popupImageScale: undefined })
                  }
                  className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
              <input
                ref={popupImgRef}
                type="file"
                accept="image/*"
                onChange={handlePopupImageUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Live Popup Preview Bubble */}
          <div className="rounded-xl bg-slate-900/95 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-bold text-white">Live Pop-up Preview</div>

            <div className="relative flex items-center gap-6 px-4">
              {['ক', 'A'].map((sampleChar) => (
                <button
                  key={`${sampleChar}-${popupAnimNonce}`}
                  type="button"
                  onClick={() => setPopupAnimNonce((n) => n + 1)}
                  className="relative flex flex-col items-center cursor-pointer"
                >
                  <div
                    className={`relative overflow-hidden min-w-[46px] h-12 px-3 flex items-center justify-center font-bold ${previewConfig.shapeClass} ${getPopupAnimationClass(currentPopupAnim)}`}
                    style={{
                      ...previewConfig.inlineStyle,
                      transform: 'none',
                      fontSize: '20px',
                      color:
                        resolvedPopupEffective === 'comic_pop' ? '#111827' : '#FFFFFF',
                    }}
                  >
                    {state.effect.popupImageUrl && (
                      <span className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0">
                        <img
                          src={state.effect.popupImageUrl}
                          alt=""
                          style={getKeyImageObjectStyle(state.effect.popupImageScale)}
                          className="w-full h-full pointer-events-none select-none"
                        />
                      </span>
                    )}
                    {previewConfig.badgeIcon === 'sparkle' && (
                      <span className="absolute top-0.5 right-1 text-[9px] text-amber-200 pointer-events-none">
                        ✦
                      </span>
                    )}
                    {previewConfig.badgeIcon === 'hud' && (
                      <span className="absolute top-0.5 left-1 w-1.5 h-1.5 rounded-full bg-cyan-300 pointer-events-none" />
                    )}
                    <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                      {sampleChar}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Popup Image Scale Type Grid when custom popup image is uploaded */}
          {state.effect.popupImageUrl && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Popup Image Scale Type (পপ-আপ ছবির স্কেলিং ধরন)
                </span>
                <span className="text-[11px] font-mono-tabular text-teal-700 font-semibold">
                  {state.effect.popupImageScale ?? 'center_crop'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {KEY_IMAGE_SCALE_OPTIONS.map((opt) => {
                  const active =
                    (state.effect.popupImageScale ?? 'center_crop') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        updateEffectField({ popupImageScale: opt.id as KeyImageScaleType })
                      }
                      className={`p-2 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-teal-600 bg-teal-50/80 ring-1 ring-teal-500'
                          : 'border-slate-200 bg-white hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{opt.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
};

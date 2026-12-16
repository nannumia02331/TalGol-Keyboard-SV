import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  ChevronDown,
  ClipboardList,
  Delete,
  Globe,
  Grid,
  Image as ImageIcon,
  Keyboard as KeyboardIcon,
  Mic,
  MoveHorizontal,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Smile,
  Sparkles,
  Star,
  Type,
  Upload,
  Wrench,
} from 'lucide-react';
import {
  BuiltInSoundProfile,
  KeyboardKey,
  KeyboardTheme,
  KeyboardTopShape,
  SuggestionIconStyle,
  TalGolState,
  ToolbarOutlineStyle,
} from '../../types/keyboard';
import {
  BUILT_IN_KEY_FONT_OPTIONS,
  parseFontUploadFiles,
  registerAndInjectCustomFonts,
  resolveKeyFontFamily,
} from '../../utils/fontManager';
import { getKeyShapeStylePatch } from '../../utils/keyShapes';
import { BUILTIN_SOUND_PROFILES, playBuiltInSound } from '../../utils/soundEngine';
import { fileToDataUrl } from '../../utils/storage';
import {
  applyFontSizeToTheme,
  applyIconStyleToTheme,
  applyKeyColorToTheme,
  applyShapePresetToTheme,
  applyTextColorToTheme,
  commitGeneratorDraftApply,
  commitGeneratorDraftSaveAs,
  createDefaultGeneratorDraft,
  GENERATOR_ANIMATION_OPTIONS,
  GENERATOR_BG_PRESETS,
  GENERATOR_KEY_COLORS,
  GENERATOR_TEXT_COLORS,
  GeneratorShapeMode,
  normalizeHex,
  ThemeGeneratorDraft,
} from '../../utils/themeGenerator';
import { KeyPressBurstOverlay } from '../KeyPressBurstOverlay';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';
import { ThemeApplyDialog, ThemeSaveAsDialog } from '../ThemeLayoutSelectionDialogs';
import { CompactKeyboardPreviewModal } from './CompactKeyboardPreviewModal';

interface ThemeGeneratorTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onSelectPreviewLayout: (layoutId: string) => void;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
  onBackHome: () => void;
}

type GeneratorSubTab = 'keys' | 'background' | 'toolbar' | 'font' | 'effects';

const SUB_TABS: Array<{
  id: GeneratorSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'keys', label: 'Keys', icon: KeyboardIcon },
  { id: 'background', label: 'Background', icon: ImageIcon },
  { id: 'toolbar', label: 'Toolbar', icon: Wrench },
  { id: 'font', label: 'Font', icon: Type },
  { id: 'effects', label: 'Effects', icon: Sparkles },
];

const TOP_SHAPE_CHOICES: Array<{ id: KeyboardTopShape; label: string }> = [
  { id: 'rounded', label: 'Rounded Glass' },
  { id: 'single_dewdrop_bar', label: 'Single Dewdrop' },
  { id: 'dual_toolbar_bar', label: 'Dual Toolbar' },
  { id: 'crown_arch', label: 'Crown Arch' },
  { id: 'floating_ribbon', label: 'Floating Ribbon' },
];

const OUTLINE_STYLE_CHOICES: Array<{ id: ToolbarOutlineStyle; label: string }> = [
  { id: 'aurora_silk', label: 'Aurora Silk' },
  { id: 'cosmic_nebula_rim', label: 'Cosmic Nebula' },
  { id: 'rainbow_prism_flow', label: 'Rainbow Prism' },
  { id: 'electric_lightning', label: 'Electric Glow' },
  { id: 'starlight_meteors', label: 'Starlight Meteors' },
];

const ICON_STYLE_CHOICES: Array<{ id: SuggestionIconStyle; label: string }> = [
  { id: 'duotone', label: 'Duotone' },
  { id: 'dewdrop_glass', label: 'Dewdrop Glass' },
  { id: 'outline', label: 'Crisp Outline' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'classic', label: 'Classic' },
];

function SliderStepperRow({
  id,
  label,
  value,
  min,
  max,
  unit,
  icon,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  icon: React.ReactNode;
  onChange: (nextVal: number) => void;
}) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="grid grid-cols-[126px_22px_1fr_84px] sm:grid-cols-[142px_24px_1fr_92px] items-center gap-2">
      <label
        htmlFor={id}
        className="text-xs sm:text-[13px] font-semibold text-slate-100 whitespace-nowrap"
      >
        {label} :
      </label>

      <span className="flex items-center justify-center text-sky-300" aria-hidden="true">
        {icon}
      </span>

      <div className="relative flex items-center">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          style={{
            background: `linear-gradient(to right, #38BDF8 0%, #38BDF8 ${pct}%, rgba(71, 85, 105, 0.7) ${pct}%, rgba(71, 85, 105, 0.7) 100%)`,
          }}
          className="w-full h-2 rounded-full appearance-none cursor-pointer accent-white"
        />
      </div>

      <div className="flex items-center justify-between bg-[#11193D] border border-indigo-400/40 rounded-lg px-2 py-1 shadow-inner">
        <span className="text-[11px] sm:text-xs font-bold font-mono-tabular text-white whitespace-nowrap">
          {value}
          {unit}
        </span>
        <div className="flex flex-col leading-none ml-1">
          <button
            type="button"
            onClick={() => onChange(clamp(value + 1))}
            aria-label={`Increase ${label}`}
            className="text-[9px] text-slate-300 hover:text-sky-300 px-0.5 leading-none"
          >
            ▲
          </button>
          <button
            type="button"
            onClick={() => onChange(clamp(value - 1))}
            aria-label={`Decrease ${label}`}
            className="text-[9px] text-slate-300 hover:text-sky-300 px-0.5 leading-none"
          >
            ▼
          </button>
        </div>
      </div>
    </div>
  );
}

export const ThemeGeneratorTab: React.FC<ThemeGeneratorTabProps> = ({
  state,
  activePreviewLayoutId,
  onSelectPreviewLayout,
  onUpdateState,
  onBackHome,
}) => {
  const [draft, setDraft] = useState<ThemeGeneratorDraft>(() => createDefaultGeneratorDraft());
  const [activeSubTab, setActiveSubTab] = useState<GeneratorSubTab>('keys');
  const [tappedKeyId, setTappedKeyId] = useState<string | null>(null);
  const [burstNonce, setBurstNonce] = useState(0);
  const [demoAnimNonce, setDemoAnimNonce] = useState(0);
  const [lastTypedChar, setLastTypedChar] = useState<string | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewApplied, setPreviewApplied] = useState(false);

  const bgUploadInputRef = useRef<HTMLInputElement | null>(null);
  const fontUploadInputRef = useRef<HTMLInputElement | null>(null);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const activeLayout = useMemo(() => {
    return (
      state.layouts.find((l) => l.id === activePreviewLayoutId) ||
      state.layouts.find((l) => l.id === state.settings.defaultLayouts.main) ||
      state.layouts[0]
    );
  }, [state.layouts, activePreviewLayoutId, state.settings.defaultLayouts.main]);

  const activeAnimOption = useMemo(() => {
    return (
      GENERATOR_ANIMATION_OPTIONS.find((opt) => opt.id === draft.animationId) ||
      GENERATOR_ANIMATION_OPTIONS[0]
    );
  }, [draft.animationId]);

  const resolvedFontFamily = useMemo(
    () => resolveKeyFontFamily(draft.theme.keyStyle, state.customFonts ?? []),
    [draft.theme.keyStyle, state.customFonts]
  );

  const updateTheme = (updater: (t: KeyboardTheme) => KeyboardTheme) => {
    setPreviewApplied(false);
    setDraft((prev) => ({
      ...prev,
      theme: updater(prev.theme),
    }));
  };

  const handleSelectShape = (shapeMode: GeneratorShapeMode) => {
    setPreviewApplied(false);
    setDraft((prev) => ({
      ...prev,
      shapeMode,
      theme: applyShapePresetToTheme(prev.theme, shapeMode),
    }));
  };

  const handleSelectKeyColor = (hex: string) => {
    updateTheme((t) => applyKeyColorToTheme(t, hex));
  };

  const handleSelectTextColor = (hex: string) => {
    updateTheme((t) => applyTextColorToTheme(t, hex));
  };

  const handleSelectAnimation = (animId: string) => {
    const opt =
      GENERATOR_ANIMATION_OPTIONS.find((o) => o.id === animId) ||
      GENERATOR_ANIMATION_OPTIONS[0];
    setPreviewApplied(false);
    setDraft((prev) => ({
      ...prev,
      animationId: opt.id,
      pressAnimation: opt.pressAnimation,
      pressEffect: opt.pressEffect,
    }));
    setDemoAnimNonce((n) => n + 1);
  };

  const triggerPreviewKeyTap = (key: KeyboardKey) => {
    setTappedKeyId(key.id);
    setBurstNonce((n) => n + 1);
    if (state.sound.enabled) {
      playBuiltInSound(draft.soundProfile, state.sound.volume);
    }

    window.setTimeout(() => {
      setTappedKeyId((cur) => (cur === key.id ? null : cur));
    }, 200);

    if (key.role === 'lang') {
      const enLayout = state.layouts.find((l) => l.id === state.settings.defaultLayouts.english);
      const bnLayout = state.layouts.find((l) => l.id === state.settings.defaultLayouts.main);
      if (activeLayout.id === bnLayout?.id && enLayout) {
        onSelectPreviewLayout(enLayout.id);
      } else if (bnLayout) {
        onSelectPreviewLayout(bnLayout.id);
      }
      return;
    }

    const out = key.singlePress || key.label;
    if (out && key.role === 'char') {
      setLastTypedChar(out);
      window.setTimeout(() => {
        setLastTypedChar((cur) => (cur === out ? null : cur));
      }, 420);
    }
  };

  const handleBackgroundFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const isGif = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
      updateTheme((t) => ({
        ...t,
        defaultBackground: {
          ...t.defaultBackground,
          type: isGif ? 'gif' : 'image',
          mediaUrl: dataUrl,
          overlayOpacity: t.defaultBackground.overlayOpacity ?? 0.25,
        },
      }));
      showStatus(`Background image "${file.name}" loaded.`);
    } catch {
      showStatus('Could not load background image.');
    }
  };

  const handleFontFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const imported = await parseFontUploadFiles(files);
      e.target.value = '';
      if (imported.length === 0) {
        showStatus('Please choose a valid .ttf, .otf, .woff, or .zip font file.');
        return;
      }
      const nextFonts = [...(state.customFonts ?? []), ...imported];
      await registerAndInjectCustomFonts(nextFonts);
      onUpdateState((prev) => ({
        ...prev,
        customFonts: [...(prev.customFonts ?? []), ...imported],
      }));
      const primary = imported[0];
      updateTheme((t) => ({
        ...t,
        keyStyle: {
          ...t.keyStyle,
          customFontId: primary.id,
          customFontName: primary.name,
          fontFamily: undefined,
        },
      }));
      showStatus(`Font "${primary.name}" loaded and applied to preview.`);
    } catch {
      showStatus('Failed to load custom font.');
    }
  };

  const handleReset = () => {
    setDraft(createDefaultGeneratorDraft());
    setActiveSubTab('keys');
    setPreviewApplied(false);
    setDemoAnimNonce((n) => n + 1);
    showStatus('Theme Generator reset to cosmic studio defaults.');
  };

  const handleConfirmSaveAs = (
    newName: string,
    scope: 'all' | 'single',
    selectedLayoutIds: string[]
  ) => {
    let createdName = newName;
    onUpdateState((prev) => {
      const res = commitGeneratorDraftSaveAs(prev, draft, newName, scope, selectedLayoutIds);
      createdName = res.createdTheme.name;
      setDraft((d) => ({ ...d, theme: res.createdTheme }));
      return res.nextState;
    });
    setPreviewApplied(true);
    showStatus(
      scope === 'all'
        ? `Saved "${createdName}" to Themes and applied to all layouts.`
        : `Saved "${createdName}" for ${selectedLayoutIds.length} selected layout(s).`
    );
  };

  const handleConfirmApply = (scope: 'all' | 'single', selectedLayoutIds: string[]) => {
    onUpdateState((prev) => {
      const res = commitGeneratorDraftApply(prev, draft, scope, selectedLayoutIds);
      setDraft((d) => ({ ...d, theme: res.appliedTheme }));
      return res.nextState;
    });
    setPreviewApplied(true);
    showStatus(
      scope === 'all'
        ? 'Generated theme, key sizes & animation applied to all layouts.'
        : `Generated theme applied to ${selectedLayoutIds.length} selected layout(s).`
    );
  };

  const currentKeyColor = normalizeHex(draft.theme.keyStyle.backgroundColor, '#1D63FF');
  const currentTextColor = normalizeHex(draft.theme.keyStyle.textColor, '#FFFFFF');
  const previewRowHeightPx = Math.max(28, Math.round((draft.heightPercent / 100) * 38));

  const bgPreviewStyle: React.CSSProperties = useMemo(() => {
    const bg = draft.theme.defaultBackground;
    if (bg.type === 'solid') return { backgroundColor: bg.solidColor };
    if (bg.type === 'image' || bg.type === 'gif') {
      return bg.mediaUrl
        ? {
            backgroundImage: `url("${bg.mediaUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }
        : { backgroundColor: bg.solidColor };
    }
    return {
      background: `linear-gradient(${bg.gradientAngle}deg, ${bg.gradientFrom}, ${bg.gradientTo})`,
    };
  }, [draft.theme.defaultBackground]);

  return (
    <div
      data-testid="theme-generator-studio"
      className="rounded-3xl bg-gradient-to-b from-[#17235E] via-[#10183E] to-[#090E26] text-white border border-indigo-400/35 shadow-[0_24px_60px_rgba(15,23,42,0.48)] overflow-hidden"
    >
      {/* Top Cosmic Studio Header */}
      <div className="px-2.5 sm:px-4 py-2.5 bg-gradient-to-r from-[#1A2B72]/95 via-[#15235F]/95 to-[#1E2F7A]/95 border-b border-indigo-300/25 flex items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Back to Home"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-blue-500 to-indigo-700 border border-sky-300/60 flex items-center justify-center shadow-[0_3px_10px_rgba(37,99,235,0.45)] hover:brightness-110 active:scale-95 transition-all shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-white" />
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-fuchsia-500 via-indigo-600 to-emerald-400 border border-white/50 flex items-center justify-center shadow-md font-black italic text-sm sm:text-base text-white">
              T
            </span>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-xs font-extrabold text-white tracking-tight">TalGol</span>
              <span className="text-[10px] font-medium text-sky-200">Keyboard</span>
            </div>
          </div>

          <span className="hidden sm:inline-block h-6 w-px bg-indigo-300/25 mx-0.5 shrink-0" aria-hidden="true" />

          <div className="flex items-center gap-1.5 min-w-0">
            <span className="hidden sm:flex w-7 h-7 rounded-lg bg-indigo-500/30 border border-indigo-300/35 items-center justify-center shrink-0">
              <Palette className="w-4 h-4 text-amber-300" />
            </span>
            <div className="min-w-0 leading-tight">
              <h1 className="text-xs sm:text-sm font-extrabold text-white whitespace-nowrap">
                Theme Generator
              </h1>
              <span className="text-[10px] sm:text-xs font-bold text-amber-300 block whitespace-nowrap">
                Theme Editing Studio
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSaveDialogOpen(true)}
            aria-label="Save theme"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-b from-blue-500 to-blue-700 border border-sky-300/55 flex items-center justify-center shadow-md hover:brightness-110 active:scale-95 transition-all"
          >
            <Save className="w-4 h-4 text-white" />
          </button>

          <button
            type="button"
            onClick={() => setPreviewModalOpen(true)}
            className="min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3.5 rounded-full bg-gradient-to-b from-emerald-400 via-emerald-500 to-green-600 border border-emerald-200/70 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1 sm:gap-1.5 shadow-[0_4px_14px_rgba(16,185,129,0.45)] hover:brightness-105 active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white" />
            Preview
          </button>
        </div>
      </div>

      {/* Inline Status Toast */}
      {statusMessage && (
        <div
          role="status"
          className="mx-3 mt-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 px-3 py-1.5 text-xs font-semibold text-emerald-100 flex items-center gap-2"
        >
          <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Embedded Live Interactive Keyboard Preview Card */}
      <div className="mx-2.5 sm:mx-4 mt-3 relative rounded-2xl overflow-hidden border border-sky-300/45 shadow-[0_14px_34px_rgba(14,165,233,0.28)] select-none">
        <ThemeBackgroundLayer config={draft.theme.defaultBackground} />

        {/* Typed char feedback bubble */}
        {lastTypedChar && (
          <div
            className="absolute top-2 right-3 z-30 px-2.5 py-0.5 rounded-lg text-xs font-extrabold shadow-lg border border-white/40 pointer-events-none"
            style={{
              backgroundColor: currentKeyColor,
              color: currentTextColor,
            }}
          >
            {lastTypedChar}
          </div>
        )}

        {/* Top Keyboard Toolbar Strip */}
        <div className="relative z-10 px-2 pt-2">
          <div
            className={`px-3 py-1.5 flex items-center justify-between gap-2 border border-indigo-300/35 shadow-inner ${
              draft.topShape === 'rounded' ||
              draft.topShape === 'single_dewdrop_bar' ||
              draft.topShape === 'dual_toolbar_bar'
                ? 'rounded-full'
                : 'rounded-xl'
            }`}
            style={{
              backgroundColor: draft.theme.suggestionBar.backgroundColor,
              color: draft.theme.suggestionBar.textColor,
              boxShadow: draft.toolbarOutlineEnabled
                ? `0 0 12px rgba(56, 189, 248, 0.35), inset 0 1px 0 rgba(255,255,255,0.28)`
                : undefined,
            }}
          >
            <button
              type="button"
              onClick={() => setActiveSubTab('toolbar')}
              aria-label="Toolbar grid settings"
              className="p-1 rounded-full hover:bg-white/15 transition-colors"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('effects')}
              aria-label="Emoji & effects"
              className="p-1 rounded-full hover:bg-white/15 transition-colors"
            >
              <Smile className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('font')}
              aria-label="Font & clipboard options"
              className="p-1 rounded-full hover:bg-white/15 transition-colors"
            >
              <ClipboardList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('background')}
              aria-label="GIF background presets"
              className="px-1.5 py-0.5 rounded-md border border-current text-[10px] font-extrabold leading-none hover:bg-white/15 transition-colors"
            >
              GIF
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('effects')}
              aria-label="Voice & sound options"
              className="p-1 rounded-full hover:bg-white/15 transition-colors"
            >
              <Mic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('keys')}
              aria-label="Key studio settings"
              className="p-1 rounded-full hover:bg-white/15 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
            <span className="w-px h-4 bg-white/30" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setPreviewModalOpen(true)}
              aria-label="Expand keyboard preview"
              className="p-1 rounded-full hover:bg-white/15 transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Keyboard Keys Grid */}
        <div
          className="relative z-10 p-2 flex flex-col"
          style={{ gap: `${draft.verticalGapPx}px` }}
        >
          {activeLayout.rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center w-full"
              style={{ gap: `${draft.horizontalGapPx}px` }}
            >
              {row.keys.map((key) => {
                const isSpecial = Boolean(key.role && key.role !== 'char');
                const isEnter = key.role === 'enter';
                const isSpace = key.role === 'space';
                const isPressed = tappedKeyId === key.id;
                const shapePatch = getKeyShapeStylePatch(
                  draft.theme.keyShape,
                  draft.theme.keyStyle,
                  draft.theme.accentColor,
                  key,
                  isPressed
                );

                const bg = isEnter
                  ? draft.theme.accentColor
                  : isSpecial
                  ? draft.theme.specialKeyBgColor
                  : draft.theme.keyStyle.backgroundColor;

                const backgroundCss = isSpace
                  ? `linear-gradient(90deg, #14B8A6 0%, ${currentKeyColor} 55%, #4F46E5 100%)`
                  : isEnter
                  ? `linear-gradient(180deg, #22C55E 0%, #16A34A 100%)`
                  : !isSpecial && draft.theme.keyStyle.useGradient
                  ? `linear-gradient(${draft.theme.keyStyle.gradientAngle ?? 165}deg, ${
                      draft.theme.keyStyle.gradientFrom || bg
                    }, ${draft.theme.keyStyle.gradientTo || bg})`
                  : undefined;

                const fg = isEnter
                  ? '#FFFFFF'
                  : isSpecial
                  ? draft.theme.specialKeyTextColor
                  : currentTextColor;

                const depth = shapePatch.extraDepthPx ?? draft.theme.keyStyle.keyDepth3dPx ?? 2;

                return (
                  <button
                    key={key.id}
                    type="button"
                    onClick={() => triggerPreviewKeyTap(key)}
                    style={{
                      flex: `${key.width ?? 1} 1 0%`,
                      height: `${previewRowHeightPx}px`,
                      backgroundColor: backgroundCss ? undefined : bg,
                      backgroundImage: backgroundCss,
                      color: fg,
                      fontFamily: resolvedFontFamily,
                      fontSize: `${isSpace ? Math.max(12, draft.fontSizePx - 1) : draft.fontSizePx}px`,
                      fontWeight: draft.theme.keyStyle.fontWeight ?? 700,
                      borderRadius: shapePatch.borderRadius,
                      clipPath: shapePatch.clipPath,
                      border:
                        shapePatch.borderOverride ||
                        `${draft.theme.keyStyle.borderWidth ?? 1}px solid ${
                          draft.theme.keyStyle.borderColor || 'rgba(147, 197, 253, 0.55)'
                        }`,
                      boxShadow: depth
                        ? `0 ${depth}px 0 ${
                            draft.theme.keyStyle.keyDepthColor || '#0F172A'
                          }, 0 4px 10px rgba(15, 23, 42, 0.35)`
                        : '0 2px 6px rgba(15, 23, 42, 0.35)',
                    }}
                    className={`relative flex items-center justify-center px-0.5 leading-none transition-transform overflow-visible select-none ${
                      isPressed ? activeAnimOption.cssAnimClass : ''
                    }`}
                  >
                    {key.role === 'lang' ? (
                      <Globe className="w-4 h-4" />
                    ) : key.role === 'backspace' ? (
                      <Delete className="w-4 h-4" />
                    ) : (
                      <span className="truncate">
                        {isSpace
                          ? activeLayout.languageTag === 'bn'
                            ? 'বাংলা'
                            : activeLayout.name
                          : key.label}
                      </span>
                    )}
                    {isPressed && draft.pressEffect !== 'none' && (
                      <KeyPressBurstOverlay
                        effect={draft.pressEffect}
                        nonce={burstNonce}
                        accentColor={currentKeyColor}
                        glow01={0.8}
                        sizeScale={1}
                        particleCount={6}
                        borderRadius={shapePatch.borderRadius}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 5 Sub-Tabs Navigation Bar */}
      <div
        role="tablist"
        aria-label="Theme Generator customization sections"
        className="mx-2.5 sm:mx-4 mt-3 rounded-2xl bg-[#131D4E]/95 border border-indigo-400/30 p-1 grid grid-cols-5 gap-1 shadow-inner"
      >
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-[48px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-700 text-white shadow-[0_4px_14px_rgba(139,92,246,0.5)] border border-purple-300/60 font-bold'
                  : 'text-slate-200 hover:text-white hover:bg-white/10 font-medium'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-[11px] leading-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab Content Workspace */}
      <div className="px-3 sm:px-5 py-3.5 space-y-3.5">
        {activeSubTab === 'keys' && (
          <div className="space-y-3">
            {/* Key Shape Row */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-[11px] sm:text-[13px] font-semibold text-slate-100 w-20 sm:w-28 shrink-0 whitespace-nowrap">
                Key Shape :
              </span>
              <div className="flex-1 grid grid-cols-3 gap-1.5 sm:gap-2">
                {(
                  [
                    { id: 'rounded', label: 'Rounded', glyphCls: 'rounded-[5px]' },
                    { id: 'square', label: 'Square', glyphCls: 'rounded-[2px]' },
                    { id: 'arch', label: 'Arch', glyphCls: 'rounded-t-full rounded-b-[2px]' },
                  ] as const
                ).map((shape) => {
                  const active = draft.shapeMode === shape.id;
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => handleSelectShape(shape.id)}
                      className={`min-h-[38px] sm:min-h-[40px] px-1.5 sm:px-2 py-1 rounded-xl flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold border transition-all whitespace-nowrap ${
                        active
                          ? 'bg-gradient-to-b from-sky-500/40 to-blue-600/40 border-sky-400 text-white shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                          : 'bg-[#19245A]/80 border-indigo-400/25 text-slate-200 hover:bg-[#223072]'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3 sm:w-4 sm:h-3.5 bg-white inline-block shrink-0 ${shape.glyphCls}`}
                        aria-hidden="true"
                      />
                      <span>{shape.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key Color Row */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-[11px] sm:text-[13px] font-semibold text-slate-100 w-20 sm:w-28 shrink-0 whitespace-nowrap">
                Key Color :
              </span>
              <div className="flex-1 grid grid-cols-7 gap-1.5">
                {GENERATOR_KEY_COLORS.map((swatch) => {
                  const selected = currentKeyColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => handleSelectKeyColor(swatch.hex)}
                      aria-label={`Key color ${swatch.label}`}
                      style={{ backgroundColor: swatch.hex }}
                      className={`w-full h-7 sm:h-9 rounded-lg transition-transform hover:scale-105 ${
                        selected
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#10183E] shadow-[0_0_10px_rgba(255,255,255,0.65)]'
                          : 'border border-white/25'
                      }`}
                    />
                  );
                })}

                <label
                  title="Custom key color"
                  className="relative w-full h-7 sm:h-9 rounded-lg border border-white/45 overflow-hidden cursor-pointer flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
                  style={{
                    background:
                      'conic-gradient(from 0deg, #EF4444, #F59E0B, #22C55E, #06B6D4, #3B82F6, #A855F7, #EF4444)',
                  }}
                >
                  <input
                    type="color"
                    aria-label="Custom key color"
                    value={currentKeyColor}
                    onChange={(e) => handleSelectKeyColor(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </label>
              </div>
            </div>

            {/* Text Color Row */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-[11px] sm:text-[13px] font-semibold text-slate-100 w-20 sm:w-28 shrink-0 whitespace-nowrap">
                Text Color :
              </span>
              <div className="flex-1 grid grid-cols-7 gap-1.5">
                {GENERATOR_TEXT_COLORS.map((swatch) => {
                  const selected = currentTextColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => handleSelectTextColor(swatch.hex)}
                      aria-label={`Text color ${swatch.label}`}
                      style={{ backgroundColor: swatch.hex }}
                      className={`w-full h-7 sm:h-9 rounded-lg transition-transform hover:scale-105 ${
                        selected
                          ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-[#10183E] shadow-[0_0_10px_rgba(56,189,248,0.65)]'
                          : 'border border-white/30'
                      }`}
                    />
                  );
                })}

                <label
                  title="Custom text color"
                  className="relative w-full h-7 sm:h-9 rounded-lg bg-[#1A245B] border border-indigo-300/45 flex items-center justify-center cursor-pointer hover:bg-[#24327B] transition-colors"
                >
                  <Plus className="w-4 h-4 text-white pointer-events-none" />
                  <input
                    type="color"
                    aria-label="Custom text color"
                    value={currentTextColor}
                    onChange={(e) => handleSelectTextColor(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </label>
              </div>
            </div>

            {/* Background Preview Strip Row */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-[11px] sm:text-[13px] font-semibold text-slate-100 w-20 sm:w-28 shrink-0 whitespace-nowrap">
                Background :
              </span>
              <div className="flex-1 flex items-center gap-2">
                <div
                  style={bgPreviewStyle}
                  className="flex-1 h-7 sm:h-8 rounded-xl border border-white/35 shadow-inner"
                  aria-label="Current background preview"
                />
                <button
                  type="button"
                  onClick={() => setActiveSubTab('background')}
                  className="min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 py-1 rounded-xl bg-[#1A255C] hover:bg-[#23327A] border border-indigo-300/40 text-xs font-bold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-sky-300" />
                  Change
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-indigo-400/20 my-1" />

            {/* 4 Sliders with Stepper Readouts */}
            <div className="space-y-2.5">
              <SliderStepperRow
                id="gen-key-height"
                label="Key Height"
                value={draft.heightPercent}
                min={75}
                max={140}
                unit="%"
                icon={<span className="text-xs font-serif font-bold">I</span>}
                onChange={(val) => {
                  setPreviewApplied(false);
                  setDraft((prev) => ({ ...prev, heightPercent: val }));
                }}
              />
              <SliderStepperRow
                id="gen-horizontal-gap"
                label="Horizontal Gap"
                value={draft.horizontalGapPx}
                min={0}
                max={16}
                unit="px"
                icon={<MoveHorizontal className="w-4 h-4" />}
                onChange={(val) => {
                  setPreviewApplied(false);
                  setDraft((prev) => ({ ...prev, horizontalGapPx: val }));
                }}
              />
              <SliderStepperRow
                id="gen-vertical-gap"
                label="Vertical Gap"
                value={draft.verticalGapPx}
                min={0}
                max={16}
                unit="px"
                icon={<ArrowUpDown className="w-4 h-4" />}
                onChange={(val) => {
                  setPreviewApplied(false);
                  setDraft((prev) => ({ ...prev, verticalGapPx: val }));
                }}
              />
              <SliderStepperRow
                id="gen-font-size"
                label="Font Size"
                value={draft.fontSizePx}
                min={12}
                max={24}
                unit="sp"
                icon={<span className="text-[11px] font-bold">Aa</span>}
                onChange={(val) => {
                  setPreviewApplied(false);
                  setDraft((prev) => ({
                    ...prev,
                    fontSizePx: val,
                    theme: applyFontSizeToTheme(prev.theme, val),
                  }));
                }}
              />
            </div>

            {/* Key Press Animation + Animated Preview Tile */}
            <div className="pt-1 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-1 min-w-[210px]">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                <label
                  htmlFor="gen-press-animation"
                  className="text-xs sm:text-[13px] font-semibold text-slate-100 whitespace-nowrap"
                >
                  Key Press Animation :
                </label>
                <select
                  id="gen-press-animation"
                  value={draft.animationId}
                  onChange={(e) => handleSelectAnimation(e.target.value)}
                  className="flex-1 min-w-[110px] min-h-[36px] rounded-xl bg-[#1A255C] border border-indigo-300/40 px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                >
                  {GENERATOR_ANIMATION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-[#10183E] text-white">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Animated Cosmic Key Preview Tile */}
              <button
                type="button"
                onClick={() => setDemoAnimNonce((n) => n + 1)}
                aria-label="Replay key press animation preview"
                className="relative w-32 sm:w-36 h-12 rounded-2xl border border-sky-300/45 bg-gradient-to-r from-[#0F2C5C] via-[#1B4A8B] to-[#0E316A] flex items-center justify-center overflow-hidden shadow-[0_6px_18px_rgba(14,165,233,0.3)] shrink-0 group"
              >
                <span className="absolute left-3 top-2 text-sky-200 text-xs animate-pulse" aria-hidden="true">
                  ✦
                </span>
                <span className="absolute right-3 bottom-2 text-cyan-200 text-xs animate-pulse" aria-hidden="true">
                  ✦
                </span>
                <span
                  key={demoAnimNonce}
                  style={{
                    backgroundColor: currentKeyColor,
                    color: currentTextColor,
                    borderRadius:
                      draft.shapeMode === 'square'
                        ? '4px'
                        : draft.shapeMode === 'arch'
                        ? '14px 14px 4px 4px'
                        : '10px',
                    fontFamily: resolvedFontFamily,
                  }}
                  className={`relative w-10 h-9 flex items-center justify-center text-base font-extrabold border border-sky-200/75 shadow-[0_3px_10px_rgba(37,99,235,0.6)] ${activeAnimOption.cssAnimClass}`}
                >
                  ক
                  {draft.pressEffect !== 'none' && demoAnimNonce > 0 && (
                    <KeyPressBurstOverlay
                      effect={draft.pressEffect}
                      nonce={demoAnimNonce}
                      accentColor={currentKeyColor}
                      glow01={0.85}
                      sizeScale={1}
                      particleCount={6}
                    />
                  )}
                </span>
              </button>
            </div>
          </div>
        )}

        {activeSubTab === 'background' && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-white">
                Background Style & Cosmic Presets
              </span>
              <input
                ref={bgUploadInputRef}
                type="file"
                accept="image/*"
                onChange={handleBackgroundFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => bgUploadInputRef.current?.click()}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/50 text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Photo / GIF
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {GENERATOR_BG_PRESETS.map((preset) => {
                const isSelected =
                  draft.theme.defaultBackground.type === preset.config.type &&
                  draft.theme.defaultBackground.gradientFrom === preset.config.gradientFrom &&
                  draft.theme.defaultBackground.gradientTo === preset.config.gradientTo;
                const swatchBg =
                  preset.config.type === 'solid'
                    ? { backgroundColor: preset.config.solidColor }
                    : {
                        background: `linear-gradient(${preset.config.gradientAngle}deg, ${preset.config.gradientFrom}, ${preset.config.gradientTo})`,
                      };
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateTheme((t) => ({
                        ...t,
                        defaultBackground: { ...preset.config },
                      }))
                    }
                    className={`rounded-xl p-1.5 border text-left transition-all ${
                      isSelected
                        ? 'border-sky-400 bg-sky-500/20 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                        : 'border-indigo-400/30 bg-[#152052] hover:bg-[#1E2B6B]'
                    }`}
                  >
                    <div style={swatchBg} className="w-full h-9 rounded-lg border border-white/25 mb-1" />
                    <span className="text-[10px] font-semibold text-slate-100 block truncate">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-[#121B47]/80 p-3 rounded-2xl border border-indigo-400/25">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Gradient Start</span>
                <input
                  type="color"
                  value={normalizeHex(draft.theme.defaultBackground.gradientFrom, '#06B6D4')}
                  onChange={(e) =>
                    updateTheme((t) => ({
                      ...t,
                      defaultBackground: {
                        ...t.defaultBackground,
                        type: 'gradient',
                        gradientFrom: e.target.value,
                      },
                    }))
                  }
                  className="w-9 h-7 rounded border border-white/30 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Gradient End</span>
                <input
                  type="color"
                  value={normalizeHex(draft.theme.defaultBackground.gradientTo, '#7C3AED')}
                  onChange={(e) =>
                    updateTheme((t) => ({
                      ...t,
                      defaultBackground: {
                        ...t.defaultBackground,
                        type: 'gradient',
                        gradientTo: e.target.value,
                      },
                    }))
                  }
                  className="w-9 h-7 rounded border border-white/30 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Angle ({draft.theme.defaultBackground.gradientAngle}°)</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={draft.theme.defaultBackground.gradientAngle}
                  onChange={(e) =>
                    updateTheme((t) => ({
                      ...t,
                      defaultBackground: {
                        ...t.defaultBackground,
                        gradientAngle: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-24 accent-sky-400 cursor-pointer"
                />
              </label>
            </div>
          </div>
        )}

        {activeSubTab === 'toolbar' && (
          <div className="space-y-3">
            <div>
              <span className="text-xs font-bold text-slate-100 block mb-2">
                Toolbar Top Shape
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {TOP_SHAPE_CHOICES.map((choice) => {
                  const selected = draft.topShape === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => {
                        setPreviewApplied(false);
                        setDraft((prev) => ({
                          ...prev,
                          topShape: choice.id,
                          theme: { ...prev.theme, recommendedTopShape: choice.id },
                        }));
                      }}
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        selected
                          ? 'bg-sky-500/30 border-sky-400 text-white'
                          : 'bg-[#172258] border-indigo-400/30 text-slate-200 hover:bg-[#1F2E73]'
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-[#121B47]/80 p-3 rounded-2xl border border-indigo-400/25">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Toolbar Background</span>
                <input
                  type="color"
                  value={normalizeHex(draft.theme.suggestionBar.backgroundColor, '#1E1B4B')}
                  onChange={(e) =>
                    updateTheme((t) => ({
                      ...t,
                      suggestionBar: {
                        ...t.suggestionBar,
                        backgroundColor: e.target.value,
                      },
                    }))
                  }
                  className="w-9 h-7 rounded border border-white/30 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Toolbar Icon Style</span>
                <select
                  value={draft.theme.suggestionBar.iconStyle}
                  onChange={(e) =>
                    updateTheme((t) =>
                      applyIconStyleToTheme(t, e.target.value as SuggestionIconStyle)
                    )
                  }
                  className="rounded-lg bg-[#1A255C] border border-indigo-300/40 px-2 py-1 text-xs font-bold text-white"
                >
                  {ICON_STYLE_CHOICES.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-[#10183E]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Animated Outline Glow</span>
                <input
                  type="checkbox"
                  checked={draft.toolbarOutlineEnabled}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      toolbarOutlineEnabled: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-sky-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Outline Pattern</span>
                <select
                  value={draft.toolbarOutlineStyle}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      toolbarOutlineStyle: e.target.value as ToolbarOutlineStyle,
                    }))
                  }
                  className="rounded-lg bg-[#1A255C] border border-indigo-300/40 px-2 py-1 text-xs font-bold text-white"
                >
                  {OUTLINE_STYLE_CHOICES.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-[#10183E]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}

        {activeSubTab === 'font' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-white">
                Keyboard Typography & Custom Fonts
              </span>
              <input
                ref={fontUploadInputRef}
                type="file"
                accept=".ttf,.otf,.woff,.woff2,.zip"
                onChange={handleFontFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fontUploadInputRef.current?.click()}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-violet-500/30 hover:bg-violet-500/45 border border-violet-300/50 text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload .TTF / .OTF
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-[#121B47]/80 p-3 rounded-2xl border border-indigo-400/25">
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-100">
                <span>Key Font Family</span>
                <select
                  value={
                    draft.theme.keyStyle.customFontId
                      ? `custom:${draft.theme.keyStyle.customFontId}`
                      : draft.theme.keyStyle.fontFamily || ''
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('custom:')) {
                      const id = val.slice(7);
                      const asset = (state.customFonts ?? []).find((f) => f.id === id);
                      updateTheme((t) => ({
                        ...t,
                        keyStyle: {
                          ...t.keyStyle,
                          customFontId: id,
                          customFontName: asset?.name,
                          fontFamily: undefined,
                        },
                      }));
                    } else {
                      updateTheme((t) => ({
                        ...t,
                        keyStyle: {
                          ...t.keyStyle,
                          customFontId: undefined,
                          customFontName: undefined,
                          fontFamily: val || undefined,
                        },
                      }));
                    }
                  }}
                  className="min-h-[38px] rounded-xl bg-[#1A255C] border border-indigo-300/40 px-2.5 py-1 text-xs font-bold text-white"
                >
                  {BUILT_IN_KEY_FONT_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value} className="bg-[#10183E]">
                      {opt.label}
                    </option>
                  ))}
                  {(state.customFonts ?? []).map((asset) => (
                    <option
                      key={asset.id}
                      value={`custom:${asset.id}`}
                      className="bg-[#10183E]"
                    >
                      Custom: {asset.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col gap-1 text-xs font-semibold text-slate-100">
                <span>Font Weight</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { weight: 500, label: 'Medium' },
                    { weight: 700, label: 'Bold' },
                    { weight: 800, label: 'Heavy' },
                  ].map((w) => {
                    const active = (draft.theme.keyStyle.fontWeight ?? 700) === w.weight;
                    return (
                      <button
                        key={w.weight}
                        type="button"
                        onClick={() =>
                          updateTheme((t) => ({
                            ...t,
                            keyStyle: { ...t.keyStyle, fontWeight: w.weight },
                          }))
                        }
                        className={`min-h-[38px] rounded-xl border text-xs font-bold transition-colors ${
                          active
                            ? 'bg-sky-500/35 border-sky-400 text-white'
                            : 'bg-[#1A255C] border-indigo-400/25 text-slate-200'
                        }`}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'effects' && (
          <div className="space-y-3 bg-[#121B47]/80 p-3 rounded-2xl border border-indigo-400/25">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>3D Key Depth ({draft.theme.keyStyle.keyDepth3dPx ?? 2}px)</span>
                <input
                  type="range"
                  min={0}
                  max={6}
                  value={draft.theme.keyStyle.keyDepth3dPx ?? 2}
                  onChange={(e) =>
                    updateTheme((t) => ({
                      ...t,
                      keyStyle: { ...t.keyStyle, keyDepth3dPx: Number(e.target.value) },
                    }))
                  }
                  className="w-28 accent-sky-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Key Border ({draft.theme.keyStyle.borderWidth ?? 1}px)</span>
                <input
                  type="range"
                  min={0}
                  max={3}
                  value={draft.theme.keyStyle.borderWidth ?? 1}
                  onChange={(e) =>
                    updateTheme((t) => ({
                      ...t,
                      keyStyle: { ...t.keyStyle, borderWidth: Number(e.target.value) },
                    }))
                  }
                  className="w-28 accent-sky-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Glossy Key Sheen</span>
                <input
                  type="checkbox"
                  checked={Boolean(draft.theme.keyStyle.glossy)}
                  onChange={(e) =>
                    updateTheme((t) => ({
                      ...t,
                      keyStyle: { ...t.keyStyle, glossy: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-sky-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                <span>Tap Sound Profile</span>
                <select
                  value={draft.soundProfile}
                  onChange={(e) => {
                    const nextProfile = e.target.value as BuiltInSoundProfile;
                    setDraft((prev) => ({ ...prev, soundProfile: nextProfile }));
                    playBuiltInSound(nextProfile, state.sound.volume);
                  }}
                  className="rounded-lg bg-[#1A255C] border border-indigo-300/40 px-2 py-1 text-xs font-bold text-white"
                >
                  {BUILTIN_SOUND_PROFILES.map((sp) => (
                    <option key={sp.id} value={sp.id} className="bg-[#10183E]">
                      {sp.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Bottom 3 Action Buttons: Reset, Save Theme, Apply */}
      <div className="px-3 sm:px-4 py-3.5 bg-[#0A0F28]/90 border-t border-indigo-400/25 grid grid-cols-3 gap-2 sm:gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[46px] px-2.5 py-2 rounded-full bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-700 border border-purple-300/60 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(124,58,237,0.45)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          Reset
        </button>

        <button
          type="button"
          onClick={() => setSaveDialogOpen(true)}
          className="min-h-[46px] px-2.5 py-2 rounded-full bg-gradient-to-b from-emerald-400 via-emerald-500 to-green-600 border border-emerald-200/70 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(16,185,129,0.45)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <Save className="w-4 h-4 shrink-0" />
          Save Theme
        </button>

        <button
          type="button"
          onClick={() => setApplyDialogOpen(true)}
          className="min-h-[46px] px-2.5 py-2 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border border-amber-100/80 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(245,158,11,0.45)] hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <Check className="w-4 h-4 stroke-[3] shrink-0" />
          Apply
        </button>
      </div>

      {/* Preview Modal */}
      <CompactKeyboardPreviewModal
        open={previewModalOpen}
        theme={draft.theme}
        alreadyApplied={previewApplied}
        state={state}
        activePreviewLayoutId={activePreviewLayoutId}
        onApply={() => {
          setPreviewModalOpen(false);
          setApplyDialogOpen(true);
        }}
        onClose={() => setPreviewModalOpen(false)}
      />

      {/* Save As Dialog */}
      <ThemeSaveAsDialog
        isOpen={saveDialogOpen}
        onClose={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSaveAs}
        layouts={state.layouts}
        initialName={draft.theme.name}
      />

      {/* Apply Dialog */}
      <ThemeApplyDialog
        isOpen={applyDialogOpen}
        onClose={() => setApplyDialogOpen(false)}
        onConfirm={handleConfirmApply}
        layouts={state.layouts}
        theme={draft.theme}
      />
    </div>
  );
};

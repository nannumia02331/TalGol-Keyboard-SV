import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Eraser,
  Grid,
  Home,
  ListOrdered,
  Mic,
  Palette,
  PenTool,
  Phone,
  RotateCcw,
  Smile,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import {
  EditPad2Svg,
  Numpad2BanglaSvg,
  NumpadGridSvg,
  ResizeKeyboardSvg,
  SymbolExtendedSvg,
  SymbolPrimarySvg,
} from '../SuggestionBarIcons';
import { DEFAULT_SUGGESTION_TOOL_ORDER } from '../../data/defaultData';
import { EmojiFontPreset, SuggestionToolId, TalGolState } from '../../types/keyboard';
import {
  deleteFontDataFromIdb,
  getEmojiSpriteUrl,
  parseFontUploadFiles,
  registerAndInjectCustomFonts,
  resolveEmojiFontFamily,
} from '../../utils/fontManager';

interface SuggestionBarOrderAndEmojiSectionProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const TOOL_META: Record<
  SuggestionToolId,
  { label: string; desc: string; icon: React.ReactNode; badge: string }
> = {
  voice_lang: {
    label: 'Voice Language',
    desc: 'Switch Bangla/English voice recognition language',
    icon: <span className="text-[10px] font-bold">BN</span>,
    badge: 'bg-sky-50 text-sky-700',
  },
  voice_mic: {
    label: 'Voice Input Mic',
    desc: 'Start / stop speech-to-text microphone',
    icon: <Mic className="w-3.5 h-3.5" />,
    badge: 'bg-emerald-50 text-emerald-700',
  },
  voice_eraser: {
    label: 'Voice Text Eraser',
    desc: 'Erase only newly voice-dictated text',
    icon: <Eraser className="w-3.5 h-3.5" />,
    badge: 'bg-rose-50 text-rose-700',
  },
  emoji: {
    label: 'Emoji Panel',
    desc: 'Open full categorized emoji picker',
    icon: <Smile className="w-3.5 h-3.5" />,
    badge: 'bg-amber-50 text-amber-700',
  },
  clipboard: {
    label: 'Clipboard Manager',
    desc: 'View & paste copied clipboard history',
    icon: <ClipboardList className="w-3.5 h-3.5" />,
    badge: 'bg-indigo-50 text-indigo-700',
  },
  numpad: {
    label: 'Numpad Layout',
    desc: 'Switch to number pad layout',
    icon: <NumpadGridSvg className="w-4 h-4" />,
    badge: 'bg-sky-50 text-sky-700',
  },
  numpad2: {
    label: 'Numpad2 Layout',
    desc: 'Switch to Bangla Numpad (Numpad2)',
    icon: <Numpad2BanglaSvg className="w-4 h-4" />,
    badge: 'bg-emerald-50 text-emerald-700',
  },
  symbol: {
    label: 'Symbol Layout',
    desc: 'Switch to primary Symbol layout',
    icon: <SymbolPrimarySvg className="w-4 h-4" />,
    badge: 'bg-amber-50 text-amber-800',
  },
  symbol2: {
    label: 'Symbol2 Layout',
    desc: 'Switch to extended Math & Symbol2',
    icon: <SymbolExtendedSvg className="w-4 h-4" />,
    badge: 'bg-fuchsia-50 text-fuchsia-700',
  },
  phone: {
    label: 'Phone Layout',
    desc: 'Switch to Phone Dialpad layout',
    icon: <Phone className="w-3.5 h-3.5" />,
    badge: 'bg-sky-50 text-sky-700',
  },
  themes: {
    label: 'Quick Themes',
    desc: 'Open live keyboard theme switcher',
    icon: <Palette className="w-3.5 h-3.5" />,
    badge: 'bg-pink-50 text-pink-700',
  },
  calculator: {
    label: 'Calculator',
    desc: 'Open live calculator & math keyboard',
    icon: <Calculator className="w-3.5 h-3.5" />,
    badge: 'bg-teal-50 text-teal-700',
  },
  edit: {
    label: 'Text Edit Pad',
    desc: 'Cursor, copy, paste & select pad',
    icon: <PenTool className="w-3.5 h-3.5" />,
    badge: 'bg-violet-50 text-violet-700',
  },
  edit2: {
    label: 'Text Edit Pad2',
    desc: 'Switch to secondary Edit2 text pad layout',
    icon: <EditPad2Svg className="w-4 h-4" />,
    badge: 'bg-purple-50 text-purple-700',
  },
  layout_picker: {
    label: 'Layout Picker',
    desc: 'Pick among saved custom layouts',
    icon: <Grid className="w-3.5 h-3.5" />,
    badge: 'bg-cyan-50 text-cyan-700',
  },
  shortcuts: {
    label: 'Text Shortcuts',
    desc: 'Insert saved text expansions',
    icon: <Zap className="w-3.5 h-3.5" />,
    badge: 'bg-orange-50 text-orange-700',
  },
  resize: {
    label: 'Resize Keyboard',
    desc: 'Adjust keyboard height, width & font size',
    icon: <ResizeKeyboardSvg className="w-4 h-4" />,
    badge: 'bg-teal-50 text-teal-700',
  },
  home: {
    label: 'App Home Menu',
    desc: 'Return to TalGol Studio settings',
    icon: <Home className="w-3.5 h-3.5" />,
    badge: 'bg-slate-100 text-slate-800',
  },
};

const EMOJI_PRESETS: Array<{
  id: Exclude<EmojiFontPreset, 'custom'>;
  title: string;
  subtitle: string;
}> = [
  { id: 'system', title: 'System Emoji', subtitle: 'Android / System default emoji font' },
  { id: 'noto_3d', title: 'Noto 3D', subtitle: '3D glossy Google Noto animated look' },
  { id: 'openmoji', title: 'OpenMoji', subtitle: 'Clean open-source outline vector emojis' },
  { id: 'noto_color', title: 'Noto Color Emoji', subtitle: 'Classic Google Noto Color font' },
];

const SAMPLE_EMOJIS = ['😀', '🥰', '🤣', '🥹', '🫶', '❤️', '🔥', '🎉', '🇧🇩', '🚀', '✨', '🦋'];

export const SuggestionBarOrderAndEmojiSection: React.FC<
  SuggestionBarOrderAndEmojiSectionProps
> = ({ state, onUpdateState }) => {
  const { settings } = state;
  const customFonts = state.customFonts ?? [];
  const currentOrder = settings.suggestionToolOrder?.length
    ? settings.suggestionToolOrder
    : DEFAULT_SUGGESTION_TOOL_ORDER;

  const emojiFontPreset = settings.emojiFontPreset ?? 'system';
  const customEmojiFontId = settings.customEmojiFontId ?? '';

  const emojiFontFileRef = useRef<HTMLInputElement | null>(null);
  const [fontNotice, setFontNotice] = useState<string | null>(null);
  const [failedSprites, setFailedSprites] = useState<Record<string, boolean>>({});
  const [orderOpen, setOrderOpen] = useState(false);
  const [emojiFontOpen, setEmojiFontOpen] = useState(false);

  const moveTool = (idx: number, delta: -1 | 1) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= currentOrder.length) return;
    const next = [...currentOrder];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, suggestionToolOrder: next },
    }));
  };

  const resetOrder = () => {
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, suggestionToolOrder: DEFAULT_SUGGESTION_TOOL_ORDER },
    }));
  };

  const handleEmojiFontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const parsed = await parseFontUploadFiles(files);
      if (parsed.length === 0) {
        setFontNotice('ফন্ট ফাইল (.ttf, .otf, .woff, .zip) পাওয়া যায়নি');
        return;
      }
      const nextFonts = [...customFonts, ...parsed];
      await registerAndInjectCustomFonts(nextFonts);
      onUpdateState((prev) => ({
        ...prev,
        customFonts: [...(prev.customFonts ?? []), ...parsed],
        settings: {
          ...prev.settings,
          emojiFontPreset: 'custom',
          customEmojiFontId: parsed[0].id,
        },
      }));
      setFontNotice(`${parsed.length}টি ফন্ট ইমপোর্ট ও ইমোজি ফন্ট হিসেবে সেট হয়েছে`);
    } catch {
      setFontNotice('ফন্ট ফাইল পড়তে সমস্যা হয়েছে');
    } finally {
      e.target.value = '';
    }
  };

  const resolvedPreviewFont = resolveEmojiFontFamily(
    emojiFontPreset,
    customEmojiFontId,
    customFonts
  );

  return (
    <>
      {/* 1. Suggestion Bar Icon Ordering */}
      <div className="bg-cyan-50/45 border border-cyan-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => setOrderOpen((v) => !v)}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-cyan-50/90 to-white hover:bg-cyan-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ListOrdered className="w-5 h-5" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Suggestion Bar Icon Order
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-cyan-200/80 text-cyan-800 text-[11px] font-semibold shrink-0">
            <span>{orderOpen ? 'Hide' : 'Show'}</span>
            {orderOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {orderOpen && (
          <div className="p-4 sm:p-6 border-t border-cyan-100 bg-white/75 space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetOrder}
                className="px-2 py-0.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Default Order
              </button>
            </div>

            {/* Live Left-to-Right Order Preview Strip */}
            <div className="rounded-xl bg-slate-900 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {currentOrder.map((toolId) => {
                const meta = TOOL_META[toolId];
                return (
                  <div
                    key={toolId}
                    className="w-7 h-7 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0"
                    title={meta.label}
                  >
                    {meta.icon}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentOrder.map((toolId, idx) => {
                const meta = TOOL_META[toolId];
                return (
                  <div
                    key={toolId}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[11px] font-mono-tabular font-bold text-slate-400 w-4 shrink-0">
                        {idx + 1}
                      </span>
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${meta.badge}`}
                      >
                        {meta.icon}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 truncate">{meta.label}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveTool(idx, -1)}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700"
                        title="Move earlier"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === currentOrder.length - 1}
                        onClick={() => moveTool(idx, 1)}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700"
                        title="Move later"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Emoji Font Selector & Custom Font Importer */}
      <div className="bg-fuchsia-50/45 border border-fuchsia-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => setEmojiFontOpen((v) => !v)}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-fuchsia-50/90 to-white hover:bg-fuchsia-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Smile className="w-5 h-5" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Emoji Font &amp; Style
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-fuchsia-200/80 text-fuchsia-800 text-[11px] font-semibold shrink-0">
            <span>{emojiFontOpen ? 'Hide' : 'Show'}</span>
            {emojiFontOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {emojiFontOpen && (
          <div className="p-4 sm:p-6 border-t border-fuchsia-100 bg-white/75 space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => emojiFontFileRef.current?.click()}
                className="px-2 py-0.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                Add Font (.ttf / .otf / .zip)
              </button>
              <input
                ref={emojiFontFileRef}
                type="file"
                accept=".ttf,.otf,.woff,.woff2,.zip"
                multiple
                onChange={handleEmojiFontUpload}
                className="hidden"
              />
            </div>

        {fontNotice && (
          <div className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            <span>{fontNotice}</span>
            <button
              type="button"
              onClick={() => setFontNotice(null)}
              className="text-teal-700 font-bold px-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Preset Emoji Style Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {EMOJI_PRESETS.map((preset) => {
            const active = emojiFontPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setFailedSprites({});
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, emojiFontPreset: preset.id },
                  }));
                }}
                className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                  active
                    ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-500/30'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 truncate">{preset.title}</div>
                {active && (
                  <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Uploaded Custom Font Files */}
        {customFonts.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">
              Imported Custom Font Files ({customFonts.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {customFonts.map((font) => {
                const isUsedForEmoji =
                  emojiFontPreset === 'custom' && customEmojiFontId === font.id;
                return (
                  <div
                    key={font.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${
                      isUsedForEmoji
                        ? 'border-teal-600 bg-teal-50/70'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          settings: {
                            ...prev.settings,
                            emojiFontPreset: 'custom',
                            customEmojiFontId: font.id,
                          },
                        }))
                      }
                      className="flex-1 min-w-0 text-left"
                    >
                      <div className="text-xs font-bold text-slate-900 truncate">{font.name}</div>
                      <div className="text-[10px] text-slate-500 uppercase truncate">
                        .{font.format} · {font.fileName}
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      {isUsedForEmoji && (
                        <span className="text-[10px] font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded">
                          Active
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteFontDataFromIdb(font.id);
                          onUpdateState((prev) => {
                            const remaining = (prev.customFonts ?? []).filter(
                              (f) => f.id !== font.id
                            );
                            const wasSelected = prev.settings.customEmojiFontId === font.id;
                            return {
                              ...prev,
                              customFonts: remaining,
                              settings: {
                                ...prev.settings,
                                emojiFontPreset: wasSelected
                                  ? 'system'
                                  : prev.settings.emojiFontPreset,
                                customEmojiFontId: wasSelected
                                  ? ''
                                  : prev.settings.customEmojiFontId,
                              },
                            };
                          });
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                        title="Remove custom font"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Live Emoji Style Preview */}
        <div className="rounded-xl bg-slate-900 p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span>Live Emoji Font Preview</span>
            <span className="font-semibold text-teal-300">
              {emojiFontPreset === 'custom'
                ? customFonts.find((f) => f.id === customEmojiFontId)?.name || 'Custom Font'
                : EMOJI_PRESETS.find((p) => p.id === emojiFontPreset)?.title}
            </span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {SAMPLE_EMOJIS.map((em) => {
              const spriteUrl = getEmojiSpriteUrl(em, emojiFontPreset);
              const showImg = spriteUrl && !failedSprites[`${emojiFontPreset}:${em}`];
              return (
                <div
                  key={em}
                  className="h-10 rounded-lg bg-white/10 flex items-center justify-center text-2xl select-none"
                  style={{
                    fontFamily: resolvedPreviewFont,
                    filter:
                      emojiFontPreset === 'noto_3d'
                        ? 'drop-shadow(0 2px 3px rgba(0,0,0,0.45)) saturate(1.15)'
                        : undefined,
                  }}
                >
                  {showImg ? (
                    <img
                      src={spriteUrl}
                      alt={em}
                      loading="lazy"
                      className="w-7 h-7 object-contain"
                      onError={() =>
                        setFailedSprites((prev) => ({
                          ...prev,
                          [`${emojiFontPreset}:${em}`]: true,
                        }))
                      }
                    />
                  ) : (
                    em
                  )}
                </div>
              );
            })}
          </div>
        </div>
          </div>
        )}
      </div>
    </>
  );
};

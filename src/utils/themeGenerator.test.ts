import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_TALGOL_STATE } from '../data/defaultData';
import {
  applyFontSizeToTheme,
  applyKeyColorToTheme,
  applyShapePresetToTheme,
  applyTextColorToTheme,
  commitGeneratorDraftApply,
  commitGeneratorDraftSaveAs,
  createDefaultGeneratorDraft,
  heightPercentToRowHeightPx,
  mixHexColors,
  rowHeightPxToPercent,
} from './themeGenerator';

test('default generator draft matches initial studio defaults', () => {
  const draft = createDefaultGeneratorDraft();
  assert.equal(draft.shapeMode, 'rounded');
  assert.equal(draft.heightPercent, 100);
  assert.equal(draft.horizontalGapPx, 8);
  assert.equal(draft.verticalGapPx, 8);
  assert.equal(draft.fontSizePx, 16);
  assert.equal(draft.animationId, 'bounce');
  assert.equal(draft.theme.keyStyle.backgroundColor, '#1D63FF');
  assert.equal(draft.theme.keyStyle.textColor, '#FFFFFF');
});

test('shape presets map Rounded, Square, and Arch to corresponding KeyShapeType and radius', () => {
  const draft = createDefaultGeneratorDraft();
  const squareTheme = applyShapePresetToTheme(draft.theme, 'square');
  assert.equal(squareTheme.keyShape, 'rectangle');
  assert.equal(squareTheme.keyStyle.cornerRadius, 3);

  const archTheme = applyShapePresetToTheme(draft.theme, 'arch');
  assert.equal(archTheme.keyShape, 'wave_arch');
  assert.equal(archTheme.keyStyle.cornerRadius, 12);

  const roundedTheme = applyShapePresetToTheme(squareTheme, 'rounded');
  assert.equal(roundedTheme.keyShape, 'standard');
  assert.equal(roundedTheme.keyStyle.cornerRadius, 9);
});

test('color harmonization updates keyStyle gradient, border, special keys, and text color', () => {
  const draft = createDefaultGeneratorDraft();
  const colored = applyKeyColorToTheme(draft.theme, '#EC4899');
  assert.equal(colored.keyStyle.backgroundColor, '#EC4899');
  assert.equal(colored.keyStyle.useGradient, true);
  assert.notEqual(colored.keyStyle.gradientFrom, colored.keyStyle.gradientTo);
  assert.notEqual(colored.specialKeyBgColor, draft.theme.specialKeyBgColor);

  const textUpdated = applyTextColorToTheme(colored, '#FACC15');
  assert.equal(textUpdated.keyStyle.textColor, '#FACC15');
  assert.equal(textUpdated.specialKeyTextColor, '#FACC15');

  assert.equal(mixHexColors('#000000', '#FFFFFF', 0), '#000000');
  assert.equal(mixHexColors('#000000', '#FFFFFF', 1), '#FFFFFF');
});

test('height percentage and font size conversions clamp safely', () => {
  assert.equal(heightPercentToRowHeightPx(100), 48);
  assert.equal(heightPercentToRowHeightPx(50), 36);
  assert.equal(heightPercentToRowHeightPx(200), 67);
  assert.equal(rowHeightPxToPercent(48), 100);

  const draft = createDefaultGeneratorDraft();
  const sized = applyFontSizeToTheme(draft.theme, 28);
  assert.equal(sized.keyStyle.fontSize, 24);
});

test('commitGeneratorDraftSaveAs and commitGeneratorDraftApply update themes, layout map, size, and effect', () => {
  let draft = createDefaultGeneratorDraft();
  draft = {
    ...draft,
    theme: applyKeyColorToTheme(applyShapePresetToTheme(draft.theme, 'arch'), '#22C55E'),
    heightPercent: 120,
    horizontalGapPx: 10,
    verticalGapPx: 12,
    fontSizePx: 19,
    animationId: 'jelly',
    pressAnimation: 'jelly',
    pressEffect: 'jelly_bounce',
  };

  const saved = commitGeneratorDraftSaveAs(
    INITIAL_TALGOL_STATE,
    draft,
    'Neon Emerald Gen',
    'single',
    ['layout-bn-talgol'],
    'theme-gen-saved-1'
  );
  assert.equal(saved.createdTheme.id, 'theme-gen-saved-1');
  assert.equal(saved.createdTheme.name, 'Neon Emerald Gen');
  assert.equal(saved.nextState.settings.layoutThemeMap?.['layout-bn-talgol'], 'theme-gen-saved-1');
  assert.ok(saved.nextState.themes.some((t) => t.id === 'theme-gen-saved-1'));

  const applied = commitGeneratorDraftApply(
    saved.nextState,
    draft,
    'all',
    [],
    'theme-gen-applied-1'
  );
  assert.equal(applied.nextState.activeThemeId, 'theme-gen-applied-1');
  assert.equal(applied.nextState.size.rowHeightPx, heightPercentToRowHeightPx(120));
  assert.equal(applied.nextState.size.horizontalGapPx, 10);
  assert.equal(applied.nextState.size.verticalGapPx, 12);
  assert.equal(applied.nextState.size.fontSizePx, 19);
  assert.equal(applied.nextState.effect.pressAnimation, 'jelly');
  assert.equal(applied.nextState.effect.pressEffect, 'jelly_bounce');
});

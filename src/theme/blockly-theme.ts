// Temas de Blockly (claro y oscuro) con la paleta plana de PsychBlocks y bloques de callback con «gorra».

import * as Blockly from 'blockly/core';
import type { EffectiveTheme } from './theme';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

function blockStyle(primary: string, extra: Record<string, unknown> = {}) {
  return {
    colourPrimary: primary,
    colourSecondary: Blockly.utils.colour.blend('#ffffff', primary, 0.25) ?? primary,
    colourTertiary: Blockly.utils.colour.blend('#000000', primary, 0.25) ?? primary,
    ...extra,
  };
}

const COMPONENTS = {
  light: {
    workspaceBackgroundColour: '#F4F3F8',
    toolboxBackgroundColour: '#FFFFFF',
    toolboxForegroundColour: '#1B1530',
    flyoutBackgroundColour: '#EAE8F2',
    flyoutForegroundColour: '#1B1530',
    flyoutOpacity: 1,
    scrollbarColour: '#9A93B8',
    scrollbarOpacity: 0.55,
    insertionMarkerColour: '#1B1530',
    insertionMarkerOpacity: 0.25,
    cursorColour: '#C24B99',
  },
  dark: {
    workspaceBackgroundColour: '#14111F',
    toolboxBackgroundColour: '#1E1A2E',
    toolboxForegroundColour: '#EDEAF7',
    flyoutBackgroundColour: '#262040',
    flyoutForegroundColour: '#EDEAF7',
    flyoutOpacity: 1,
    scrollbarColour: '#6E6890',
    scrollbarOpacity: 0.6,
    insertionMarkerColour: '#FFFFFF',
    insertionMarkerOpacity: 0.3,
    cursorColour: '#FF7BC8',
  },
} as const;

const cache = new Map<EffectiveTheme, Blockly.Theme>();

export function getBlocklyTheme(theme: EffectiveTheme): Blockly.Theme {
  const hit = cache.get(theme);
  if (hit) return hit;
  const created = Blockly.Theme.defineTheme(`psychblocks-${theme}`, {
    name: `psychblocks-${theme}`,
    base: Blockly.Themes.Classic,
    blockStyles: {
      logic_blocks: blockStyle('#5B6EE1'),
      loop_blocks: blockStyle('#2E9C7F'),
      math_blocks: blockStyle('#3A86C8'),
      text_blocks: blockStyle('#A06BD0'),
      list_blocks: blockStyle('#D1783D'),
      variable_blocks: blockStyle('#E2674A'),
      variable_dynamic_blocks: blockStyle('#E2674A'),
      procedure_blocks: blockStyle('#8B5CF6'),
      // Los callbacks llevan una «gorra» arriba: indican que son el punto de entrada del script.
      psb_callback: blockStyle('#C24B99', { hat: 'cap' }),
    },
    componentStyles: { ...COMPONENTS[theme] },
    fontStyle: { family: FONT, weight: '600', size: 11 },
  });
  cache.set(theme, created);
  return created;
}

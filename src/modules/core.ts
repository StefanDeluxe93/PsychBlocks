// Módulo «core»: bloques propios de PsychBlocks que no son llamadas a la API de Psych Engine.
//  - psb_color:        color hexadecimal con muestra visual
//  - psb_raw_lua:      una línea de Lua escrita a mano (instrucción)
//  - psb_raw_lua_expr: una expresión de Lua escrita a mano (valor)

import * as Blockly from 'blockly/core';
import { luaGenerator, Order } from 'blockly/lua';
import { t } from '../i18n';
import type { PsychModule } from './types';

const COLOUR = '#6B7A90';

/** Deja solo dígitos hexadecimales en mayúscula (máximo 8: AARRGGBB). */
export function sanitizeHex(value: string): string {
  return value.replace(/^#|^0x/i, '').replace(/[^0-9a-fA-F]/g, '').toUpperCase().slice(0, 8);
}

/** Imagen SVG (data URI) con la muestra del color; usa los últimos 6 dígitos (RRGGBB). */
function swatchUri(hex: string): string {
  const rgb = hex.length >= 6 ? hex.slice(-6) : 'CCCCCC';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18">` +
    `<rect x="1" y="1" width="16" height="16" rx="4" fill="#${rgb}" stroke="#00000066" stroke-width="1.5"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function setup(): void {
  Blockly.Blocks['psb_color'] = {
    init(this: Blockly.Block) {
      const swatch = new Blockly.FieldImage(swatchUri('FFFFFF'), 18, 18, '#', undefined, false);
      const hex = new Blockly.FieldTextInput('FFFFFF', (v: string) => {
        const clean = sanitizeHex(v);
        if (clean.length === 0) return null; // no permite dejarlo vacío
        swatch.setValue(swatchUri(clean));
        return clean;
      });
      this.appendDummyInput().appendField(swatch, 'SWATCH').appendField(hex, 'COLOR');
      this.setOutput(true, 'String');
      this.setColour(COLOUR);
      this.setTooltip(t('psb_color.tip'));
    },
    // Al cargar un proyecto guardado, el valor llega después de init(): refrescamos la muestra.
    onchange(this: Blockly.Block) {
      const hex = String(this.getFieldValue('COLOR') ?? '');
      const swatch = this.getField('SWATCH') as Blockly.FieldImage | null;
      const uri = swatchUri(hex);
      if (swatch && swatch.getValue() !== uri) swatch.setValue(uri);
    },
  };
  luaGenerator.forBlock['psb_color'] = (block) => [
    luaGenerator.quote_(String(block.getFieldValue('COLOR'))),
    Order.ATOMIC,
  ];

  Blockly.Blocks['psb_raw_lua'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField(t('psb_raw_lua.label'))
        .appendField(new Blockly.FieldTextInput(''), 'CODE');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(COLOUR);
      this.setTooltip(t('psb_raw_lua.tip'));
    },
  };
  luaGenerator.forBlock['psb_raw_lua'] = (block) => `${block.getFieldValue('CODE')}\n`;

  Blockly.Blocks['psb_raw_lua_expr'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField(t('psb_raw_lua_expr.label'))
        .appendField(new Blockly.FieldTextInput('nil'), 'CODE');
      this.setOutput(true, null);
      this.setColour(COLOUR);
      this.setTooltip(t('psb_raw_lua_expr.tip'));
    },
  };
  luaGenerator.forBlock['psb_raw_lua_expr'] = (block) => [
    String(block.getFieldValue('CODE')) || 'nil',
    Order.HIGH,
  ];
}

export const coreModule: PsychModule = {
  id: 'core',
  colour: COLOUR,
  blocks: [],
  setup,
  extraToolbox: [{ type: 'psb_color' }, { type: 'psb_raw_lua' }, { type: 'psb_raw_lua_expr' }],
  messages: {
    es: {
      'cat.core': 'Avanzado',
      'psb_color.tip': 'Color en hexadecimal: RRGGBB o AARRGGBB (por ejemplo FF0000 es rojo).',
      'psb_raw_lua.label': 'código Lua',
      'psb_raw_lua.tip': 'Escribe una línea de Lua tal cual. Úsalo solo si no existe un bloque para lo que necesitas.',
      'psb_raw_lua_expr.label': 'expresión Lua',
      'psb_raw_lua_expr.tip': 'Escribe una expresión de Lua tal cual (por ejemplo {x = 100, y = 50}).',
    },
    en: {
      'cat.core': 'Advanced',
      'psb_color.tip': 'Hexadecimal color: RRGGBB or AARRGGBB (for example FF0000 is red).',
      'psb_raw_lua.label': 'Lua code',
      'psb_raw_lua.tip': 'Write a line of Lua as is. Use it only when no block exists for what you need.',
      'psb_raw_lua_expr.label': 'Lua expression',
      'psb_raw_lua_expr.tip': 'Write a Lua expression as is (for example {x = 100, y = 50}).',
    },
  },
};

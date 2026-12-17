// Construye la caja de herramientas (categorías de la barra lateral izquierda).
// Cada bloque de la API trae «bloques sombra» con valores por defecto, así nunca queda un hueco vacío.

import type * as Blockly from 'blockly/core';
import { t } from '../i18n';
import { allModules, apiModules } from '../modules';
import { normalizeOptions } from '../modules/dsl';
import type { Arg, BlockDef, PsychModule, ValueArg } from '../modules/types';
import { argName } from './blocks';

// Tipos mínimos del formato de caja de herramientas de Blockly (JSON).
export type ToolboxItem = Record<string, unknown>;
export interface ToolboxJson {
  kind: 'categoryToolbox';
  contents: ToolboxItem[];
}

const SEP: ToolboxItem = { kind: 'sep' };

/** Bloque sombra con el valor por defecto de un argumento. */
function shadowFor(arg: ValueArg): ToolboxItem | undefined {
  const def = arg.def;
  switch (arg.type) {
    case 'String':
      return { shadow: { type: 'text', fields: { TEXT: String(def ?? '') } } };
    case 'Number':
      return { shadow: { type: 'math_number', fields: { NUM: Number(def ?? 0) } } };
    case 'Boolean':
      return { shadow: { type: 'logic_boolean', fields: { BOOL: def ? 'TRUE' : 'FALSE' } } };
    case 'Color':
      return { shadow: { type: 'psb_color', fields: { COLOR: String(def ?? 'FFFFFF') } } };
    case 'Any':
      if (def === undefined) return undefined;
      if (typeof def === 'number') return { shadow: { type: 'math_number', fields: { NUM: def } } };
      if (typeof def === 'boolean') return { shadow: { type: 'logic_boolean', fields: { BOOL: def ? 'TRUE' : 'FALSE' } } };
      return { shadow: { type: 'text', fields: { TEXT: def } } };
    case 'List':
      return undefined;
  }
}

/** Entrada de caja de herramientas (JSON de serialización de Blockly) para un bloque del DSL. */
export function toolboxBlock(def: BlockDef): ToolboxItem {
  const inputs: Record<string, ToolboxItem> = {};
  const fields: Record<string, string> = {};
  def.args.forEach((arg: Arg, i) => {
    if (arg.kind === 'value') {
      const shadow = shadowFor(arg);
      if (shadow) inputs[argName(i)] = shadow;
    } else {
      const first = normalizeOptions(arg)[0]?.value;
      fields[argName(i)] = arg.def ?? first ?? '';
    }
  });
  const item: ToolboxItem = { kind: 'block', type: def.type };
  if (Object.keys(inputs).length) item.inputs = inputs;
  if (Object.keys(fields).length) item.fields = fields;
  return item;
}

/** Contenido (con subtítulos de grupo) de la categoría de un módulo. */
export function moduleContents(mod: PsychModule): ToolboxItem[] {
  const items: ToolboxItem[] = [];
  let lastGroup: string | undefined;
  const label = (group?: string) => {
    if (group && group !== lastGroup) items.push({ kind: 'label', text: t(group) });
    lastGroup = group;
  };
  for (const def of mod.blocks) {
    label(def.group);
    items.push(toolboxBlock(def));
  }
  for (const extra of mod.extraToolbox ?? []) {
    label(extra.group);
    items.push({ kind: 'block', type: extra.type });
  }
  return items;
}

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const blk = (type: string, extra: Record<string, unknown> = {}): ToolboxItem => ({ kind: 'block', type, ...extra });

/** Categorías con los bloques estándar de Blockly (lógica, bucles, matemáticas, texto, listas...). */
function standardCategories(): ToolboxItem[] {
  return [
    {
      kind: 'category', name: t('cat.logic'), colour: '#5B6EE1',
      contents: [
        blk('controls_if'),
        blk('controls_if', { extraState: { hasElse: true } }),
        blk('logic_compare'),
        blk('logic_operation'),
        blk('logic_negate'),
        blk('logic_boolean'),
        blk('logic_null'),
        blk('logic_ternary'),
      ],
    },
    {
      kind: 'category', name: t('cat.loops'), colour: '#2E9C7F',
      contents: [
        blk('controls_repeat_ext', { inputs: { TIMES: num(10) } }),
        blk('controls_whileUntil'),
        blk('controls_for', { inputs: { FROM: num(1), TO: num(10), BY: num(1) } }),
        blk('controls_forEach'),
        blk('controls_flow_statements'),
      ],
    },
    {
      kind: 'category', name: t('cat.math'), colour: '#3A86C8',
      contents: [
        blk('math_number'),
        blk('math_arithmetic', { inputs: { A: num(1), B: num(1) } }),
        blk('math_single', { inputs: { NUM: num(9) } }),
        blk('math_trig', { inputs: { NUM: num(45) } }),
        blk('math_constant'),
        blk('math_number_property', { inputs: { NUMBER_TO_CHECK: num(0) } }),
        blk('math_round', { inputs: { NUM: num(3.1) } }),
        blk('math_on_list'),
        blk('math_modulo', { inputs: { DIVIDEND: num(64), DIVISOR: num(10) } }),
        blk('math_constrain', { inputs: { VALUE: num(50), LOW: num(1), HIGH: num(100) } }),
        blk('math_random_int', { inputs: { FROM: num(1), TO: num(100) } }),
        blk('math_random_float'),
      ],
    },
    {
      kind: 'category', name: t('cat.text'), colour: '#A06BD0',
      contents: [
        blk('text'),
        blk('text_join'),
        blk('text_length', { inputs: { VALUE: { shadow: { type: 'text', fields: { TEXT: 'abc' } } } } }),
        blk('text_isEmpty', { inputs: { VALUE: { shadow: { type: 'text', fields: { TEXT: '' } } } } }),
        blk('text_indexOf', { inputs: { VALUE: { block: { type: 'variables_get' } }, FIND: { shadow: { type: 'text', fields: { TEXT: 'abc' } } } } }),
        blk('text_charAt', { inputs: { VALUE: { block: { type: 'variables_get' } } } }),
        blk('text_getSubstring', { inputs: { STRING: { block: { type: 'variables_get' } } } }),
        blk('text_changeCase', { inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'abc' } } } } }),
        blk('text_trim', { inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'abc' } } } } }),
      ],
    },
    {
      kind: 'category', name: t('cat.lists'), colour: '#D1783D',
      contents: [
        blk('lists_create_with', { extraState: { itemCount: 0 } }),
        blk('lists_create_with'),
        blk('lists_repeat', { inputs: { NUM: num(5) } }),
        blk('lists_length'),
        blk('lists_isEmpty'),
        blk('lists_indexOf', { inputs: { VALUE: { block: { type: 'variables_get' } } } }),
        blk('lists_getIndex', { inputs: { VALUE: { block: { type: 'variables_get' } } } }),
        blk('lists_setIndex', { inputs: { LIST: { block: { type: 'variables_get' } } } }),
        blk('lists_getSublist', { inputs: { LIST: { block: { type: 'variables_get' } } } }),
        blk('lists_sort'),
        blk('lists_reverse'),
      ],
    },
    { kind: 'category', name: t('cat.variables'), colour: '#E2674A', custom: 'VARIABLE' },
    { kind: 'category', name: t('cat.functions'), colour: '#8B5CF6', custom: 'PROCEDURE' },
  ];
}

/** Caja de herramientas completa: callbacks, bloques estándar y el resto de módulos de la API. */
export interface ToolboxOptions {
  /** Añade la categoría «Buscar» al principio (la rellena el editor según lo que escriba el usuario). */
  search?: boolean;
}

export const SEARCH_CATEGORY_KEY = 'PSB_SEARCH';

export function buildToolbox(options: ToolboxOptions = {}): ToolboxJson {
  const [callbacks, ...rest] = apiModules;
  const moduleCategory = (mod: PsychModule): ToolboxItem => ({
    kind: 'category',
    name: t(`cat.${mod.id}`),
    colour: mod.colour,
    contents: moduleContents(mod),
  });
  const core = allModules.find((m) => m.id === 'core')!;
  return {
    kind: 'categoryToolbox',
    contents: [
      ...(options.search
        ? [{ kind: 'category', name: t('cat.search'), colour: '#6B7A90', custom: SEARCH_CATEGORY_KEY }, SEP]
        : []),
      moduleCategory(callbacks),
      SEP,
      ...standardCategories(),
      SEP,
      ...rest.map(moduleCategory),
      SEP,
      moduleCategory(core),
    ],
  };
}

/** Todos los bloques de la caja de herramientas, en formato de serialización (los usan los tests). */
export function allToolboxBlocks(): ToolboxItem[] {
  const out: ToolboxItem[] = [];
  const walk = (items: ToolboxItem[]) => {
    for (const it of items) {
      if (it.kind === 'block') out.push(it);
      if (Array.isArray(it.contents)) walk(it.contents as ToolboxItem[]);
    }
  };
  walk(buildToolbox().contents);
  return out;
}

/** La caja de herramientas en el tipo que espera Blockly (nuestro JSON sigue su formato documentado). */
export function buildToolboxDefinition(options: ToolboxOptions = {}): Blockly.utils.toolbox.ToolboxDefinition {
  return buildToolbox(options) as unknown as Blockly.utils.toolbox.ToolboxDefinition;
}

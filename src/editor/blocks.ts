// Traduce las definiciones declarativas (BlockDef) a bloques de Blockly y a generadores de código Lua.

import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import { luaGenerator, Order } from 'blockly/lua';
import { hasMessage, t } from '../i18n';
import { normalizeOptions, signature } from '../modules/dsl';
import type { Arg, ArgType, BlockDef, GenContext, PsychModule } from '../modules/types';

/** Nombre del campo/entrada de Blockly para el argumento número i. */
export const argName = (i: number): string => `A${i}`;

function checkFor(type: ArgType): string | undefined {
  // Color y Any aceptan cualquier bloque (texto hexadecimal, número de FlxColor, variables...)
  if (type === 'List') return 'Array';
  return type === 'String' || type === 'Number' || type === 'Boolean' ? type : undefined;
}

function argJson(arg: Arg, i: number): Record<string, unknown> {
  if (arg.kind === 'value') {
    const json: Record<string, unknown> = { type: 'input_value', name: argName(i) };
    const check = checkFor(arg.type);
    if (check) json.check = check;
    return json;
  }
  return {
    type: 'field_dropdown',
    name: argName(i),
    options: normalizeOptions(arg).map((o) => [o.labelKey ? t(o.labelKey) : o.value, o.value]),
  };
}

function tooltipFor(def: BlockDef): string {
  const tipKey = `${def.type}.tip`;
  const sig = signature(def);
  const tip = hasMessageAnyLang(tipKey) ? t(tipKey) : '';
  return [sig, tip].filter(Boolean).join('\n');
}

function hasMessageAnyLang(key: string): boolean {
  return hasMessage('es', key) || hasMessage('en', key);
}

/** JSON de definición de Blockly para un bloque del DSL. */
export function toBlockJson(def: BlockDef, colour: string): Record<string, unknown> {
  const json: Record<string, unknown> = {
    type: def.type,
    inputsInline: true,
    tooltip: tooltipFor(def),
    message0: t(def.type),
  };

  if (def.shape === 'hat') {
    json.message1 = '%1';
    json.args1 = [{ type: 'input_statement', name: 'DO' }];
    json.style = 'psb_callback';
    return json;
  }

  if (def.args.length > 0) json.args0 = def.args.map(argJson);
  json.colour = colour;
  if (def.shape === 'value') {
    json.output = def.output ? (checkFor(def.output) ?? null) : null;
  } else {
    json.previousStatement = null;
    if (def.shape === 'statement') json.nextStatement = null;
  }
  return json;
}

const FALLBACK: Record<ArgType, string> = {
  String: "''",
  Number: '0',
  Boolean: 'false',
  Color: "'FFFFFF'",
  Any: 'nil',
  List: '{}',
};

/** Código Lua de un argumento (si no hay bloque conectado usa un valor neutro). */
function argCode(def: BlockDef, block: Blockly.Block, gen: typeof luaGenerator, i: number): string {
  const arg = def.args[i];
  if (arg.kind === 'dropdown') return gen.quote_(String(block.getFieldValue(argName(i))));
  return gen.valueToCode(block, argName(i), Order.NONE) || FALLBACK[arg.type];
}

type BlockGen = (block: Blockly.Block, gen: typeof luaGenerator) => string | [string, number] | null;

function makeGenerator(def: BlockDef): BlockGen {
  if (def.shape === 'hat') {
    const params = (def.hatParams ?? []).join(', ');
    return (block, gen) => {
      const body = gen.statementToCode(block, 'DO');
      return `function ${def.lua as string}(${params})\n${body}end\n`;
    };
  }
  if (typeof def.lua === 'string') {
    const fn = def.lua;
    return (block, gen) => {
      const call = `${fn}(${def.args.map((_, i) => argCode(def, block, gen, i)).join(', ')})`;
      return def.shape === 'value' ? [call, Order.HIGH] : `${call}\n`;
    };
  }
  const custom = def.lua;
  return (block, gen) => {
    const ctx: GenContext = { block, gen, arg: (i) => argCode(def, block, gen, i) };
    return custom(ctx);
  };
}

/** Registra (o vuelve a registrar al cambiar de idioma) todos los bloques de los módulos. */
export function defineModuleBlocks(modules: readonly PsychModule[]): void {
  const jsons: Record<string, unknown>[] = [];
  for (const mod of modules) {
    for (const def of mod.blocks) {
      jsons.push(toBlockJson(def, mod.colour));
      luaGenerator.forBlock[def.type] = makeGenerator(def);
    }
  }
  // Al cambiar de idioma los bloques se vuelven a definir: borramos antes los anteriores para evitar avisos.
  for (const json of jsons) delete Blockly.Blocks[json.type as string];
  Blockly.common.defineBlocksWithJsonArray(jsons);
  for (const mod of modules) mod.setup?.();
}

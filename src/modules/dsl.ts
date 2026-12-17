// Constructores cortos para describir bloques de la API de Psych Engine.
// Ejemplo:  stmt('makeLuaSprite', [S('tag', 'sprite'), S('image'), N('x'), N('y')])
// genera el bloque «psb_makeLuaSprite» que produce:  makeLuaSprite('sprite', '', 0, 0)

import type { Arg, ArgType, BlockDef, DropdownOption, ValueArg } from './types';

/** Texto */
export const S = (doc: string, def: string = ''): ValueArg => ({ kind: 'value', doc, type: 'String', def });
/** Número */
export const N = (doc: string, def: number = 0): ValueArg => ({ kind: 'value', doc, type: 'Number', def });
/** Verdadero/falso */
export const B = (doc: string, def: boolean = false): ValueArg => ({ kind: 'value', doc, type: 'Boolean', def });
/** Color (cadena hexadecimal como 'FF0000' o el valor numérico de FlxColor) */
export const C = (doc: string, def: string = 'FFFFFF'): ValueArg => ({ kind: 'value', doc, type: 'Color', def });
/** Valor de cualquier tipo (Dynamic en Haxe). El valor por defecto decide qué bloque trae. */
export const V = (doc: string, def: string | number | boolean = 0): ValueArg => ({
  kind: 'value',
  doc,
  type: 'Any',
  def,
});
/** Lista de Lua (tabla). Conecta un bloque de lista. Sin valor por defecto. */
export const L = (doc: string): ValueArg => ({ kind: 'value', doc, type: 'List' });
/** Valor de cualquier tipo sin bloque por defecto (el usuario conecta lo que necesite). */
export const X = (doc: string): ValueArg => ({ kind: 'value', doc, type: 'Any' });
/** Lista desplegable */
export const D = (doc: string, options: readonly (string | DropdownOption)[], def?: string): Arg => ({
  kind: 'dropdown',
  doc,
  options,
  def,
});

export interface Opts {
  group?: string;
  covers?: readonly string[];
}

/** Instrucción que llama a una función de la API. */
export function stmt(fn: string, args: readonly Arg[] = [], opts: Opts = {}): BlockDef {
  return { type: `psb_${fn}`, shape: 'statement', args, lua: fn, ...opts };
}

/** Bloque que devuelve un valor (una función de la API con retorno). */
export function val(fn: string, output: ArgType | null, args: readonly Arg[] = [], opts: Opts = {}): BlockDef {
  return { type: `psb_${fn}`, shape: 'value', output, args, lua: fn, ...opts };
}

/** Callback (la función que el motor llama en cierto momento). */
export function hat(fn: string, params: readonly string[] = [], opts: Opts = {}): BlockDef {
  return { type: `psb_cb_${fn}`, shape: 'hat', args: [], lua: fn, hatParams: params, covers: [fn], ...opts };
}

/** Firma legible de una función, p. ej. «makeLuaSprite(tag, image, x, y)». */
export function signature(def: BlockDef): string {
  if (def.shape === 'hat') return `function ${def.lua}(${(def.hatParams ?? []).join(', ')})`;
  if (typeof def.lua === 'string') return `${def.lua}(${def.args.map((a) => a.doc).join(', ')})`;
  return '';
}

/** Nombres de la API que cubre un bloque. */
export function coveredNames(def: BlockDef): readonly string[] {
  if (def.covers) return def.covers;
  return typeof def.lua === 'string' ? [def.lua] : [];
}

/** Opciones de un desplegable normalizadas a {value, labelKey?}. */
export function normalizeOptions(arg: { options: readonly (string | DropdownOption)[] }): DropdownOption[] {
  return arg.options.map((o) => (typeof o === 'string' ? { value: o } : o));
}

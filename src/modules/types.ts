import type * as Blockly from 'blockly/core';
import type { LuaGenerator } from 'blockly/lua';

/** Tipos de argumento que entiende el DSL de bloques. */
export type ArgType = 'String' | 'Number' | 'Boolean' | 'Color' | 'Any' | 'List';

export interface ValueArg {
  kind: 'value';
  /** Nombre del parámetro tal como aparece en la API de Psych Engine (se muestra en el inspector). */
  doc: string;
  type: ArgType;
  /** Valor que trae el bloque en la caja de herramientas (bloque "sombra" editable). */
  def?: string | number | boolean;
}

export interface DropdownOption {
  value: string;
  /** Clave de traducción para la etiqueta; si falta se muestra el valor tal cual. */
  labelKey?: string;
}

export interface DropdownArg {
  kind: 'dropdown';
  doc: string;
  options: readonly (string | DropdownOption)[];
  def?: string;
}

export type Arg = ValueArg | DropdownArg;

/** Lo que recibe un generador de Lua personalizado. */
export interface GenContext {
  block: Blockly.Block;
  gen: LuaGenerator;
  /** Código Lua del argumento número `i` (ya con comillas si es un desplegable). */
  arg(i: number): string;
}

/** statement: instrucción · value: devuelve un valor · hat: callback · terminal: instrucción que termina la secuencia (return). */
export type BlockShape = 'statement' | 'value' | 'hat' | 'terminal';

export interface BlockDef {
  /** Identificador de Blockly, siempre con prefijo psb_ */
  type: string;
  shape: BlockShape;
  args: readonly Arg[];
  /** Nombre de la función de Lua (llamada directa) o generador propio. */
  lua: string | ((ctx: GenContext) => string | [string, number]);
  /** Tipo del valor devuelto (solo shape 'value'). null = cualquier tipo. */
  output?: ArgType | null;
  /** Parámetros que recibe el callback (solo shape 'hat'). */
  hatParams?: readonly string[];
  /** Clave i18n de un subtítulo que agrupa bloques dentro de la categoría. */
  group?: string;
  /** Funciones/variables de la API que este bloque cubre (para el informe de cobertura). */
  covers?: readonly string[];
}

export interface PsychModule {
  /** Identificador único del módulo; la categoría usa la clave i18n `cat.<id>`. */
  id: string;
  colour: string;
  blocks: readonly BlockDef[];
  messages: { es: Record<string, string>; en: Record<string, string> };
  /** Para bloques especiales que no encajan en el DSL (se define aquí a mano). */
  setup?: () => void;
  /** Bloques extra para la caja de herramientas (los definidos en setup). */
  extraToolbox?: readonly { type: string; group?: string }[];
}

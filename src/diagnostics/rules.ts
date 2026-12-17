// Reglas de diagnóstico sobre los bloques. Son funciones puras: reciben el área de trabajo y devuelven una lista
// de problemas con una clave de traducción (así el texto cambia de idioma sin recalcular).

import type * as Blockly from 'blockly/core';
import { findBlockDef } from '../modules';
import { CALLBACK_PARAMS, enclosingCallback } from '../modules/callbacks';
import type { SyntaxResult } from '../lua/syntax';

export type Severity = 'error' | 'warning' | 'info';

export interface Diagnostic {
  severity: Severity;
  /** Clave de traducción (diag.*) */
  key: string;
  params?: Record<string, string | number>;
  /** Bloque al que se refiere (para seleccionarlo al hacer clic). */
  blockId?: string;
  /** Línea del código Lua (errores de sintaxis). */
  line?: number;
}

/** Parámetros de texto que no deberían quedar vacíos porque identifican un objeto, sonido o script. */
const REQUIRED_TEXT_ARGS = new Set([
  'tag', 'obj', 'obj1', 'obj2', 'variable', 'varName', 'luaFile', 'scriptFile', 'funcName', 'funcToRun',
  'shader', 'sound', 'dialogueFile', 'videoFile', 'objectName', 'className', 'classVar', 'symbol', 'saveTag',
]);

const isHat = (b: Blockly.Block) => b.type.startsWith('psb_cb_');
const isProcedureDef = (b: Blockly.Block) => b.type.startsWith('procedures_def');

function inputNameToIndex(name: string): number {
  return /^A(\d+)$/.test(name) ? Number(name.slice(1)) : -1;
}

export function analyzeBlocks(workspace: Blockly.Workspace): Diagnostic[] {
  const out: Diagnostic[] = [];
  const top = workspace.getTopBlocks(true);

  // 1) Callbacks repetidos: Psych Engine solo conserva la última función definida con ese nombre.
  const seen = new Map<string, Blockly.Block[]>();
  for (const b of top) {
    if (!isHat(b) || !b.isEnabled()) continue;
    const list = seen.get(b.type) ?? [];
    list.push(b);
    seen.set(b.type, list);
  }
  for (const [type, blocks] of seen) {
    if (blocks.length < 2) continue;
    const name = type.slice('psb_cb_'.length);
    for (const b of blocks) out.push({ severity: 'warning', key: 'diag.duplicateCallback', params: { name }, blockId: b.id });
  }

  // 2) Bloques sueltos fuera de un callback o función.
  for (const b of top) {
    if (isHat(b) || isProcedureDef(b) || !b.isEnabled()) continue;
    out.push({ severity: 'warning', key: 'diag.looseBlock', blockId: b.id });
  }

  // 3) Revisión bloque por bloque.
  for (const b of workspace.getAllBlocks(false)) {
    // 3a) Bloques desactivados (solo el que se desactivó, no sus hijos).
    const parent = b.getParent();
    if (!b.isEnabled() && (!parent || parent.isEnabled())) {
      out.push({ severity: 'info', key: 'diag.disabledBlock', blockId: b.id });
    }
    if (!b.isEnabled()) continue;

    // 3b) Parámetros de callback usados fuera de lugar.
    if (b.type === 'psb_cbparam') {
      const param = String(b.getFieldValue('NAME'));
      const cb = enclosingCallback(b);
      if (!cb) out.push({ severity: 'warning', key: 'diag.paramOutside', params: { param }, blockId: b.id });
      else if (!CALLBACK_PARAMS[cb]?.includes(param)) {
        out.push({ severity: 'warning', key: 'diag.paramWrongCallback', params: { param, callback: cb }, blockId: b.id });
      }
      continue;
    }

    // 3c) Parámetros de texto obligatorios vacíos.
    const found = findBlockDef(b.type);
    if (!found || found.def.shape === 'hat') continue;
    for (const input of b.inputList) {
      const idx = inputNameToIndex(input.name);
      if (idx < 0) continue;
      const arg = found.def.args[idx];
      if (!arg || arg.kind !== 'value' || arg.type !== 'String' || !REQUIRED_TEXT_ARGS.has(arg.doc)) continue;
      const child = input.connection?.targetBlock();
      if (child && child.type === 'text' && String(child.getFieldValue('TEXT')).trim() === '') {
        out.push({ severity: 'warning', key: 'diag.emptyArg', params: { param: arg.doc }, blockId: b.id });
      }
    }
  }

  // 4) Hay bloques pero ningún callback ni función: el script no haría nada.
  const hasEntry = top.some((b) => (isHat(b) || isProcedureDef(b)) && b.isEnabled());
  if (top.length > 0 && !hasEntry) out.push({ severity: 'info', key: 'diag.noCallbacks' });

  return out;
}

/** Convierte el resultado de la comprobación de sintaxis en un diagnóstico. */
export function syntaxDiagnostic(result: SyntaxResult | null): Diagnostic[] {
  if (!result || result.ok) return [];
  return [
    {
      severity: 'error',
      key: 'diag.syntax',
      params: { message: result.message },
      ...(result.line !== null ? { line: result.line } : {}),
    },
  ];
}

export function countBySeverity(list: readonly Diagnostic[]): { errors: number; warnings: number } {
  return {
    errors: list.filter((d) => d.severity === 'error').length,
    warnings: list.filter((d) => d.severity === 'warning').length,
  };
}

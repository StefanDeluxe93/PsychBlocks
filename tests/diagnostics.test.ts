import * as Blockly from 'blockly/core';
import { beforeAll, describe, expect, it } from 'vitest';
import { analyzeBlocks, countBySeverity, syntaxDiagnostic } from '../src/diagnostics/rules';
import { setupBlocks } from '../src/editor/runtime';
import { initLang } from '../src/i18n';

beforeAll(() => {
  initLang('en');
  setupBlocks('en');
});

function ws(...blocks: Record<string, unknown>[]): Blockly.Workspace {
  const w = new Blockly.Workspace();
  for (const b of blocks) Blockly.serialization.blocks.append(b as never, w);
  return w;
}

const keys = (w: Blockly.Workspace) => analyzeBlocks(w).map((d) => d.key);
const text = (v: string) => ({ shadow: { type: 'text', fields: { TEXT: v } } });

describe('diagnóstico de bloques', () => {
  it('un área vacía no tiene problemas', () => {
    expect(analyzeBlocks(ws())).toEqual([]);
  });

  it('un callback con contenido correcto no tiene problemas', () => {
    const w = ws({
      type: 'psb_cb_onCreate',
      inputs: { DO: { block: { type: 'psb_makeLuaSprite', inputs: { A0: text('bg') } } } },
    });
    expect(analyzeBlocks(w)).toEqual([]);
  });

  it('avisa de callbacks duplicados (uno por cada bloque repetido)', () => {
    const w = ws({ type: 'psb_cb_onCreate' }, { type: 'psb_cb_onCreate' });
    const d = analyzeBlocks(w).filter((x) => x.key === 'diag.duplicateCallback');
    expect(d).toHaveLength(2);
    expect(d[0].params).toEqual({ name: 'onCreate' });
  });

  it('avisa de bloques sueltos fuera de un callback', () => {
    const w = ws({ type: 'psb_makeLuaSprite', inputs: { A0: text('x') } });
    expect(keys(w)).toContain('diag.looseBlock');
    expect(keys(w)).toContain('diag.noCallbacks');
  });

  it('avisa de parámetros vacíos obligatorios', () => {
    const w = ws({
      type: 'psb_cb_onCreate',
      inputs: { DO: { block: { type: 'psb_addLuaSprite', inputs: { A0: text('') } } } },
    });
    const d = analyzeBlocks(w).find((x) => x.key === 'diag.emptyArg');
    expect(d?.params).toEqual({ param: 'tag' });
  });

  it('no avisa de textos vacíos que no son obligatorios (por ejemplo la imagen)', () => {
    const w = ws({
      type: 'psb_cb_onCreate',
      inputs: {
        DO: { block: { type: 'psb_makeLuaSprite', inputs: { A0: text('bg'), A1: text('') } } },
      },
    });
    expect(keys(w)).not.toContain('diag.emptyArg');
  });

  it('parámetro de callback: fuera de un callback y en un callback equivocado', () => {
    const outside = ws({ type: 'psb_cbparam', fields: { NAME: 'elapsed' } });
    expect(keys(outside)).toContain('diag.paramOutside');

    const wrong = ws({
      type: 'psb_cb_onCreate',
      inputs: {
        DO: {
          block: {
            type: 'psb_setProperty',
            inputs: { A0: text('x'), A1: { block: { type: 'psb_cbparam', fields: { NAME: 'elapsed' } } } },
          },
        },
      },
    });
    const d = analyzeBlocks(wrong).find((x) => x.key === 'diag.paramWrongCallback');
    expect(d?.params).toEqual({ param: 'elapsed', callback: 'onCreate' });

    const right = ws({
      type: 'psb_cb_onUpdate',
      inputs: {
        DO: {
          block: {
            type: 'psb_setProperty',
            inputs: { A0: text('x'), A1: { block: { type: 'psb_cbparam', fields: { NAME: 'elapsed' } } } },
          },
        },
      },
    });
    expect(analyzeBlocks(right)).toEqual([]);
  });

  it('un bloque desactivado se informa y no genera otros avisos', () => {
    const w = ws({ type: 'psb_makeLuaSprite', enabled: false });
    const k = keys(w);
    expect(k).toContain('diag.disabledBlock');
    expect(k).not.toContain('diag.looseBlock');
  });

  it('cada diagnóstico de bloque lleva el id del bloque', () => {
    const w = ws({ type: 'psb_cb_onCreate' }, { type: 'psb_cb_onCreate' });
    for (const d of analyzeBlocks(w)) expect(d.blockId).toBeTypeOf('string');
  });
});

describe('diagnóstico de sintaxis y recuento', () => {
  it('un error de sintaxis se convierte en diagnóstico con su línea', () => {
    const d = syntaxDiagnostic({ ok: false, message: 'boom', line: 4 });
    expect(d).toEqual([{ severity: 'error', key: 'diag.syntax', params: { message: 'boom' }, line: 4 }]);
    expect(syntaxDiagnostic({ ok: true })).toEqual([]);
    expect(syntaxDiagnostic(null)).toEqual([]);
  });

  it('cuenta errores y avisos por separado', () => {
    expect(
      countBySeverity([
        { severity: 'error', key: 'a' },
        { severity: 'warning', key: 'b' },
        { severity: 'warning', key: 'c' },
        { severity: 'info', key: 'd' },
      ]),
    ).toEqual({ errors: 1, warnings: 2 });
  });
});

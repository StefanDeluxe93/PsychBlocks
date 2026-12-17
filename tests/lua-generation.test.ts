import * as Blockly from 'blockly/core';
import { beforeAll, describe, expect, it } from 'vitest';
import { setupBlocks } from '../src/editor/runtime';
import { allToolboxBlocks, buildToolbox } from '../src/editor/toolbox';
import { initLang } from '../src/i18n';
import { generateLua } from '../src/lua/generate';
import { checkLuaSyntax } from '../src/lua/syntax';

function newWorkspace(): Blockly.Workspace {
  return new Blockly.Workspace();
}

/** Crea un bloque de la caja de herramientas (con sus bloques sombra) y devuelve su Lua. */
async function luaOf(item: Record<string, unknown>): Promise<string> {
  const ws = newWorkspace();
  Blockly.serialization.blocks.append(item as never, ws);
  const code = generateLua(ws, 'test');
  ws.dispose();
  return code;
}

describe('comprobador de sintaxis Lua', () => {
  it('acepta Lua válido y vacío', async () => {
    expect(await checkLuaSyntax('function onCreate()\n  debugPrint("hola")\nend')).toEqual({ ok: true });
    expect(await checkLuaSyntax('')).toEqual({ ok: true });
  });

  it('detecta errores con el número de línea', async () => {
    const r = await checkLuaSyntax('local a = 1\nfunction onCreate(\nend');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.line).toBe(3);
  });
});

for (const lang of ['es', 'en'] as const) {
  describe(`generación de Lua (${lang})`, () => {
    beforeAll(() => {
      initLang(lang);
      setupBlocks(lang);
    });

    it('el área vacía no genera código', () => {
      expect(generateLua(newWorkspace(), 'x')).toBe('');
    });

    it('cada bloque de la caja de herramientas genera Lua con sintaxis válida', async () => {
      const blocks = allToolboxBlocks();
      expect(blocks.length).toBeGreaterThan(250);
      const failures: string[] = [];
      for (const item of blocks) {
        // «break/continue» solo son válidos dentro de un bucle (se prueba aparte).
        if (item.type === 'controls_flow_statements') continue;
        const code = await luaOf(item);
        const r = await checkLuaSyntax(code);
        if (!r.ok) failures.push(`${String(item.type)}: ${r.message}\n${code}`);
      }
      expect(failures).toEqual([]);
    });

    it('la caja de herramientas tiene todas las categorías esperadas', () => {
      const cats = buildToolbox().contents.filter((c) => c.kind === 'category');
      // 15 módulos de la API + 7 categorías estándar de Blockly + 1 «avanzado» (core)
      expect(cats.length).toBe(23);
    });
  });
}

describe('ejemplos concretos', () => {
  beforeAll(() => {
    initLang('en');
    setupBlocks('en');
  });

  it('un callback con un bloque dentro genera la función completa', async () => {
    const code = await luaOf({
      kind: 'block',
      type: 'psb_cb_onCreate',
      inputs: {
        DO: {
          block: {
            type: 'psb_makeLuaSprite',
            inputs: {
              A0: { shadow: { type: 'text', fields: { TEXT: 'bg' } } },
              A1: { shadow: { type: 'text', fields: { TEXT: 'stageback' } } },
              A2: { shadow: { type: 'math_number', fields: { NUM: -600 } } },
              A3: { shadow: { type: 'math_number', fields: { NUM: -300 } } },
            },
            next: {
              block: {
                type: 'psb_addLuaSprite',
                inputs: {
                  A0: { shadow: { type: 'text', fields: { TEXT: 'bg' } } },
                  A1: { shadow: { type: 'logic_boolean', fields: { BOOL: 'FALSE' } } },
                },
              },
            },
          },
        },
      },
    });
    expect(code).toContain('function onCreate()');
    expect(code).toContain("makeLuaSprite('bg', 'stageback', -600, -300)");
    expect(code).toContain("addLuaSprite('bg', false)");
    expect(await checkLuaSyntax(code)).toEqual({ ok: true });
  });

  it('los parámetros del callback y el return se generan bien', async () => {
    const code = await luaOf({
      kind: 'block',
      type: 'psb_cb_onUpdate',
      inputs: {
        DO: {
          block: {
            type: 'psb_setProperty',
            inputs: {
              A0: { shadow: { type: 'text', fields: { TEXT: 'camHUD.alpha' } } },
              A1: { block: { type: 'psb_cbparam', fields: { NAME: 'elapsed' } } },
            },
            next: { block: { type: 'psb_return', fields: { A0: 'Function_Stop' } } },
          },
        },
      },
    });
    expect(code).toContain('function onUpdate(elapsed)');
    expect(code).toContain("setProperty('camHUD.alpha', elapsed)");
    expect(code).toContain('return Function_Stop');
    expect(await checkLuaSyntax(code)).toEqual({ ok: true });
  });

  it('un desplegable y un color salen como texto entre comillas', async () => {
    const code = await luaOf({
      kind: 'block',
      type: 'psb_cameraFlash',
      fields: { A0: 'camHUD' },
      inputs: {
        A1: { shadow: { type: 'psb_color', fields: { COLOR: 'ff00aa' } } },
        A2: { shadow: { type: 'math_number', fields: { NUM: 0.5 } } },
        A3: { shadow: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } },
      },
    });
    expect(code).toContain("cameraFlash('camHUD', 'FF00AA', 0.5, true)");
  });

  it('break dentro de un bucle genera Lua válido', async () => {
    const code = await luaOf({
      kind: 'block',
      type: 'controls_repeat_ext',
      inputs: {
        TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } },
        DO: { block: { type: 'controls_flow_statements', fields: { FLOW: 'BREAK' } } },
      },
    });
    expect(code).toContain('break');
    expect(await checkLuaSyntax(code)).toEqual({ ok: true });
  });

  it('un valor sin conectar usa un valor neutro y no rompe la sintaxis', async () => {
    const code = await luaOf({ kind: 'block', type: 'psb_makeLuaSprite' });
    expect(code).toContain("makeLuaSprite('', '', 0, 0)");
    expect(await checkLuaSyntax(code)).toEqual({ ok: true });
  });
});

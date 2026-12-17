import { describe, expect, it } from 'vitest';
import { getMessages, hasMessage, initLang, t } from '../src/i18n';
import { allModules, registerModuleMessages } from '../src/modules';
import { es } from '../src/i18n/es';
import { en } from '../src/i18n/en';

registerModuleMessages();

describe('traducciones de la interfaz', () => {
  it('es y en tienen exactamente las mismas claves', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());
  });

  it('ningún texto está vacío', () => {
    for (const [k, v] of [...Object.entries(es), ...Object.entries(en)]) expect(v, k).not.toBe('');
  });

  it('t() interpola parámetros y devuelve la clave si falta', () => {
    initLang('es');
    expect(t('status.blocks', { n: 3 })).toBe('3 bloques');
    expect(t('no.existe.esta.clave')).toBe('no.existe.esta.clave');
    initLang('en');
    expect(t('status.blocks', { n: 3 })).toBe('3 blocks');
  });
});

describe('definiciones de los módulos', () => {
  const defs = allModules.flatMap((m) => m.blocks.map((d) => ({ m, d })));

  it('hay módulos con identificadores únicos y categoría traducida', () => {
    const ids = allModules.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of allModules) {
      expect(hasMessage('es', `cat.${m.id}`), `es cat.${m.id}`).toBe(true);
      expect(hasMessage('en', `cat.${m.id}`), `en cat.${m.id}`).toBe(true);
    }
  });

  it('los tipos de bloque son únicos', () => {
    const types = defs.map(({ d }) => d.type);
    expect(new Set(types).size).toBe(types.length);
  });

  it.each(defs.map(({ m, d }) => [d.type, m, d] as const))('%s: textos ES/EN con sus huecos %%n', (_type, _m, d) => {
    for (const lang of ['es', 'en'] as const) {
      const msg = getMessages(lang)[d.type];
      expect(msg, `${lang} ${d.type}`).toBeTypeOf('string');
      if (d.shape === 'hat') continue; // los callbacks no llevan huecos
      const placeholders = [...msg.matchAll(/%(\d+)/g)].map((x) => Number(x[1])).sort((a, b) => a - b);
      const expected = d.args.map((_, i) => i + 1);
      expect(placeholders, `${lang} ${d.type}: "${msg}"`).toEqual(expected);
    }
  });

  it('los grupos usados tienen texto en ambos idiomas', () => {
    for (const { d } of defs) {
      if (!d.group) continue;
      expect(hasMessage('es', d.group), `es ${d.group}`).toBe(true);
      expect(hasMessage('en', d.group), `en ${d.group}`).toBe(true);
    }
  });

  it('los desplegables tienen al menos una opción y el valor por defecto existe', () => {
    for (const { d } of defs) {
      for (const a of d.args) {
        if (a.kind !== 'dropdown') continue;
        const values = a.options.map((o) => (typeof o === 'string' ? o : o.value));
        expect(values.length, d.type).toBeGreaterThan(0);
        if (a.def !== undefined) expect(values, `${d.type} def=${a.def}`).toContain(a.def);
      }
    }
  });
});

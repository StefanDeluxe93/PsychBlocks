import { describe, expect, it } from 'vitest';
import { FORMAT_VERSION, parseProject, safeFileName, serializeProject } from '../src/project/format';

const workspace = { blocks: { languageVersion: 0, blocks: [{ type: 'psb_cb_onCreate', id: 'a' }] } };

describe('formato .psblocks', () => {
  it('guardar y volver a leer conserva el contenido', () => {
    const project = serializeProject({ name: 'Mi script', workspace, luaOverride: null });
    const result = parseProject(JSON.stringify(project));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.project.name).toBe('Mi script');
      expect(result.project.workspace).toEqual(workspace);
      expect(result.project.luaOverride).toBeUndefined();
      expect(result.project.version).toBe(FORMAT_VERSION);
      expect(result.project.psychEngine).toBe('1.0.4');
    }
  });

  it('conserva el Lua editado a mano', () => {
    const project = serializeProject({ name: 'x', workspace, luaOverride: '-- hola\nfunction onCreate() end' });
    const result = parseProject(JSON.stringify(project));
    expect(result.ok && result.project.luaOverride).toBe('-- hola\nfunction onCreate() end');
  });

  it('rechaza JSON roto, otros formatos y versiones inválidas', () => {
    expect(parseProject('no es json')).toEqual({ ok: false, reason: 'invalid' });
    expect(parseProject('[]')).toEqual({ ok: false, reason: 'invalid' });
    expect(parseProject('{"format":"otra-cosa","version":1}')).toEqual({ ok: false, reason: 'invalid' });
    expect(parseProject('{"format":"psychblocks","version":"1"}')).toEqual({ ok: false, reason: 'invalid' });
    expect(parseProject('{"format":"psychblocks","version":0}')).toEqual({ ok: false, reason: 'invalid' });
  });

  it('rechaza un proyecto de una versión más nueva con un motivo específico', () => {
    const r = parseProject(JSON.stringify({ format: 'psychblocks', version: FORMAT_VERSION + 1 }));
    expect(r).toEqual({ ok: false, reason: 'newer', version: FORMAT_VERSION + 1 });
  });

  it('rechaza un proyecto sin área de trabajo o con tipos incorrectos', () => {
    const base = { format: 'psychblocks', version: 1, name: 'x' };
    expect(parseProject(JSON.stringify({ ...base }))).toEqual({ ok: false, reason: 'workspace' });
    expect(parseProject(JSON.stringify({ ...base, workspace: 5 }))).toEqual({ ok: false, reason: 'workspace' });
    expect(parseProject(JSON.stringify({ ...base, workspace: {}, name: 3 })).ok).toBe(false);
    expect(parseProject(JSON.stringify({ ...base, workspace: {}, luaOverride: 3 })).ok).toBe(false);
  });

  it('recorta nombres demasiado largos', () => {
    const r = parseProject(JSON.stringify({ format: 'psychblocks', version: 1, name: 'a'.repeat(500), workspace: {} }));
    expect(r.ok && r.project.name.length).toBe(80);
  });
});

describe('nombres de archivo', () => {
  it('deja letras de cualquier idioma, números, espacios, punto, guion y guion bajo', () => {
    expect(safeFileName('Canción número 2', '.lua')).toBe('Canción número 2.lua');
    expect(safeFileName('a/b\\c:d*e?"<>|&#\'f', '.lua')).toBe('a_b_c_d_e________f.lua');
  });

  it('usa un nombre por defecto si queda vacío y no permite empezar con punto', () => {
    expect(safeFileName('   ', '.psblocks')).toBe('script.psblocks');
    expect(safeFileName('...oculto', '.lua')).toBe('oculto.lua');
  });
});

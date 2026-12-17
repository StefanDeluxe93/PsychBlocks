import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allModules } from '../src/modules';
import { CALLBACK_PARAMS } from '../src/modules/callbacks';
import { coveredNames } from '../src/modules/dsl';
import { GLOBAL_VARIABLES } from '../src/modules/game';

interface ApiRef {
  functions: { name: string; deprecated: boolean }[];
  variables: string[];
  callbacks: { name: string; params: string[] }[];
}

const ref = JSON.parse(readFileSync('reference/psych-1.0.4-api.json', 'utf8')) as ApiRef;

const covered = new Set(allModules.flatMap((m) => m.blocks.flatMap((d) => [...coveredNames(d)])));

/**
 * Funciones de la API que a propósito NO tienen bloque propio. Cada una lleva su motivo.
 * (Las obsoletas del motor se excluyen automáticamente.)
 */
const INTENTIONALLY_EXCLUDED: Record<string, string> = {};

describe('cobertura de la API de Psych Engine 1.0.4', () => {
  const active = ref.functions.filter((f) => !f.deprecated);

  it('hay una referencia de la API cargada', () => {
    expect(active.length).toBeGreaterThan(200);
  });

  it('todas las funciones vigentes de la API tienen un bloque (o una exclusión justificada)', () => {
    const missing = active.map((f) => f.name).filter((n) => !covered.has(n) && !(n in INTENTIONALLY_EXCLUDED));
    expect(missing, `Sin bloque: ${missing.join(', ')}`).toEqual([]);
  });

  it('no se cubren funciones que no existen en la API (errores de nombre)', () => {
    const known = new Set([...ref.functions.map((f) => f.name), ...ref.variables, ...ref.callbacks.map((c) => c.name)]);
    const unknown = [...covered].filter((n) => !known.has(n));
    expect(unknown).toEqual([]);
  });

  it('no se ofrecen funciones obsoletas como bloques', () => {
    const deprecated = new Set(ref.functions.filter((f) => f.deprecated).map((f) => f.name));
    const offered = [...covered].filter((n) => deprecated.has(n));
    expect(offered).toEqual([]);
  });

  it('todos los callbacks existen con los mismos parámetros que en el motor', () => {
    for (const cb of ref.callbacks) {
      expect(CALLBACK_PARAMS[cb.name], `callback ${cb.name}`).toEqual(cb.params);
    }
    expect(Object.keys(CALLBACK_PARAMS).sort()).toEqual(ref.callbacks.map((c) => c.name).sort());
  });

  it('todas las variables globales están disponibles (lectura o constantes de retorno)', () => {
    const missing = ref.variables.filter((v) => !covered.has(v));
    expect(missing).toEqual([]);
    expect(new Set(GLOBAL_VARIABLES).size).toBe(GLOBAL_VARIABLES.length);
  });

  it('los parámetros de cada bloque coinciden en cantidad con la firma del motor', () => {
    const refMap = new Map(ref.functions.map((f) => [f.name, f]));
    // Solo se comprueba que no haya MÁS argumentos que los que acepta el motor.
    const problems: string[] = [];
    const raw = JSON.parse(readFileSync('reference/psych-1.0.4-api.json', 'utf8')) as {
      functions: { name: string; params: unknown[] | null }[];
    };
    const paramCount = new Map(raw.functions.map((f) => [f.name, f.params?.length ?? null]));
    for (const m of allModules) {
      for (const d of m.blocks) {
        if (typeof d.lua !== 'string' || !refMap.has(d.lua)) continue;
        const max = paramCount.get(d.lua);
        if (max !== null && max !== undefined && d.args.length > max) {
          problems.push(`${d.type}: ${d.args.length} argumentos, el motor acepta ${max}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});

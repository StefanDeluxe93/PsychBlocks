// Comprueba que todas las claves de traducción usadas en el código y en index.html existen en español e inglés.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { es } from '../src/i18n/es';
import { en } from '../src/i18n/en';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const sources = walk('src').filter((f) => f.endsWith('.ts') && !f.startsWith(join('src', 'modules')) && !f.startsWith(join('src', 'i18n')));
const used = new Map<string, string>();
const call = /\bt\(\s*['"`]([\w.]+)['"`]/g;
for (const file of sources) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(call)) used.set(m[1], file);
}
const html = readFileSync('index.html', 'utf8');
for (const m of html.matchAll(/data-i18n(?:-title|-placeholder|-aria)?="([\w.]+)"/g)) used.set(m[1], 'index.html');

describe('uso de traducciones', () => {
  it('encuentra claves que comprobar', () => {
    expect(used.size).toBeGreaterThan(30);
  });
  it('todas las claves usadas existen en español e inglés', () => {
    const missing = [...used].filter(([k]) => !(k in es) || !(k in en)).map(([k, f]) => `${k} (${f})`);
    expect(missing).toEqual([]);
  });
});

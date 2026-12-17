// Búsqueda de bloques de la API por texto visible, nombre de función de Lua, parámetros o grupo.

import { t } from '../i18n';
import { allModules } from '../modules';
import type { BlockDef, PsychModule } from '../modules/types';
import { toolboxBlock, type ToolboxItem } from './toolbox';

const MAX_RESULTS = 40;

const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function haystack(def: BlockDef, mod: PsychModule): string {
  const parts = [
    t(def.type).replace(/%\d+/g, ' '),
    typeof def.lua === 'string' ? def.lua : '',
    ...(def.covers ?? []),
    ...def.args.map((a) => a.doc),
    def.group ? t(def.group) : '',
    t(`cat.${mod.id}`),
  ];
  return normalize(parts.join(' '));
}

/** Bloques que coinciden con todas las palabras de la búsqueda (sin distinguir mayúsculas ni tildes). */
export function searchBlocks(query: string): ToolboxItem[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const results: ToolboxItem[] = [];
  for (const mod of allModules) {
    for (const def of mod.blocks) {
      const hay = haystack(def, mod);
      if (words.every((w) => hay.includes(w))) results.push(toolboxBlock(def));
      if (results.length >= MAX_RESULTS) return results;
    }
  }
  return results;
}

/** Contenido del flyout de la categoría «Buscar». */
export function searchFlyout(query: string): ToolboxItem[] {
  if (query.trim() === '') return [{ kind: 'label', text: t('search.hint') }];
  const found = searchBlocks(query);
  if (found.length === 0) return [{ kind: 'label', text: t('search.empty') }];
  return found;
}

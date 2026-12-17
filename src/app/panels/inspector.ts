// Panel «Propiedades»: información contextual del bloque seleccionado (función de Lua, parámetros, código y problemas).
// Todo el contenido se crea con textContent (nunca innerHTML) para que ningún texto de un proyecto pueda inyectar HTML.

import type * as Blockly from 'blockly/core';
import { luaGenerator } from 'blockly/lua';
import type { Diagnostic } from '../../diagnostics/rules';
import { t } from '../../i18n';
import { findBlockDef, findModuleByExtra } from '../../modules';
import { CALLBACK_PARAMS, enclosingCallback } from '../../modules/callbacks';
import { normalizeOptions, signature } from '../../modules/dsl';
import type { Arg } from '../../modules/types';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function section(title: string, ...children: Node[]): HTMLElement {
  const wrap = el('section');
  wrap.append(el('h3', undefined, title), ...children);
  return wrap;
}

/** Código Lua de un solo bloque (con lo que lleva dentro, sin los bloques siguientes). */
export function snippetFor(block: Blockly.Block): string {
  try {
    luaGenerator.init(block.workspace);
    const out = luaGenerator.blockToCode(block, true);
    return (Array.isArray(out) ? out[0] : out).trim();
  } catch {
    return '';
  }
}

function typeLabel(arg: Arg): string {
  return arg.kind === 'dropdown' ? t('inspector.type.dropdown') : t(`inspector.type.${arg.type}`);
}

function defaultLabel(arg: Arg): string {
  if (arg.kind === 'dropdown') return arg.def ?? normalizeOptions(arg)[0]?.value ?? '';
  return arg.def === undefined ? '' : String(arg.def);
}

function paramTable(args: readonly Arg[]): HTMLElement {
  if (args.length === 0) return el('p', 'muted', t('inspector.noParams'));
  const table = el('table', 'param-table');
  const head = el('tr');
  for (const h of ['inspector.params', 'inspector.type', 'inspector.default']) head.append(el('th', undefined, t(h)));
  table.append(head);
  for (const arg of args) {
    const row = el('tr');
    const name = el('td');
    name.append(el('code', undefined, arg.doc));
    row.append(name, el('td', undefined, typeLabel(arg)), el('td', undefined, defaultLabel(arg)));
    table.append(row);
  }
  return table;
}

export function renderInspector(
  container: HTMLElement,
  block: Blockly.Block | null,
  diagnostics: readonly Diagnostic[],
): void {
  container.replaceChildren();
  container.classList.add('inspector');

  if (!block) {
    container.append(el('p', 'empty', t('inspector.empty')));
    return;
  }

  const found = findBlockDef(block.type);
  const mod = found?.module ?? findModuleByExtra(block.type);
  const title = el('div', 'insp-title');
  const swatch = el('span', 'swatch');
  swatch.style.background = mod?.colour ?? block.getColour();
  title.append(swatch, el('span', undefined, block.type));
  container.append(title);

  container.append(
    section(t('inspector.module'), el('div', undefined, mod ? t(`cat.${mod.id}`) : t('inspector.coreModule'))),
  );

  if (found) {
    const sig = signature(found.def);
    if (sig) container.append(section(t('inspector.luaFunction'), el('pre', 'insp-code', sig)));
    if (found.def.shape === 'hat') {
      const params = CALLBACK_PARAMS[found.def.lua as string] ?? [];
      container.append(
        section(
          t('inspector.callbackParams'),
          params.length ? el('pre', 'insp-code', params.join(', ')) : el('p', 'muted', t('inspector.noParams')),
        ),
      );
    } else {
      container.append(section(t('inspector.params'), paramTable(found.def.args)));
    }
  } else if (block.type === 'psb_cbparam') {
    const cb = enclosingCallback(block);
    if (cb) container.append(section(t('inspector.callbackParams'), el('pre', 'insp-code', (CALLBACK_PARAMS[cb] ?? []).join(', '))));
  }

  const snippet = snippetFor(block);
  if (snippet) container.append(section(t('inspector.snippet'), el('pre', 'insp-snippet', snippet)));

  const mine = diagnostics.filter((d) => d.blockId === block.id);
  if (mine.length > 0) {
    const list = el('ul');
    list.style.margin = '0';
    list.style.paddingLeft = '18px';
    for (const d of mine) list.append(el('li', undefined, t(d.key, d.params)));
    container.append(section(t('inspector.problems'), list));
  }
}

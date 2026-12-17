// Área de trabajo de Blockly: creación, guardado/carga del contenido y cambios de tema, idioma y búsqueda.

import * as Blockly from 'blockly/core';
import { debounce } from '../core/store';
import type { Lang } from '../i18n';
import { getBlocklyTheme } from '../theme/blockly-theme';
import type { EffectiveTheme } from '../theme/theme';
import { setupBlocks } from './runtime';
import { searchFlyout } from './search';
import { buildToolboxDefinition, SEARCH_CATEGORY_KEY } from './toolbox';

export interface Editor {
  readonly workspace: Blockly.WorkspaceSvg;
  /** Contenido de los bloques como JSON. */
  save(): Record<string, unknown>;
  /** Sustituye el contenido; lanza un error si el JSON es inválido. */
  load(state: Record<string, unknown>): void;
  clear(): void;
  /** Vuelve a crear los bloques y la caja de herramientas en el idioma indicado. */
  relocalize(lang: Lang): void;
  setTheme(theme: EffectiveTheme): void;
  setGrid(enabled: boolean): void;
  setSearchQuery(query: string): void;
  selectBlock(id: string): void;
  blockCount(): number;
  /** Se llama (con espera) cuando cambia el contenido de los bloques. */
  onContentChange(fn: () => void): void;
  onSelectionChange(fn: (blockId: string | null) => void): void;
}

export interface EditorOptions {
  theme: EffectiveTheme;
  grid: boolean;
}

export function createEditor(host: HTMLElement, options: EditorOptions): Editor {
  let query = '';
  let loading = false;
  const contentListeners: (() => void)[] = [];
  const selectionListeners: ((id: string | null) => void)[] = [];

  const workspace = Blockly.inject(host, {
    toolbox: buildToolboxDefinition({ search: true }),
    theme: getBlocklyTheme(options.theme),
    renderer: 'zelos',
    media: `${import.meta.env.BASE_URL}blockly-media/`,
    sounds: false,
    trashcan: true,
    collapse: true,
    comments: true,
    disable: true,
    grid: { spacing: 24, length: 3, colour: options.theme === 'dark' ? '#2a2442' : '#dcd8ec', snap: true },
    zoom: { controls: true, wheel: true, startScale: 0.9, maxScale: 2, minScale: 0.3, scaleSpeed: 1.2, pinch: true },
    move: { scrollbars: true, drag: true, wheel: true },
  });

  host.classList.toggle('no-grid', !options.grid);
  workspace.registerToolboxCategoryCallback(SEARCH_CATEGORY_KEY, () => searchFlyout(query) as never);

  const notifyContent = debounce(() => {
    for (const fn of contentListeners) fn();
  }, 150);

  workspace.addChangeListener((e: Blockly.Events.Abstract) => {
    if (e.type === Blockly.Events.SELECTED) {
      const id = (e as Blockly.Events.Selected).newElementId ?? null;
      for (const fn of selectionListeners) fn(id ?? null);
      return;
    }
    if (loading || e.isUiEvent) return;
    notifyContent();
  });

  // Blockly necesita saber cuando su contenedor cambia de tamaño (ventana, panel lateral...).
  const resize = debounce(() => Blockly.svgResize(workspace), 30);
  new ResizeObserver(() => resize()).observe(host);

  const editor: Editor = {
    workspace,

    save: () => Blockly.serialization.workspaces.save(workspace) as Record<string, unknown>,

    load(state) {
      loading = true;
      try {
        Blockly.serialization.workspaces.load(state, workspace);
      } finally {
        loading = false;
      }
      notifyContent.flush();
    },

    clear() {
      loading = true;
      try {
        workspace.clear();
      } finally {
        loading = false;
      }
      notifyContent.flush();
    },

    relocalize(lang) {
      const state = editor.save();
      setupBlocks(lang);
      workspace.updateToolbox(buildToolboxDefinition({ search: true }));
      editor.load(state);
    },

    setTheme(theme) {
      workspace.setTheme(getBlocklyTheme(theme));
    },

    setGrid(enabled) {
      host.classList.toggle('no-grid', !enabled);
    },

    setSearchQuery(q) {
      query = q;
      const toolbox = workspace.getToolbox();
      if (!toolbox) return;
      if (q.trim() === '') {
        toolbox.clearSelection();
        return;
      }
      // La categoría de búsqueda es la primera: se selecciona o, si ya lo está, se recalcula su contenido.
      if (toolbox.getSelectedItem() === toolbox.getToolboxItems()[0]) toolbox.refreshSelection();
      else toolbox.selectItemByPosition(0);
    },

    selectBlock(id) {
      const block = workspace.getBlockById(id);
      if (!block) return;
      workspace.centerOnBlock(id);
      Blockly.common.setSelected(block);
    },

    blockCount: () => workspace.getAllBlocks(false).filter((b) => !b.isShadow()).length,

    onContentChange: (fn) => void contentListeners.push(fn),
    onSelectionChange: (fn) => void selectionListeners.push(fn),
  };

  return editor;
}

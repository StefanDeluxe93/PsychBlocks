// Orquestador: conecta el editor de bloques, la generación de Lua, los paneles y los archivos.

import * as Blockly from 'blockly/core';
import { storageGet, storageRemove, storageSet } from '../core/storage';
import { debounce, Store } from '../core/store';
import { analyzeBlocks, syntaxDiagnostic, type Diagnostic } from '../diagnostics/rules';
import { createEditor } from '../editor/workspace';
import { setupBlocks } from '../editor/runtime';
import { detectInitialLang, getLang, initLang, LANGS, onLangChange, setLang, t, translateDom, type Lang } from '../i18n';
import { generateLua } from '../lua/generate';
import { checkLuaSyntax } from '../lua/syntax';
import { downloadText, readFileText } from '../project/files';
import { parseProject, PROJECT_EXTENSION, safeFileName, serializeProject, type PsbProject } from '../project/format';
import { getEffectiveTheme, onThemeChange, setThemeMode, watchSystemTheme } from '../theme/theme';
import { renderDiagnostics } from './panels/diagnostics';
import { renderInspector } from './panels/inspector';
import { createLuaPreview } from './panels/preview';
import { loadSettings, saveSettings, type Settings } from './settings';
import type { AppState, SideTab } from './state';
import { setupMenu, setupSplitter, toast } from './ui';

const AUTOSAVE_KEY = 'autosave';

function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Falta el elemento #${id} en index.html`);
  return node as T;
}

export interface AppHandle {
  editor: ReturnType<typeof createEditor>;
  store: Store<AppState>;
}

export function startApp(): AppHandle {
  // ── Idioma, tema y ajustes ──────────────────────────────────────────────
  const lang = detectInitialLang();
  initLang(lang);
  const settings: Settings = loadSettings();
  setThemeMode(settings.theme);
  watchSystemTheme();
  setupBlocks(lang);
  translateDom();

  // ── Elementos ───────────────────────────────────────────────────────────
  const nameInput = byId<HTMLInputElement>('project-name');
  const sidePanel = byId('side-panel');
  const inspectorHost = byId('tab-inspector');
  const bottomPanel = byId('bottom-panel');
  const diagList = byId('diag-list');
  const diagSummary = byId('diag-summary');
  const fileInput = byId<HTMLInputElement>('file-input');
  const settingsDialog = byId<HTMLDialogElement>('settings-dialog');
  const copyBtn = byId<HTMLButtonElement>('btn-copy');
  const editBtn = byId<HTMLButtonElement>('btn-edit');
  const backBtn = byId<HTMLButtonElement>('btn-back');
  const banner = byId('manual-banner');
  const wrapCheck = byId<HTMLInputElement>('chk-wrap');
  const exportBtn = byId<HTMLButtonElement>('act-export');
  const langSelect = byId<HTMLSelectElement>('lang-select');

  // ── Editor de bloques y vista previa ────────────────────────────────────
  const editor = createEditor(byId('blockly-host'), { theme: getEffectiveTheme(), grid: settings.grid });
  const preview = createLuaPreview(byId('lua-editor'));
  preview.setPlaceholder(t('lua.empty'));
  preview.setWrap(settings.wrap);

  const store = new Store<AppState>({
    projectName: t('project.defaultName'),
    nameIsDefault: true,
    createdAt: new Date().toISOString(),
    dirty: false,
    luaOverride: null,
    generatedLua: '',
    lua: '',
    syntax: null,
    blockDiagnostics: [],
    blockCount: 0,
    selectedBlockId: null,
    autosavedAt: null,
    sideTab: 'lua',
  });

  let suppressDirty = false;

  // ── Recalcular código y diagnóstico ─────────────────────────────────────
  let syntaxToken = 0;
  const lastWarnings = new WeakMap<Blockly.Block, string | null>();

  function runSyntaxCheck(code: string): void {
    const token = ++syntaxToken;
    store.set({ syntax: 'checking' });
    void checkLuaSyntax(code)
      .then((result) => {
        if (token === syntaxToken) store.set({ syntax: result });
      })
      .catch(() => {
        if (token === syntaxToken) store.set({ syntax: null });
      });
  }

  /** Muestra el aviso en el propio bloque (icono de advertencia) además de en el panel. */
  function syncBlockWarnings(diagnostics: readonly Diagnostic[]): void {
    const byBlock = new Map<string, string[]>();
    for (const d of diagnostics) {
      if (d.blockId && d.severity !== 'info') byBlock.set(d.blockId, [...(byBlock.get(d.blockId) ?? []), t(d.key, d.params)]);
    }
    Blockly.Events.disable();
    try {
      for (const block of editor.workspace.getAllBlocks(false)) {
        const text = byBlock.get(block.id)?.join('\n') ?? null;
        if (lastWarnings.get(block) === text) continue;
        lastWarnings.set(block, text);
        block.setWarningText(text);
      }
    } finally {
      Blockly.Events.enable();
    }
  }

  function recompute(): void {
    const s = store.get();
    const generated = generateLua(editor.workspace, s.projectName);
    const lua = s.luaOverride ?? generated;
    const blockDiagnostics = analyzeBlocks(editor.workspace);
    syncBlockWarnings(blockDiagnostics);
    store.set({ generatedLua: generated, lua, blockDiagnostics, blockCount: editor.blockCount() });
    if (lastCheckedLua === null || lua !== lastCheckedLua) {
      lastCheckedLua = lua;
      runSyntaxCheck(lua);
    }
  }
  let lastCheckedLua: string | null = null;

  const allDiagnostics = (): Diagnostic[] => {
    const s = store.get();
    return [...syntaxDiagnostic(s.syntax === 'checking' ? null : s.syntax), ...s.blockDiagnostics];
  };

  // ── Autoguardado en el navegador ────────────────────────────────────────
  const currentProject = (): PsbProject => {
    const s = store.get();
    return serializeProject({ name: s.projectName, workspace: editor.save(), luaOverride: s.luaOverride, createdAt: s.createdAt });
  };

  const autosave = debounce(() => {
    if (!settings.autosave) return;
    if (storageSet(AUTOSAVE_KEY, JSON.stringify(currentProject()))) store.set({ autosavedAt: Date.now() });
  }, 1200);

  // ── Cargar un proyecto en el editor ─────────────────────────────────────
  function applyProject(project: PsbProject, isDefaultName = false): void {
    const backup = editor.save();
    suppressDirty = true;
    try {
      editor.load(project.workspace);
    } catch {
      editor.load(backup);
      suppressDirty = false;
      toast(t('error.badWorkspace'), 'error');
      return;
    }
    suppressDirty = false;
    lastCheckedLua = null;
    store.set({
      projectName: project.name,
      nameIsDefault: isDefaultName,
      createdAt: project.createdAt,
      luaOverride: project.luaOverride ?? null,
      dirty: false,
      selectedBlockId: null,
    });
    nameInput.value = project.name;
    recompute();
  }

  // ── Acciones de archivo ─────────────────────────────────────────────────
  const confirmDiscard = () => !store.get().dirty || window.confirm(t('confirm.discard'));

  function newProject(): void {
    if (!confirmDiscard()) return;
    suppressDirty = true;
    editor.clear();
    suppressDirty = false;
    lastCheckedLua = null;
    store.set({
      projectName: t('project.defaultName'),
      nameIsDefault: true,
      createdAt: new Date().toISOString(),
      luaOverride: null,
      dirty: false,
      selectedBlockId: null,
      autosavedAt: null,
    });
    nameInput.value = store.get().projectName;
    storageRemove(AUTOSAVE_KEY);
    recompute();
    toast(t('toast.newProject'));
  }

  function saveProject(): void {
    const project = currentProject();
    const fileName = safeFileName(project.name, PROJECT_EXTENSION, 'project');
    downloadText(fileName, JSON.stringify(project, null, 2), 'application/json');
    store.set({ dirty: false });
    toast(t('toast.saved', { name: fileName }));
  }

  function exportLua(): void {
    const { lua, projectName } = store.get();
    if (lua.trim() === '') {
      toast(t('toast.nothingToExport'));
      return;
    }
    const fileName = safeFileName(projectName, '.lua');
    downloadText(fileName, lua, 'text/plain');
    toast(t('toast.exported', { name: fileName }));
  }

  async function openFile(file: File): Promise<void> {
    let text: string;
    try {
      text = await readFileText(file);
    } catch (err) {
      toast(t('error.openFile', { reason: err instanceof Error ? err.message : String(err) }), 'error');
      return;
    }
    const result = parseProject(text);
    if (!result.ok) {
      const message =
        result.reason === 'newer'
          ? t('error.newerVersion', { version: result.version ?? '?' })
          : result.reason === 'workspace'
            ? t('error.badWorkspace')
            : t('error.invalidProject');
      toast(message, 'error');
      return;
    }
    if (!confirmDiscard()) return;
    applyProject(result.project);
    toast(t('toast.opened', { name: result.project.name }));
  }

  byId('act-new').addEventListener('click', newProject);
  byId('act-save').addEventListener('click', saveProject);
  exportBtn.addEventListener('click', exportLua);
  byId('act-open').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    fileInput.value = ''; // permite volver a abrir el mismo archivo
    if (file) void openFile(file);
  });
  setupMenu(byId<HTMLButtonElement>('btn-file'), byId('file-menu-list'));

  document.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === 's') (e.preventDefault(), saveProject());
    else if (key === 'o') (e.preventDefault(), fileInput.click());
    else if (key === 'e') (e.preventDefault(), exportLua());
  });

  window.addEventListener('beforeunload', (e) => {
    const s = store.get();
    if (s.dirty && !(settings.autosave && s.autosavedAt)) e.preventDefault();
  });

  // ── Nombre del proyecto ─────────────────────────────────────────────────
  const refreshName = debounce(() => recompute(), 300);
  nameInput.addEventListener('input', () => {
    store.set({ projectName: nameInput.value, nameIsDefault: false, dirty: true });
    refreshName();
    autosave();
  });
  nameInput.addEventListener('blur', () => {
    if (nameInput.value.trim() === '') {
      nameInput.value = t('project.defaultName');
      store.set({ projectName: nameInput.value, nameIsDefault: true });
      recompute();
    }
  });

  // ── Cambios en los bloques ──────────────────────────────────────────────
  editor.onContentChange(() => {
    if (!suppressDirty) store.set({ dirty: true });
    recompute();
    autosave();
  });
  editor.onSelectionChange((id) => store.set({ selectedBlockId: id }));

  // ── Pestañas del panel derecho ──────────────────────────────────────────
  function setTab(tab: SideTab): void {
    store.set({ sideTab: tab });
  }
  document.querySelectorAll<HTMLButtonElement>('[role="tab"][data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab as SideTab));
  });

  // ── Edición manual del Lua ──────────────────────────────────────────────
  copyBtn.addEventListener('click', () => {
    const text = store.get().lua;
    navigator.clipboard.writeText(text).then(
      () => toast(t('toast.copied')),
      () => toast(t('toast.copyFailed'), 'error'),
    );
  });
  editBtn.addEventListener('click', () => {
    if (!window.confirm(t('confirm.manualEdit'))) return;
    store.set({ luaOverride: store.get().lua, dirty: true });
    autosave();
  });
  backBtn.addEventListener('click', () => {
    if (!window.confirm(t('confirm.backToBlocks'))) return;
    store.set({ luaOverride: null, dirty: true });
    recompute();
    autosave();
  });
  preview.onUserEdit((code) => {
    lastCheckedLua = code;
    store.set({ luaOverride: code, lua: code, dirty: true });
    runSyntaxCheck(code);
    autosave();
  });
  wrapCheck.checked = settings.wrap;
  wrapCheck.addEventListener('change', () => updateSettings({ wrap: wrapCheck.checked }));

  // ── Diagnóstico, barra inferior y panel lateral en pantallas pequeñas ───
  const handlers = {
    onSelectBlock: (id: string) => editor.selectBlock(id),
    onGotoLine: (line: number) => {
      setTab('lua');
      sidePanel.classList.add('open');
      preview.revealLine(line);
    },
  };
  byId('btn-bottom').addEventListener('click', (e) => {
    const collapsed = bottomPanel.classList.toggle('collapsed');
    (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(!collapsed));
  });
  const toggleSide = byId<HTMLButtonElement>('btn-toggle-side');
  toggleSide.addEventListener('click', () => {
    const open = sidePanel.classList.toggle('open');
    toggleSide.setAttribute('aria-pressed', String(open));
  });
  setupSplitter(byId('splitter'), byId('main'));

  // ── Búsqueda de bloques ─────────────────────────────────────────────────
  // (el campo vive en la barra del editor; ver más abajo, se crea en el DOM del panel)
  const searchInput = createSearchBox(byId('blockly-host').parentElement as HTMLElement, (q) => editor.setSearchQuery(q));

  // ── Ajustes ─────────────────────────────────────────────────────────────
  const setTheme = byId<HTMLSelectElement>('set-theme');
  const setLangSel = byId<HTMLSelectElement>('set-lang');
  const setAutosave = byId<HTMLInputElement>('set-autosave');
  const setGrid = byId<HTMLInputElement>('set-grid');
  const setWrap = byId<HTMLInputElement>('set-wrap');

  function updateSettings(patch: Partial<Settings>): void {
    Object.assign(settings, patch);
    saveSettings(settings);
    if (patch.theme !== undefined) setThemeMode(settings.theme);
    if (patch.grid !== undefined) editor.setGrid(settings.grid);
    if (patch.wrap !== undefined) {
      preview.setWrap(settings.wrap);
      wrapCheck.checked = setWrap.checked = settings.wrap;
    }
    if (patch.autosave === false) storageRemove(AUTOSAVE_KEY);
    if (patch.autosave === true) autosave();
    renderStatus();
  }

  const syncSettingsControls = () => {
    setTheme.value = settings.theme;
    setLangSel.value = getLang();
    langSelect.value = getLang();
    setAutosave.checked = settings.autosave;
    setGrid.checked = settings.grid;
    setWrap.checked = settings.wrap;
  };
  byId('btn-settings').addEventListener('click', () => {
    syncSettingsControls();
    settingsDialog.showModal();
  });
  setTheme.addEventListener('change', () => updateSettings({ theme: setTheme.value as Settings['theme'] }));
  setAutosave.addEventListener('change', () => updateSettings({ autosave: setAutosave.checked }));
  setGrid.addEventListener('change', () => updateSettings({ grid: setGrid.checked }));
  setWrap.addEventListener('change', () => updateSettings({ wrap: setWrap.checked }));
  setLangSel.addEventListener('change', () => setLang(setLangSel.value as Lang));
  langSelect.addEventListener('change', () => setLang(langSelect.value as Lang));
  byId('btn-theme').addEventListener('click', () => {
    updateSettings({ theme: getEffectiveTheme() === 'dark' ? 'light' : 'dark' });
    setTheme.value = settings.theme;
  });
  onThemeChange((theme) => editor.setTheme(theme));

  // ── Cambio de idioma en vivo ────────────────────────────────────────────
  onLangChange((l) => {
    editor.relocalize(l);
    translateDom();
    syncSettingsControls();
    preview.setPlaceholder(t('lua.empty'));
    searchInput.placeholder = t('search.placeholder');
    const s = store.get();
    if (s.nameIsDefault) {
      store.set({ projectName: t('project.defaultName') });
      nameInput.value = t('project.defaultName');
    }
    recompute();
    renderAll();
  });
  if (!LANGS.includes(getLang())) initLang('es');

  // ── Renderizado reactivo ────────────────────────────────────────────────
  function renderTabs(): void {
    const tab = store.get().sideTab;
    document.querySelectorAll<HTMLButtonElement>('[role="tab"][data-tab]').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tab));
    });
    byId('tab-lua').hidden = tab !== 'lua';
    inspectorHost.hidden = tab !== 'inspector';
  }

  function renderManualMode(): void {
    const manual = store.get().luaOverride !== null;
    preview.setEditable(manual);
    banner.hidden = !manual;
    backBtn.hidden = !manual;
    editBtn.hidden = manual;
  }

  function renderInspectorPanel(): void {
    const s = store.get();
    const block = s.selectedBlockId ? editor.workspace.getBlockById(s.selectedBlockId) : null;
    renderInspector(inspectorHost, block, allDiagnostics());
  }

  function renderDiagnosticsPanel(): void {
    renderDiagnostics(diagList, diagSummary, allDiagnostics(), handlers);
  }

  function setStatus(id: string, text: string, state?: 'ok' | 'warn' | 'error'): void {
    const node = byId(id);
    node.textContent = text;
    if (state) node.dataset.state = state;
    else delete node.dataset.state;
  }

  function renderStatus(): void {
    const s = store.get();
    const savedText = !s.dirty ? t('status.saved') : settings.autosave && s.autosavedAt ? t('status.autosaved') : t('status.unsaved');
    setStatus('st-saved', savedText, !s.dirty || (settings.autosave && s.autosavedAt) ? 'ok' : 'warn');
    setStatus('st-blocks', t('status.blocks', { n: s.blockCount }));
    setStatus('st-lines', t('status.lines', { n: s.lua === '' ? 0 : s.lua.split('\n').length - (s.lua.endsWith('\n') ? 1 : 0) }));
    if (s.syntax === 'checking') setStatus('st-syntax', t('status.syntaxChecking'));
    else if (s.syntax === null) setStatus('st-syntax', t('status.syntaxSkipped'));
    else if (s.syntax.ok) setStatus('st-syntax', t('status.syntaxOk'), 'ok');
    else setStatus('st-syntax', t('status.syntaxError', { line: s.syntax.line ?? '?' }), 'error');
    exportBtn.disabled = s.lua.trim() === '';
  }

  function renderAll(): void {
    renderTabs();
    renderManualMode();
    renderInspectorPanel();
    renderDiagnosticsPanel();
    renderStatus();
  }

  store.subscribe((s, prev) => {
    if (s.lua !== prev.lua) preview.setCode(s.lua);
    if (s.sideTab !== prev.sideTab) renderTabs();
    if (s.luaOverride !== prev.luaOverride && (s.luaOverride === null) !== (prev.luaOverride === null)) renderManualMode();
    if (s.selectedBlockId !== prev.selectedBlockId || s.blockDiagnostics !== prev.blockDiagnostics) renderInspectorPanel();
    if (s.syntax !== prev.syntax || s.blockDiagnostics !== prev.blockDiagnostics) renderDiagnosticsPanel();
    renderStatus();
  });

  // ── Arranque: restaurar el último autoguardado ──────────────────────────
  syncSettingsControls();
  const saved = storageGet(AUTOSAVE_KEY);
  let restored = false;
  if (saved && settings.autosave) {
    const parsed = parseProject(saved);
    const hasBlocks =
      parsed.ok && Array.isArray((parsed.project.workspace as { blocks?: { blocks?: unknown[] } }).blocks?.blocks) &&
      ((parsed.project.workspace as { blocks: { blocks: unknown[] } }).blocks.blocks.length > 0);
    if (parsed.ok && hasBlocks) {
      applyProject(parsed.project);
      restored = true;
      store.set({ dirty: true, autosavedAt: Date.now() });
    }
  }
  if (!restored) {
    nameInput.value = store.get().projectName;
    recompute();
  }
  renderAll();
  preview.setCode(store.get().lua);
  if (restored) toast(t('toast.restored'));

  return { editor, store };
}

/** Campo de búsqueda de bloques, superpuesto en la parte superior de la caja de herramientas. */
function createSearchBox(host: HTMLElement, onQuery: (q: string) => void): HTMLInputElement {
  const wrap = document.createElement('div');
  wrap.className = 'block-search';
  const input = document.createElement('input');
  input.type = 'search';
  input.placeholder = t('search.placeholder');
  input.setAttribute('aria-label', t('search.placeholder'));
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.addEventListener('input', () => onQuery(input.value));
  wrap.append(input);
  host.append(wrap);
  return input;
}

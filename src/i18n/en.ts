// UI texts in English. Every key must match es.ts (the compiler enforces it).
// Psych Engine API block texts live inside each module (src/modules/*).

import type { es } from './es';

export const en: Record<keyof typeof es, string> = {
  'app.name': 'PsychBlocks',
  'app.engineBadge': 'Psych Engine 1.0.4',
  'app.loading': 'Loading…',

  // Top bar
  'topbar.projectName': 'Project name',
  'topbar.file': 'File',
  'topbar.settings': 'Settings',
  'topbar.language': 'Language',
  'topbar.theme': 'Toggle light/dark theme',
  'topbar.togglePanel': 'Show or hide the Lua panel',
  'file.new': 'New project',
  'file.open': 'Open project…',
  'file.save': 'Save project (.psblocks)',
  'file.exportLua': 'Export script (.lua)',

  // Panels
  'panel.lua': 'Lua',
  'panel.inspector': 'Properties',
  'panel.diagnostics': 'Diagnostics',
  'panel.collapse': 'Show or hide diagnostics',

  // Lua preview
  'lua.copy': 'Copy',
  'lua.edit': 'Edit by hand',
  'lua.backToBlocks': 'Back to blocks',
  'lua.wrap': 'Wrap lines',
  'lua.manualBanner':
    'Manual editing: changes to the blocks no longer update this code. This exact text is what gets exported.',
  'lua.empty': '-- Drag blocks into the workspace and the Lua code will appear here.',

  // Properties (inspector)
  'inspector.empty': 'Select a block to see its information.',
  'inspector.module': 'Module',
  'inspector.luaFunction': 'Lua function',
  'inspector.params': 'Parameters',
  'inspector.noParams': 'This block has no parameters.',
  'inspector.type': 'Type',
  'inspector.default': 'Default value',
  'inspector.snippet': 'Code for this block',
  'inspector.problems': 'Detected problems',
  'inspector.callbackParams': 'Parameters it receives',
  'inspector.coreModule': 'Standard blocks',
  'inspector.type.String': 'Text',
  'inspector.type.Number': 'Number',
  'inspector.type.Boolean': 'True/false',
  'inspector.type.Color': 'Color',
  'inspector.type.Any': 'Any value',
  'inspector.type.List': 'List',
  'inspector.type.dropdown': 'Option',
  'inspector.optional': 'optional',

  // Diagnostics
  'diag.empty': 'No problems. All good.',
  'diag.summary': '{errors} errors, {warnings} warnings',
  'diag.line': 'line {line}',
  'diag.syntax': 'Lua syntax error: {message}',
  'diag.duplicateCallback':
    'The {name} callback is defined more than once. Psych Engine only uses the last one; merge them into a single block.',
  'diag.looseBlock':
    'This block is outside any callback: it would run when the script loads, before the game is ready. Put it inside onCreate or another callback.',
  'diag.emptyArg': 'The "{param}" parameter is empty.',
  'diag.paramOutside': 'The "{param}" parameter only exists inside a callback that receives it.',
  'diag.paramWrongCallback': 'The {callback} callback does not receive a parameter named "{param}".',
  'diag.disabledBlock': 'This block is disabled and does not appear in the generated Lua.',
  'diag.noCallbacks': 'There are no callback blocks: the script will do nothing when run in the game.',

  // Status bar
  'status.saved': 'Saved',
  'status.unsaved': 'Unsaved changes',
  'status.autosaved': 'Autosaved',
  'status.blocks': '{n} blocks',
  'status.lines': '{n} lines of Lua',
  'status.syntaxOk': 'Valid Lua',
  'status.syntaxError': 'Syntax error (line {line})',
  'status.syntaxChecking': 'Checking Lua…',
  'status.syntaxSkipped': 'Not checked',

  // Toasts and dialogs
  'toast.saved': 'Project saved: {name}',
  'toast.exported': 'Script exported: {name}',
  'toast.copied': 'Code copied to the clipboard',
  'toast.copyFailed': 'Could not copy. Select the text and copy it manually.',
  'toast.opened': 'Project opened: {name}',
  'toast.restored': 'Your last autosaved project was restored',
  'toast.newProject': 'New project created',
  'confirm.discard': 'You have unsaved changes. Discard them?',
  'confirm.backToBlocks': 'Your manual edits to the Lua code will be lost. Continue?',
  'confirm.manualEdit':
    'When you edit by hand, the code stops following the blocks. You can go back to the blocks at any time (manual changes are lost). Continue?',
  'error.openFile': 'Could not open the file: {reason}',
  'error.invalidProject': 'The file is not a valid PsychBlocks project.',
  'error.newerVersion':
    'This project was created with a newer version of PsychBlocks (format {version}). Update the app to open it.',
  'error.badWorkspace': 'The project content is damaged and could not be loaded.',

  // Settings
  'settings.title': 'Settings',
  'settings.theme': 'Theme',
  'settings.language': 'Language',
  'settings.autosave': 'Autosave in this browser',
  'settings.grid': 'Grid in the workspace',
  'settings.wrap': 'Wrap lines in the Lua view',
  'settings.close': 'Close',
  'theme.system': 'Automatic (follow system)',
  'theme.light': 'Light',
  'theme.dark': 'Dark',

  'cat.search': 'Search',
  'search.placeholder': 'Search blocks…',
  'search.hint': 'Type in the search box above',
  'search.empty': 'No results',
  'project.defaultName': 'Untitled project',
  'toast.nothingToExport': 'There is no Lua code to export yet',

  // Standard block categories (API ones live in each module)
  'cat.logic': 'Logic',
  'cat.loops': 'Loops',
  'cat.math': 'Math',
  'cat.text': 'Text',
  'cat.lists': 'Lists',
  'cat.variables': 'Variables',
  'cat.functions': 'Functions',
};

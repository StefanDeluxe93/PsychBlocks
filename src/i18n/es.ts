// Textos de la interfaz en español. Cada clave debe existir también en en.ts (el compilador lo comprueba).
// Los textos de los bloques de la API de Psych Engine viven dentro de cada módulo (src/modules/*).

export const es = {
  'app.name': 'PsychBlocks',
  'app.engineBadge': 'Psych Engine 1.0.4',
  'app.loading': 'Cargando…',

  // Barra superior
  'topbar.projectName': 'Nombre del proyecto',
  'topbar.file': 'Archivo',
  'topbar.settings': 'Ajustes',
  'topbar.language': 'Idioma',
  'topbar.theme': 'Cambiar tema claro/oscuro',
  'topbar.togglePanel': 'Mostrar u ocultar el panel de Lua',
  'file.new': 'Proyecto nuevo',
  'file.open': 'Abrir proyecto…',
  'file.save': 'Guardar proyecto (.psblocks)',
  'file.exportLua': 'Exportar script (.lua)',

  // Paneles
  'panel.lua': 'Lua',
  'panel.inspector': 'Propiedades',
  'panel.diagnostics': 'Diagnóstico',
  'panel.collapse': 'Mostrar u ocultar el diagnóstico',

  // Vista previa de Lua
  'lua.copy': 'Copiar',
  'lua.edit': 'Editar a mano',
  'lua.backToBlocks': 'Volver a los bloques',
  'lua.wrap': 'Ajustar líneas',
  'lua.manualBanner':
    'Edición manual: los cambios en los bloques ya no actualizan este código. Se exporta este texto tal cual.',
  'lua.empty': '-- Arrastra bloques al área de trabajo y el código Lua aparecerá aquí.',

  // Propiedades (inspector)
  'inspector.empty': 'Selecciona un bloque para ver su información.',
  'inspector.module': 'Módulo',
  'inspector.luaFunction': 'Función de Lua',
  'inspector.params': 'Parámetros',
  'inspector.noParams': 'Este bloque no tiene parámetros.',
  'inspector.type': 'Tipo',
  'inspector.default': 'Valor por defecto',
  'inspector.snippet': 'Código de este bloque',
  'inspector.problems': 'Problemas detectados',
  'inspector.callbackParams': 'Parámetros que recibe',
  'inspector.coreModule': 'Bloques estándar',
  'inspector.type.String': 'Texto',
  'inspector.type.Number': 'Número',
  'inspector.type.Boolean': 'Verdadero/falso',
  'inspector.type.Color': 'Color',
  'inspector.type.Any': 'Cualquier valor',
  'inspector.type.List': 'Lista',
  'inspector.type.dropdown': 'Opción',
  'inspector.optional': 'opcional',

  // Diagnóstico
  'diag.empty': 'Sin problemas. Todo en orden.',
  'diag.summary': '{errors} errores, {warnings} avisos',
  'diag.line': 'línea {line}',
  'diag.syntax': 'Error de sintaxis de Lua: {message}',
  'diag.duplicateCallback':
    'El callback {name} está repetido. Psych Engine solo usa el último definido; junta el contenido en un solo bloque.',
  'diag.looseBlock':
    'Este bloque está fuera de cualquier callback: se ejecutaría al cargar el script, antes de que el juego esté listo. Ponlo dentro de onCreate u otro callback.',
  'diag.emptyArg': 'El parámetro «{param}» está vacío.',
  'diag.paramOutside': 'El parámetro «{param}» solo existe dentro de un callback que lo reciba.',
  'diag.paramWrongCallback': 'El callback {callback} no recibe un parámetro llamado «{param}».',
  'diag.disabledBlock': 'Este bloque está desactivado y no aparece en el Lua generado.',
  'diag.noCallbacks': 'No hay bloques de callback: el script no hará nada al ejecutarse en el juego.',

  // Barra de estado
  'status.saved': 'Guardado',
  'status.unsaved': 'Cambios sin guardar',
  'status.autosaved': 'Autoguardado',
  'status.blocks': '{n} bloques',
  'status.lines': '{n} líneas de Lua',
  'status.syntaxOk': 'Lua válido',
  'status.syntaxError': 'Error de sintaxis (línea {line})',
  'status.syntaxChecking': 'Comprobando Lua…',
  'status.syntaxSkipped': 'Sin comprobar',

  // Avisos y diálogos
  'toast.saved': 'Proyecto guardado: {name}',
  'toast.exported': 'Script exportado: {name}',
  'toast.copied': 'Código copiado al portapapeles',
  'toast.copyFailed': 'No se pudo copiar. Selecciona el texto y cópialo manualmente.',
  'toast.opened': 'Proyecto abierto: {name}',
  'toast.restored': 'Se restauró tu último proyecto autoguardado',
  'toast.newProject': 'Proyecto nuevo creado',
  'confirm.discard': 'Hay cambios sin guardar. ¿Quieres descartarlos?',
  'confirm.backToBlocks': 'Se perderán tus ediciones manuales del código Lua. ¿Continuar?',
  'confirm.manualEdit':
    'Al editar a mano, el código deja de actualizarse con los bloques. Podrás volver a los bloques cuando quieras (se pierden los cambios manuales). ¿Continuar?',
  'error.openFile': 'No se pudo abrir el archivo: {reason}',
  'error.invalidProject': 'El archivo no es un proyecto de PsychBlocks válido.',
  'error.newerVersion':
    'Este proyecto se creó con una versión más nueva de PsychBlocks (formato {version}). Actualiza la aplicación para abrirlo.',
  'error.badWorkspace': 'El contenido del proyecto está dañado y no se pudo cargar.',

  // Ajustes
  'settings.title': 'Ajustes',
  'settings.theme': 'Tema',
  'settings.language': 'Idioma',
  'settings.autosave': 'Autoguardar en este navegador',
  'settings.grid': 'Cuadrícula en el área de trabajo',
  'settings.wrap': 'Ajustar líneas en la vista de Lua',
  'settings.close': 'Cerrar',
  'theme.system': 'Automático (según el sistema)',
  'theme.light': 'Claro',
  'theme.dark': 'Oscuro',

  'cat.search': 'Buscar',
  'search.placeholder': 'Buscar bloques…',
  'search.hint': 'Escribe en el buscador de arriba',
  'search.empty': 'Sin resultados',
  'project.defaultName': 'Proyecto sin título',
  'toast.nothingToExport': 'Todavía no hay código Lua para exportar',

  // Categorías de bloques estándar (las de la API están en cada módulo)
  'cat.logic': 'Lógica',
  'cat.loops': 'Bucles',
  'cat.math': 'Matemáticas',
  'cat.text': 'Texto',
  'cat.lists': 'Listas',
  'cat.variables': 'Variables',
  'cat.functions': 'Funciones',
} as const;

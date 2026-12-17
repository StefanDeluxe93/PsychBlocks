# Lista de control del desarrollo

## Hecho y verificado

- [x] Entorno inspeccionado; API oficial de Psych Engine 1.0.4 extraída (`reference/`)
- [x] Base: Vite + TypeScript estricto + Blockly + CodeMirror 6
- [x] 15 módulos de API + núcleo = 23 categorías de bloques (+ búsqueda)
- [x] 231 funciones, 47 callbacks y 94 variables cubiertos (prueba automática contra la referencia)
- [x] Generación de Lua + vista previa en vivo con resaltado
- [x] Comprobación de sintaxis real en el navegador (fengari-web)
- [x] Edición manual del Lua y vuelta a bloques
- [x] Diagnóstico (bloques sueltos, callbacks duplicados, textos vacíos, errores de sintaxis…)
- [x] Guardar/abrir `.psblocks`, exportar `.lua`, autoguardado y restauración
- [x] Español + inglés sin textos fijos en el código
- [x] Tema claro/oscuro/automático, ajustes persistentes
- [x] Diseño responsivo (panel derecho como cajón por debajo de 980 px)
- [x] 328 pruebas automáticas + pruebas manuales en Chrome real
- [x] Documentación (`README.md`, `docs/ARCHITECTURE.md`)

## Pendiente / ideas

- [ ] Probar scripts generados dentro de Psych Engine real (requiere el juego)
- [ ] Bloques de ayuda para tablas/diccionarios (`startTween` hoy usa «Lua en bruto»)
- [ ] Bloques auxiliares para propiedades frecuentes (`camHUD.alpha`, `boyfriend.x`…)
- [ ] Reconocer etiquetas de sprites ya creadas (desplegable en vez de texto libre)
- [ ] Bloque de Lua en bruto multilínea
- [ ] Diálogos propios en lugar de `window.confirm`
- [ ] Reducir el tamaño del paquete principal (≈1,3 MB: Blockly + CodeMirror)
- [ ] Más idiomas
- [ ] Versión de escritorio (fuera del alcance actual: solo web)

# PsychBlocks

Programa scripts Lua para **Psych Engine 1.0.4** (Friday Night Funkin') arrastrando bloques, sin escribir código.
Es una aplicación web: todo ocurre en tu navegador, no se envía nada a ningún servidor.

## Cómo usarlo

Necesitas [Node.js](https://nodejs.org) 22 o superior.

```bash
npm install        # instala las dependencias (solo la primera vez)
npm run dev        # abre la app en modo desarrollo (http://localhost:5173)
npm run build      # genera la versión final en la carpeta dist/
npm run preview    # prueba la versión final en tu equipo
npm test           # ejecuta las pruebas automáticas
```

La carpeta `dist/` es una web estática: se puede subir tal cual a GitHub Pages, Netlify o cualquier hosting.

## Qué incluye

- **Más de 230 bloques** que cubren toda la API Lua de Psych Engine 1.0.4 (funciones, variables y los 47 callbacks como `onCreate` o `onUpdate`), organizados en 24 categorías.
- **Vista previa de Lua en vivo** que se actualiza mientras arrastras bloques, con resaltado de sintaxis.
- **Comprobación de sintaxis real** del Lua generado (estado «Lua válido» o el error con su línea).
- **Edición manual**: botón «Editar a mano» para modificar el Lua directamente; «Volver a bloques» descarta esos cambios.
- **Diagnóstico**: avisa de bloques sueltos fuera de un callback, textos vacíos, callbacks duplicados, etc.
- **Proyectos `.psblocks`** (guardar/abrir), **exportar `.lua`**, autoguardado y restauración al reabrir.
- **Español e inglés**, tema claro/oscuro/automático, buscador de bloques, panel lateral adaptable a pantallas pequeñas.

Atajos: `Ctrl+S` guardar proyecto, `Ctrl+O` abrir, `Ctrl+E` exportar `.lua`.

## Cómo usar el script en el juego

1. Construye tu script con bloques y pulsa **Archivo → Exportar script (.lua)**.
2. Copia el `.lua` a `mods/<tu mod>/scripts/` (script global) o `mods/<tu mod>/data/<canción>/` (script de una canción) de Psych Engine.

## Limitaciones conocidas (sé honesto con lo que está probado)

- La API se verificó **contra el código fuente oficial** de Psych Engine 1.0.4 (nombres, parámetros y callbacks), pero los scripts **no se han ejecutado dentro del juego real**. Prueba tus scripts en el juego.
- La comprobación de sintaxis usa Lua 5.3 (fengari); Psych Engine usa LuaJIT (Lua 5.1). Para el código que generan los bloques es equivalente, pero a mano podrías escribir algo (por ejemplo `//`) que fengari acepte y LuaJIT no.
- `startTween` y similares que necesitan una tabla de valores se hacen con el bloque «Lua en bruto (expresión)». Ver `CHECKLIST.md`.

Documentación técnica: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Estado del desarrollo: [CHECKLIST.md](CHECKLIST.md).

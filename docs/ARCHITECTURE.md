# Arquitectura de PsychBlocks

Explicación en lenguaje sencillo de cómo está hecho y por qué.

## Idea general

```
Bloques (Blockly)  →  Generador de Lua  →  Vista previa (CodeMirror)  →  Exportar .lua
                                      ↘  Comprobación de sintaxis (fengari)
                                      ↘  Diagnóstico (reglas propias)
```

Todo vive en el navegador. No hay servidor.

## Carpetas

| Carpeta | Qué contiene |
|---|---|
| `src/modules/` | Un archivo por categoría de la API (sprites, tweens, cámaras…). Cada uno define sus bloques y sus textos ES/EN. |
| `src/editor/` | Conexión con Blockly: crear bloques, caja de herramientas, buscador, espacio de trabajo. |
| `src/lua/` | Generación del Lua y comprobación de sintaxis. |
| `src/project/` | Formato `.psblocks` y guardar/abrir archivos. |
| `src/diagnostics/` | Reglas que avisan de problemas (funciones puras, fáciles de probar). |
| `src/app/` | La aplicación: estado, paneles, ajustes y el orquestador `app.ts`. |
| `src/i18n/` | Español e inglés. Ningún texto de la interfaz está escrito a mano en el código. |
| `src/theme/`, `src/styles/` | Temas claro/oscuro con variables CSS. |
| `reference/` | `psych-1.0.4-api.json`: la API oficial extraída del código fuente de Psych Engine. |
| `tests/` | Pruebas automáticas. |

## Decisiones importantes

**1. Bloques descritos con datos, no con código repetido (DSL).** Cada función de Psych Engine es una línea
como `stmt('makeLuaSprite', [S('tag'), S('image'), N('x'), N('y')])`. De ahí salen automáticamente el bloque,
su generador de Lua, su sombra con valores por defecto y su ayuda. Añadir una función nueva es añadir una línea
y sus textos ES/EN.

**2. La API se extrae del código oficial.** `npm run extract-api` lee el código de Psych Engine 1.0.4 y genera
`reference/psych-1.0.4-api.json` (246 funciones, 94 variables, 47 callbacks). Una prueba compara nuestros
bloques con ese archivo: si falta una función, un callback con parámetros distintos o aparece una función
obsoleta, la prueba falla. Las 15 funciones obsoletas (*deprecated*) no tienen bloque a propósito.

**3. Un módulo por categoría, independientes.** Cada módulo trae sus propios textos y se registra solo.
Se pueden añadir o quitar sin tocar el resto.

**4. Comprobación de sintaxis con fengari-web.** Fengari es una máquina virtual de Lua escrita en JavaScript.
Solo **compila** (nunca ejecuta) el código para ver si es válido. Se carga bajo demanda en un archivo aparte.
Usamos `fengari-web` y no `fengari` porque el segundo necesita piezas de Node.js (`process`, `fs`) que no existen
en el navegador. Limitación: fengari es Lua 5.3 y Psych Engine usa LuaJIT.

**5. Modo de edición manual.** Mientras se edita a mano, el Lua escrito sustituye al generado
(`luaOverride` en el estado y en el proyecto). «Volver a bloques» lo descarta tras pedir confirmación.
Así nunca se pierde el trabajo por sorpresa.

**6. Bloques especiales.** `psb_color` (selector de color hexadecimal), `psb_raw_lua` y `psb_raw_lua_expr`
(Lua escrito a mano, para lo que los bloques no cubren, como las tablas de `startTween`),
`psb_cbparam` (usa un parámetro del callback, p. ej. `elapsed`), `psb_return` y `psb_global`.

**7. Cambio de idioma sin perder nada.** Se guarda el espacio de trabajo, se redefinen los bloques en el idioma
nuevo, se actualiza la caja de herramientas y se vuelve a cargar.

**8. Formato `.psblocks`.** JSON con `format`, `version`, versión del motor y de la app, nombre, fechas,
el espacio de trabajo y, si existe, el Lua manual. Se valida de forma estricta al abrir y se rechazan versiones
más nuevas que la de la app.

## Pruebas

`npm test` ejecuta 328 pruebas:

- cada bloque tiene traducción ES y EN con los mismos marcadores (`%1`, `%2`…);
- todos los bloques de la caja de herramientas generan Lua que compila, en ES y en EN;
- cobertura de la API oficial (funciones, callbacks con sus parámetros exactos, variables);
- reglas de diagnóstico;
- formato de proyecto (ida y vuelta, validación, nombres de archivo);
- todas las claves de traducción usadas en el código existen en ambos idiomas.

Además se probó a mano en Chrome (con automatización): carga sin errores de consola, menú de bloques,
búsqueda, arrastrar bloques, inspector, edición manual con error de sintaxis, restauración tras recargar,
cambio de idioma, tema oscuro, guardar `.psblocks`, exportar `.lua` y vista estrecha.

## Qué NO está probado

Ningún script generado se ha ejecutado dentro de Psych Engine real. Las firmas de las funciones coinciden con el
código fuente oficial, pero el comportamiento en el juego debe comprobarse jugando.

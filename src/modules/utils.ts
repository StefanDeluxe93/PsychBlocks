// Utilidades: mensajes de depuración, números aleatorios, texto y traducciones.

import { N, S, V, L, stmt, val } from './dsl';
import type { PsychModule } from './types';

const g = (n: string) => `grp.utils.${n}`;

export const utilsModule: PsychModule = {
  id: 'utils',
  colour: '#6B7A90',
  blocks: [
    stmt('debugPrint', [V('text', 'Hola'), S('color', 'WHITE')], { group: g('debug') }),
    stmt('close', [], { group: g('debug') }),
    val('getRandomInt', 'Number', [N('min', 0), N('max', 10), S('exclude')], { group: g('random') }),
    val('getRandomFloat', 'Number', [N('min', 0), N('max', 1), S('exclude')], { group: g('random') }),
    val('getRandomBool', 'Boolean', [N('chance', 50)], { group: g('random') }),
    val('stringStartsWith', 'Boolean', [S('str', 'texto'), S('start', 'te')], { group: g('text') }),
    val('stringEndsWith', 'Boolean', [S('str', 'texto'), S('end', 'to')], { group: g('text') }),
    val('stringSplit', 'List', [S('str', 'a,b,c'), S('split', ',')], { group: g('text') }),
    val('stringTrim', 'String', [S('str', ' texto ')], { group: g('text') }),
    val('getTranslationPhrase', 'String', [S('key'), S('defaultPhrase'), L('values')], { group: g('lang') }),
    val('getFileTranslation', 'String', [S('key', 'archivo.png')], { group: g('lang') }),
  ],
  messages: {
    es: {
      'cat.utils': 'Utilidades',
      'grp.utils.debug': 'Depuración',
      'grp.utils.random': 'Aleatorios',
      'grp.utils.text': 'Texto',
      'grp.utils.lang': 'Idiomas del mod',
      psb_debugPrint: 'mostrar en pantalla %1 con color %2',
      psb_close: 'cerrar este script',
      psb_getRandomInt: 'entero aleatorio entre %1 y %2, excluyendo %3',
      psb_getRandomFloat: 'decimal aleatorio entre %1 y %2, excluyendo %3',
      psb_getRandomBool: '¿aleatorio verdadero con probabilidad %1 (0 a 100)?',
      psb_stringStartsWith: '¿%1 empieza con %2?',
      psb_stringEndsWith: '¿%1 termina con %2?',
      psb_stringSplit: 'dividir %1 por %2',
      psb_stringTrim: 'quitar espacios de %1',
      psb_getTranslationPhrase: 'frase traducida %1 (por defecto %2) con valores %3',
      psb_getFileTranslation: 'archivo traducido %1',
      'psb_getRandomInt.tip': 'En «excluyendo» escribe los números a evitar separados por comas, por ejemplo 2,5.',
      'psb_debugPrint.tip': 'Muestra el texto arriba a la izquierda en el juego (útil para depurar).',
    },
    en: {
      'cat.utils': 'Utilities',
      'grp.utils.debug': 'Debugging',
      'grp.utils.random': 'Random',
      'grp.utils.text': 'Text',
      'grp.utils.lang': 'Mod languages',
      psb_debugPrint: 'show on screen %1 with color %2',
      psb_close: 'close this script',
      psb_getRandomInt: 'random integer between %1 and %2, excluding %3',
      psb_getRandomFloat: 'random decimal between %1 and %2, excluding %3',
      psb_getRandomBool: 'random true with chance %1 (0 to 100)?',
      psb_stringStartsWith: 'does %1 start with %2?',
      psb_stringEndsWith: 'does %1 end with %2?',
      psb_stringSplit: 'split %1 by %2',
      psb_stringTrim: 'trim spaces from %1',
      psb_getTranslationPhrase: 'translated phrase %1 (default %2) with values %3',
      psb_getFileTranslation: 'translated file %1',
      'psb_getRandomInt.tip': 'In "excluding" type the numbers to avoid separated by commas, for example 2,5.',
      'psb_debugPrint.tip': 'Shows the text at the top left of the game (handy for debugging).',
    },
  },
};

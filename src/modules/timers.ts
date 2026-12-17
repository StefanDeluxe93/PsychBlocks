// Temporizadores. Al terminar llaman al callback onTimerCompleted(tag, loops, loopsLeft).

import { N, S, stmt } from './dsl';
import type { PsychModule } from './types';

export const timersModule: PsychModule = {
  id: 'timers',
  colour: '#C99A00',
  blocks: [
    stmt('runTimer', [S('tag', 'temporizador'), N('time', 1), N('loops', 1)]),
    stmt('cancelTimer', [S('tag', 'temporizador')]),
  ],
  messages: {
    es: {
      'cat.timers': 'Temporizadores',
      psb_runTimer: 'iniciar temporizador %1 de %2 s, repetir %3 veces',
      psb_cancelTimer: 'cancelar temporizador %1',
      'psb_runTimer.tip': 'Al terminar se ejecuta el callback «al terminar un temporizador» (onTimerCompleted).',
    },
    en: {
      'cat.timers': 'Timers',
      psb_runTimer: 'start timer %1 for %2 s, repeat %3 times',
      psb_cancelTimer: 'cancel timer %1',
      'psb_runTimer.tip': 'When it finishes, the "when a timer finishes" callback (onTimerCompleted) runs.',
    },
  },
};

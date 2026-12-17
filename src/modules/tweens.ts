// Tweens (animaciones suaves de valores) sobre objetos, cámaras y notas.

import { C, D, N, S, X, stmt } from './dsl';
import { CAMERAS, EASES } from './shared';
import type { Arg, BlockDef, PsychModule } from './types';

const g = (n: string) => `grp.tweens.${n}`;
const ease: Arg = D('ease', EASES, 'linear');

/** doTweenX(tag, vars, value, duration, ease) y sus variantes. */
const objectTween = (fn: string, value: number): BlockDef =>
  stmt(fn, [S('tag', 'tween'), S('vars', 'sprite'), N('value', value), N('duration', 1), ease], { group: g('object') });

/** noteTweenX(tag, note, value, duration, ease) y sus variantes. */
const noteTween = (fn: string, value: number): BlockDef =>
  stmt(fn, [S('tag', 'noteTween'), N('note'), N('value', value), N('duration', 1), ease], { group: g('note') });

export const tweensModule: PsychModule = {
  id: 'tweens',
  colour: '#F08C00',
  blocks: [
    objectTween('doTweenX', 0),
    objectTween('doTweenY', 0),
    objectTween('doTweenAngle', 90),
    objectTween('doTweenAlpha', 1),
    stmt('doTweenZoom', [S('tag', 'tween'), D('camera', CAMERAS, 'camGame'), N('value', 1), N('duration', 1), ease], { group: g('object') }),
    stmt('doTweenColor', [S('tag', 'tween'), S('vars', 'sprite'), C('targetColor', 'FF0000'), N('duration', 1), ease], { group: g('object') }),
    noteTween('noteTweenX', 0),
    noteTween('noteTweenY', 0),
    noteTween('noteTweenAngle', 90),
    noteTween('noteTweenAlpha', 1),
    noteTween('noteTweenDirection', 90),
    stmt('startTween', [S('tag', 'tween'), S('vars', 'sprite'), X('values'), N('duration', 1), X('options')], { group: g('advanced') }),
    stmt('cancelTween', [S('tag', 'tween')], { group: g('advanced') }),
  ],
  messages: {
    es: {
      'cat.tweens': 'Tweens',
      'grp.tweens.object': 'Objetos y cámaras',
      'grp.tweens.note': 'Notas (strums)',
      'grp.tweens.advanced': 'Avanzado',
      psb_doTweenX: 'tween %1: mover x de %2 a %3 en %4 s con %5',
      psb_doTweenY: 'tween %1: mover y de %2 a %3 en %4 s con %5',
      psb_doTweenAngle: 'tween %1: ángulo de %2 a %3 en %4 s con %5',
      psb_doTweenAlpha: 'tween %1: transparencia de %2 a %3 en %4 s con %5',
      psb_doTweenZoom: 'tween %1: zoom de la cámara %2 a %3 en %4 s con %5',
      psb_doTweenColor: 'tween %1: color de %2 a %3 en %4 s con %5',
      psb_noteTweenX: 'tween %1: x de la nota (strum) %2 a %3 en %4 s con %5',
      psb_noteTweenY: 'tween %1: y de la nota (strum) %2 a %3 en %4 s con %5',
      psb_noteTweenAngle: 'tween %1: ángulo de la nota (strum) %2 a %3 en %4 s con %5',
      psb_noteTweenAlpha: 'tween %1: transparencia de la nota (strum) %2 a %3 en %4 s con %5',
      psb_noteTweenDirection: 'tween %1: dirección de la nota (strum) %2 a %3 en %4 s con %5',
      psb_startTween: 'tween %1 sobre %2 con valores %3 en %4 s y opciones %5',
      psb_cancelTween: 'cancelar tween %1',
      'psb_startTween.tip':
        'Para los valores y las opciones conecta un bloque «expresión Lua» como {x = 100, y = 50} y {ease = "quadOut"}.',
    },
    en: {
      'cat.tweens': 'Tweens',
      'grp.tweens.object': 'Objects and cameras',
      'grp.tweens.note': 'Notes (strums)',
      'grp.tweens.advanced': 'Advanced',
      psb_doTweenX: 'tween %1: move x of %2 to %3 in %4 s with %5',
      psb_doTweenY: 'tween %1: move y of %2 to %3 in %4 s with %5',
      psb_doTweenAngle: 'tween %1: angle of %2 to %3 in %4 s with %5',
      psb_doTweenAlpha: 'tween %1: alpha of %2 to %3 in %4 s with %5',
      psb_doTweenZoom: 'tween %1: zoom of camera %2 to %3 in %4 s with %5',
      psb_doTweenColor: 'tween %1: color of %2 to %3 in %4 s with %5',
      psb_noteTweenX: 'tween %1: x of note (strum) %2 to %3 in %4 s with %5',
      psb_noteTweenY: 'tween %1: y of note (strum) %2 to %3 in %4 s with %5',
      psb_noteTweenAngle: 'tween %1: angle of note (strum) %2 to %3 in %4 s with %5',
      psb_noteTweenAlpha: 'tween %1: alpha of note (strum) %2 to %3 in %4 s with %5',
      psb_noteTweenDirection: 'tween %1: direction of note (strum) %2 to %3 in %4 s with %5',
      psb_startTween: 'tween %1 on %2 with values %3 in %4 s and options %5',
      psb_cancelTween: 'cancel tween %1',
      'psb_startTween.tip':
        'For values and options, plug in a "Lua expression" block such as {x = 100, y = 50} and {ease = "quadOut"}.',
    },
  },
};

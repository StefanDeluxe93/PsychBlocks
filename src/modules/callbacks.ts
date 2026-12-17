// Callbacks: las funciones que Psych Engine llama en cada momento del juego.
// Los nombres y parámetros salen del código fuente de Psych Engine 1.0.4 (ver reference/psych-1.0.4-api.json).

import * as Blockly from 'blockly/core';
import { luaGenerator, Order } from 'blockly/lua';
import { t } from '../i18n';
import { D, hat } from './dsl';
import type { BlockDef, PsychModule } from './types';

const COLOUR = '#C24B99';

const NOTE = ['membersIndex', 'noteData', 'noteType', 'isSustainNote'];
const EVENT = ['name', 'value1', 'value2', 'strumTime'];

const g = (n: string) => `grp.cb.${n}`;

const hats: BlockDef[] = [
  // Script y ciclo de vida
  hat('onCreate', [], { group: g('script') }),
  hat('onCreatePost', [], { group: g('script') }),
  hat('onDestroy', [], { group: g('script') }),
  hat('onUpdate', ['elapsed'], { group: g('script') }),
  hat('onUpdatePost', ['elapsed'], { group: g('script') }),
  hat('onPause', [], { group: g('script') }),
  hat('onResume', [], { group: g('script') }),
  // Canción
  hat('onStartCountdown', [], { group: g('song') }),
  hat('onCountdownStarted', [], { group: g('song') }),
  hat('onCountdownTick', ['counter'], { group: g('song') }),
  hat('onSongStart', [], { group: g('song') }),
  hat('onEndSong', [], { group: g('song') }),
  hat('onBeatHit', [], { group: g('song') }),
  hat('onStepHit', [], { group: g('song') }),
  hat('onSectionHit', [], { group: g('song') }),
  hat('onMoveCamera', ['focus'], { group: g('song') }),
  // Notas
  hat('goodNoteHit', NOTE, { group: g('notes') }),
  hat('goodNoteHitPre', NOTE, { group: g('notes') }),
  hat('opponentNoteHit', NOTE, { group: g('notes') }),
  hat('opponentNoteHitPre', NOTE, { group: g('notes') }),
  hat('noteMiss', NOTE, { group: g('notes') }),
  hat('onSpawnNote', [...NOTE, 'strumTime'], { group: g('notes') }),
  hat('noteMissPress', ['direction'], { group: g('notes') }),
  // Teclas
  hat('onKeyPress', ['key'], { group: g('keys') }),
  hat('onKeyRelease', ['key'], { group: g('keys') }),
  hat('onKeyPressPre', ['key'], { group: g('keys') }),
  hat('onKeyReleasePre', ['key'], { group: g('keys') }),
  hat('onGhostTap', ['key'], { group: g('keys') }),
  // Puntuación
  hat('onUpdateScore', ['miss'], { group: g('score') }),
  hat('preUpdateScore', ['miss'], { group: g('score') }),
  hat('onRecalculateRating', [], { group: g('score') }),
  // Game Over
  hat('onGameOver', [], { group: g('gameover') }),
  hat('onGameOverStart', [], { group: g('gameover') }),
  hat('onGameOverConfirm', ['retry'], { group: g('gameover') }),
  // Eventos del chart
  hat('onEvent', EVENT, { group: g('events') }),
  hat('onEventPushed', EVENT, { group: g('events') }),
  hat('eventEarlyTrigger', EVENT, { group: g('events') }),
  // Respuestas a tweens, temporizadores y sonidos
  hat('onTimerCompleted', ['tag', 'loops', 'loopsLeft'], { group: g('async') }),
  hat('onTweenCompleted', ['tag', 'vars'], { group: g('async') }),
  hat('onSoundFinished', ['tag'], { group: g('async') }),
  // Diálogo y substates
  hat('onNextDialogue', ['counter'], { group: g('dialogue') }),
  hat('onSkipDialogue', ['counter'], { group: g('dialogue') }),
  hat('onCustomSubstateCreate', ['name'], { group: g('dialogue') }),
  hat('onCustomSubstateCreatePost', ['name'], { group: g('dialogue') }),
  hat('onCustomSubstateUpdate', ['name', 'elapsed'], { group: g('dialogue') }),
  hat('onCustomSubstateUpdatePost', ['name', 'elapsed'], { group: g('dialogue') }),
  hat('onCustomSubstateDestroy', ['name'], { group: g('dialogue') }),
];

/** Constantes que un callback puede devolver para controlar al motor. */
export const RETURN_CONSTANTS = [
  'Function_Continue',
  'Function_Stop',
  'Function_StopLua',
  'Function_StopHScript',
  'Function_StopAll',
] as const;

const returnBlock: BlockDef = {
  type: 'psb_return',
  shape: 'terminal',
  args: [D('value', RETURN_CONSTANTS, 'Function_Stop')],
  lua: ({ block }) => `return ${block.getFieldValue('A0')}\n`,
  covers: [...RETURN_CONSTANTS],
  group: g('flow'),
};

/** Mapa nombre-de-callback → parámetros (lo usan el bloque de parámetros y el diagnóstico). */
export const CALLBACK_PARAMS: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  hats.map((h) => [h.lua as string, h.hatParams ?? []]),
);

const ALL_PARAMS = [...new Set(Object.values(CALLBACK_PARAMS).flat())];

/** Devuelve el callback (bloque raíz) que contiene a este bloque, si lo hay. */
export function enclosingCallback(block: Blockly.Block): string | null {
  const root = block.getRootBlock();
  return root.type.startsWith('psb_cb_') ? root.type.slice('psb_cb_'.length) : null;
}

function setup(): void {
  // Bloque de parámetro: muestra solo los parámetros del callback que lo contiene.
  Blockly.Blocks['psb_cbparam'] = {
    init(this: Blockly.Block) {
      const options = function (this: Blockly.FieldDropdown): [string, string][] {
        const source = this.getSourceBlock();
        const cb = source ? enclosingCallback(source) : null;
        const names = cb && CALLBACK_PARAMS[cb].length > 0 ? CALLBACK_PARAMS[cb] : ALL_PARAMS;
        return names.map((n) => [n, n]);
      };
      this.appendDummyInput().appendField(new Blockly.FieldDropdown(options), 'NAME');
      this.setOutput(true, null);
      this.setColour(COLOUR);
      this.setTooltip(t('psb_cbparam.tip'));
    },
  };
  luaGenerator.forBlock['psb_cbparam'] = (block) => [String(block.getFieldValue('NAME')), Order.ATOMIC];
}

export const callbacksModule: PsychModule = {
  id: 'callbacks',
  colour: COLOUR,
  blocks: [...hats, returnBlock],
  setup,
  extraToolbox: [{ type: 'psb_cbparam', group: g('flow') }],
  messages: {
    es: {
      'cat.callbacks': 'Callbacks',
      'grp.cb.script': 'Script',
      'grp.cb.song': 'Canción',
      'grp.cb.notes': 'Notas',
      'grp.cb.keys': 'Teclas',
      'grp.cb.score': 'Puntuación',
      'grp.cb.gameover': 'Game Over',
      'grp.cb.events': 'Eventos del chart',
      'grp.cb.async': 'Tweens, temporizadores y sonidos',
      'grp.cb.dialogue': 'Diálogo y substates',
      'grp.cb.flow': 'Control del flujo',
      psb_cb_onCreate: 'al crear el script (onCreate)',
      psb_cb_onCreatePost: 'después de crear el juego (onCreatePost)',
      psb_cb_onDestroy: 'al cerrar el script (onDestroy)',
      psb_cb_onUpdate: 'en cada fotograma (onUpdate)',
      psb_cb_onUpdatePost: 'al final de cada fotograma (onUpdatePost)',
      psb_cb_onPause: 'al pausar (onPause)',
      psb_cb_onResume: 'al reanudar (onResume)',
      psb_cb_onStartCountdown: 'antes de la cuenta atrás (onStartCountdown)',
      psb_cb_onCountdownStarted: 'al empezar la cuenta atrás (onCountdownStarted)',
      psb_cb_onCountdownTick: 'en cada paso de la cuenta atrás (onCountdownTick)',
      psb_cb_onSongStart: 'al empezar la canción (onSongStart)',
      psb_cb_onEndSong: 'al terminar la canción (onEndSong)',
      psb_cb_onBeatHit: 'en cada beat (onBeatHit)',
      psb_cb_onStepHit: 'en cada step (onStepHit)',
      psb_cb_onSectionHit: 'en cada sección (onSectionHit)',
      psb_cb_onMoveCamera: 'al mover la cámara (onMoveCamera)',
      psb_cb_goodNoteHit: 'al acertar una nota (goodNoteHit)',
      psb_cb_goodNoteHitPre: 'justo antes de acertar una nota (goodNoteHitPre)',
      psb_cb_opponentNoteHit: 'cuando el rival toca una nota (opponentNoteHit)',
      psb_cb_opponentNoteHitPre: 'justo antes de que el rival toque una nota (opponentNoteHitPre)',
      psb_cb_noteMiss: 'al fallar una nota (noteMiss)',
      psb_cb_onSpawnNote: 'al aparecer una nota (onSpawnNote)',
      psb_cb_noteMissPress: 'al pulsar sin que haya nota (noteMissPress)',
      psb_cb_onKeyPress: 'al pulsar una tecla (onKeyPress)',
      psb_cb_onKeyRelease: 'al soltar una tecla (onKeyRelease)',
      psb_cb_onKeyPressPre: 'antes de procesar una pulsación (onKeyPressPre)',
      psb_cb_onKeyReleasePre: 'antes de procesar una tecla soltada (onKeyReleasePre)',
      psb_cb_onGhostTap: 'al hacer ghost tap (onGhostTap)',
      psb_cb_onUpdateScore: 'al actualizar la puntuación (onUpdateScore)',
      psb_cb_preUpdateScore: 'antes de actualizar la puntuación (preUpdateScore)',
      psb_cb_onRecalculateRating: 'al recalcular el rating (onRecalculateRating)',
      psb_cb_onGameOver: 'al perder (onGameOver)',
      psb_cb_onGameOverStart: 'al empezar la pantalla de Game Over (onGameOverStart)',
      psb_cb_onGameOverConfirm: 'al confirmar en Game Over (onGameOverConfirm)',
      psb_cb_onEvent: 'al ejecutarse un evento (onEvent)',
      psb_cb_onEventPushed: 'al cargarse un evento del chart (onEventPushed)',
      psb_cb_eventEarlyTrigger: 'para adelantar un evento (eventEarlyTrigger)',
      psb_cb_onTimerCompleted: 'al terminar un temporizador (onTimerCompleted)',
      psb_cb_onTweenCompleted: 'al terminar un tween (onTweenCompleted)',
      psb_cb_onSoundFinished: 'al terminar un sonido (onSoundFinished)',
      psb_cb_onNextDialogue: 'al pasar al siguiente diálogo (onNextDialogue)',
      psb_cb_onSkipDialogue: 'al saltar el diálogo (onSkipDialogue)',
      psb_cb_onCustomSubstateCreate: 'al crear un substate propio (onCustomSubstateCreate)',
      psb_cb_onCustomSubstateCreatePost: 'después de crear un substate propio (onCustomSubstateCreatePost)',
      psb_cb_onCustomSubstateUpdate: 'al actualizar un substate propio (onCustomSubstateUpdate)',
      psb_cb_onCustomSubstateUpdatePost: 'al final de actualizar un substate propio (onCustomSubstateUpdatePost)',
      psb_cb_onCustomSubstateDestroy: 'al cerrar un substate propio (onCustomSubstateDestroy)',
      psb_return: 'devolver %1',
      'psb_return.tip':
        'Termina el callback devolviendo una orden al motor. Function_Stop cancela la acción normal (por ejemplo, la cuenta atrás).',
      'psb_cbparam.tip': 'Valor que el motor entrega al callback. Solo existe dentro del callback correspondiente.',
    },
    en: {
      'cat.callbacks': 'Callbacks',
      'grp.cb.script': 'Script',
      'grp.cb.song': 'Song',
      'grp.cb.notes': 'Notes',
      'grp.cb.keys': 'Keys',
      'grp.cb.score': 'Score',
      'grp.cb.gameover': 'Game Over',
      'grp.cb.events': 'Chart events',
      'grp.cb.async': 'Tweens, timers and sounds',
      'grp.cb.dialogue': 'Dialogue and substates',
      'grp.cb.flow': 'Flow control',
      psb_cb_onCreate: 'when the script is created (onCreate)',
      psb_cb_onCreatePost: 'after the game is created (onCreatePost)',
      psb_cb_onDestroy: 'when the script is closed (onDestroy)',
      psb_cb_onUpdate: 'every frame (onUpdate)',
      psb_cb_onUpdatePost: 'at the end of every frame (onUpdatePost)',
      psb_cb_onPause: 'when paused (onPause)',
      psb_cb_onResume: 'when resumed (onResume)',
      psb_cb_onStartCountdown: 'before the countdown (onStartCountdown)',
      psb_cb_onCountdownStarted: 'when the countdown starts (onCountdownStarted)',
      psb_cb_onCountdownTick: 'on each countdown step (onCountdownTick)',
      psb_cb_onSongStart: 'when the song starts (onSongStart)',
      psb_cb_onEndSong: 'when the song ends (onEndSong)',
      psb_cb_onBeatHit: 'on every beat (onBeatHit)',
      psb_cb_onStepHit: 'on every step (onStepHit)',
      psb_cb_onSectionHit: 'on every section (onSectionHit)',
      psb_cb_onMoveCamera: 'when the camera moves (onMoveCamera)',
      psb_cb_goodNoteHit: 'when you hit a note (goodNoteHit)',
      psb_cb_goodNoteHitPre: 'just before you hit a note (goodNoteHitPre)',
      psb_cb_opponentNoteHit: 'when the opponent hits a note (opponentNoteHit)',
      psb_cb_opponentNoteHitPre: 'just before the opponent hits a note (opponentNoteHitPre)',
      psb_cb_noteMiss: 'when you miss a note (noteMiss)',
      psb_cb_onSpawnNote: 'when a note spawns (onSpawnNote)',
      psb_cb_noteMissPress: 'when you press with no note (noteMissPress)',
      psb_cb_onKeyPress: 'when a key is pressed (onKeyPress)',
      psb_cb_onKeyRelease: 'when a key is released (onKeyRelease)',
      psb_cb_onKeyPressPre: 'before a key press is processed (onKeyPressPre)',
      psb_cb_onKeyReleasePre: 'before a key release is processed (onKeyReleasePre)',
      psb_cb_onGhostTap: 'on ghost tap (onGhostTap)',
      psb_cb_onUpdateScore: 'when the score updates (onUpdateScore)',
      psb_cb_preUpdateScore: 'before the score updates (preUpdateScore)',
      psb_cb_onRecalculateRating: 'when the rating is recalculated (onRecalculateRating)',
      psb_cb_onGameOver: 'when you lose (onGameOver)',
      psb_cb_onGameOverStart: 'when the Game Over screen starts (onGameOverStart)',
      psb_cb_onGameOverConfirm: 'when confirming on Game Over (onGameOverConfirm)',
      psb_cb_onEvent: 'when an event runs (onEvent)',
      psb_cb_onEventPushed: 'when a chart event is loaded (onEventPushed)',
      psb_cb_eventEarlyTrigger: 'to trigger an event early (eventEarlyTrigger)',
      psb_cb_onTimerCompleted: 'when a timer finishes (onTimerCompleted)',
      psb_cb_onTweenCompleted: 'when a tween finishes (onTweenCompleted)',
      psb_cb_onSoundFinished: 'when a sound finishes (onSoundFinished)',
      psb_cb_onNextDialogue: 'on the next dialogue line (onNextDialogue)',
      psb_cb_onSkipDialogue: 'when the dialogue is skipped (onSkipDialogue)',
      psb_cb_onCustomSubstateCreate: 'when a custom substate is created (onCustomSubstateCreate)',
      psb_cb_onCustomSubstateCreatePost: 'after a custom substate is created (onCustomSubstateCreatePost)',
      psb_cb_onCustomSubstateUpdate: 'when a custom substate updates (onCustomSubstateUpdate)',
      psb_cb_onCustomSubstateUpdatePost: 'at the end of a custom substate update (onCustomSubstateUpdatePost)',
      psb_cb_onCustomSubstateDestroy: 'when a custom substate closes (onCustomSubstateDestroy)',
      psb_return: 'return %1',
      'psb_return.tip':
        'Ends the callback returning an order to the engine. Function_Stop cancels the normal action (for example, the countdown).',
      'psb_cbparam.tip': 'Value the engine hands to the callback. It only exists inside the matching callback.',
    },
  },
};

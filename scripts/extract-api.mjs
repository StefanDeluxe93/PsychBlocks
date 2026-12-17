#!/usr/bin/env node
// Extrae la API Lua de Psych Engine a reference/psych-1.0.4-api.json
// Uso: node scripts/extract-api.mjs <ruta-al-checkout-de-FNF-PsychEngine> [salida.json]
// Solo LEE archivos .hx del checkout; no ejecuta nada de él.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

const root = process.argv[2];
const out = process.argv[3] ?? 'reference/psych-1.0.4-api.json';
if (!root) {
  console.error('Falta la ruta al checkout de Psych Engine.');
  process.exit(1);
}

const luaDir = join(root, 'source', 'psychlua');
// Algunas funciones se registran fuera de psychlua/ (logros, Discord, traducciones).
const extraFiles = ['backend/Achievements.hx', 'backend/Discord.hx', 'backend/Language.hx'];
const files = [
  ...readdirSync(luaDir).filter((f) => f.endsWith('.hx')).map((f) => join(luaDir, f)),
  ...extraFiles.map((f) => join(root, 'source', f)),
];

const deprecatedSrc = readFileSync(join(luaDir, 'DeprecatedFunctions.hx'), 'utf8');
const deprecated = new Set([...deprecatedSrc.matchAll(/"([A-Za-z0-9_]+)"/g)].map((m) => m[1]));

/** @type {Map<string, any>} */
const fns = new Map();

function parseParams(raw) {
  const text = raw.trim();
  if (!text) return [];
  // Separa por comas de primer nivel (hay genéricos como Array<Dynamic>).
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of text) {
    if (ch === '<' || ch === '(' || ch === '[') depth++;
    if (ch === '>' || ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  return parts.map((p) => {
    const optional = p.trim().startsWith('?');
    const m = p.trim().replace(/^\?/, '').match(/^([A-Za-z0-9_]+)\s*(?::\s*([^=]+?))?\s*(?:=\s*(.+))?$/);
    return {
      name: m?.[1] ?? p.trim(),
      type: (m?.[2] ?? 'Dynamic').trim(),
      optional: optional || m?.[3] !== undefined,
      default: m?.[3]?.trim(),
    };
  });
}

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const re = /(?:add_callback\(\s*lua\s*,|addLocalCallback\(|addCallback\()\s*"([A-Za-z0-9_]+)"\s*(?:,\s*function\(([^)]*)\))?/g;
  for (const m of src.matchAll(re)) {
    const name = m[1];
    if (fns.has(name)) continue;
    fns.set(name, {
      name,
      params: m[2] !== undefined ? parseParams(m[2]) : null, // null = referencia a una función con nombre
      file: file.split('source/')[1],
      deprecated: deprecated.has(name),
    });
  }
}

// Variables globales expuestas a Lua (set('nombre', ...)) en FunkinLua.hx
const funk = readFileSync(join(luaDir, 'FunkinLua.hx'), 'utf8');
const variables = [...new Set([...funk.matchAll(/\bset\('([A-Za-z0-9_]+)'/g)].map((m) => m[1]))];

// Callbacks que el motor invoca (firmas verificadas leyendo los call sites de PlayState.hx,
// GameOverSubstate.hx, CustomSubstate.hx y FunkinLua.hx de 1.0.4).
const noteArgs = ['membersIndex', 'noteData', 'noteType', 'isSustainNote'];
const evArgs = ['name', 'value1', 'value2', 'strumTime'];
const callbacks = {
  onCreate: [], onCreatePost: [], onDestroy: [],
  onUpdate: ['elapsed'], onUpdatePost: ['elapsed'],
  onStartCountdown: [], onCountdownStarted: [], onCountdownTick: ['counter'],
  onSongStart: [], onEndSong: [],
  onBeatHit: [], onStepHit: [], onSectionHit: [],
  onPause: [], onResume: [],
  onGameOver: [], onGameOverStart: [], onGameOverConfirm: ['retry'],
  onMoveCamera: ['focus'],
  onEvent: evArgs, onEventPushed: evArgs, eventEarlyTrigger: evArgs,
  goodNoteHit: noteArgs, goodNoteHitPre: noteArgs,
  opponentNoteHit: noteArgs, opponentNoteHitPre: noteArgs,
  noteMiss: noteArgs, onSpawnNote: [...noteArgs, 'strumTime'],
  noteMissPress: ['direction'],
  onKeyPress: ['key'], onKeyRelease: ['key'], onKeyPressPre: ['key'], onKeyReleasePre: ['key'], onGhostTap: ['key'],
  onUpdateScore: ['miss'], preUpdateScore: ['miss'], onRecalculateRating: [],
  onTimerCompleted: ['tag', 'loops', 'loopsLeft'],
  onTweenCompleted: ['tag', 'vars'],
  onSoundFinished: ['tag'],
  onNextDialogue: ['counter'], onSkipDialogue: ['counter'],
  onCustomSubstateCreate: ['name'], onCustomSubstateCreatePost: ['name'],
  onCustomSubstateUpdate: ['name', 'elapsed'], onCustomSubstateUpdatePost: ['name', 'elapsed'],
  onCustomSubstateDestroy: ['name'],
};

const result = {
  psychEngineVersion: '1.0.4',
  note: 'Generado por scripts/extract-api.mjs a partir del código fuente oficial. No editar a mano.',
  functions: [...fns.values()].sort((a, b) => a.name.localeCompare(b.name)),
  variables: variables.sort(),
  callbacks: Object.entries(callbacks).map(([name, params]) => ({ name, params })),
};

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.log(
  `OK -> ${out}: ${result.functions.length} funciones ` +
    `(${result.functions.filter((f) => f.deprecated).length} obsoletas), ` +
    `${result.variables.length} variables, ${result.callbacks.length} callbacks`,
);

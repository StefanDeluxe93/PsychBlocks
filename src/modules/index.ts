// Lista ordenada de módulos de la API. Para añadir uno nuevo: crear su archivo y agregarlo aquí.

import { registerMessages } from '../i18n';
import { achievementsModule } from './achievements';
import { audioModule } from './audio';
import { callbacksModule } from './callbacks';
import { camerasModule } from './cameras';
import { coreModule } from './core';
import { filesModule } from './files';
import { gameModule } from './game';
import { inputModule } from './input';
import { propertiesModule } from './properties';
import { scriptsModule } from './scripts';
import { shadersModule } from './shaders';
import { spritesModule } from './sprites';
import { textsModule } from './texts';
import { timersModule } from './timers';
import { tweensModule } from './tweens';
import { utilsModule } from './utils';
import type { BlockDef, PsychModule } from './types';

/** Módulos de la API de Psych Engine, en el orden en que aparecen en la caja de herramientas. */
export const apiModules: readonly PsychModule[] = [
  callbacksModule,
  gameModule,
  spritesModule,
  textsModule,
  propertiesModule,
  tweensModule,
  timersModule,
  camerasModule,
  audioModule,
  inputModule,
  shadersModule,
  utilsModule,
  scriptsModule,
  filesModule,
  achievementsModule,
];

/** Todos los módulos, incluido «core» (bloques propios de PsychBlocks). */
export const allModules: readonly PsychModule[] = [...apiModules, coreModule];

/** Añade los textos de todos los módulos al sistema de traducción. */
export function registerModuleMessages(): void {
  for (const mod of allModules) {
    registerMessages('es', mod.messages.es);
    registerMessages('en', mod.messages.en);
  }
}

const byType = new Map<string, { def: BlockDef; module: PsychModule }>();
for (const mod of allModules) for (const def of mod.blocks) byType.set(def.type, { def, module: mod });

/** Busca la definición y el módulo de un bloque por su tipo (undefined si es un bloque estándar de Blockly). */
export function findBlockDef(type: string): { def: BlockDef; module: PsychModule } | undefined {
  return byType.get(type);
}

/** Módulo al que pertenece un bloque personalizado definido en setup() (color, raw Lua, parámetros). */
export function findModuleByExtra(type: string): PsychModule | undefined {
  return allModules.find((m) => m.extraToolbox?.some((e) => e.type === type));
}

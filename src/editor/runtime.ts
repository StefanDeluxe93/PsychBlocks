// Prepara Blockly: idioma de los bloques estándar y registro de los bloques de la API.

import * as Blockly from 'blockly/core';
import * as En from 'blockly/msg/en';
import * as Es from 'blockly/msg/es';
import type { Lang } from '../i18n';
import { allModules, registerModuleMessages } from '../modules';
import { defineModuleBlocks } from './blocks';

let messagesRegistered = false;

/**
 * Aplica el idioma a Blockly y (re)define los bloques de la API con los textos de ese idioma.
 * Los bloques ya colocados en un área de trabajo hay que recargarlos para que cambien de idioma
 * (lo hace workspace.ts guardando y volviendo a cargar el contenido).
 */
export function setupBlocks(lang: Lang): void {
  if (!messagesRegistered) {
    registerModuleMessages();
    messagesRegistered = true;
  }
  Blockly.setLocale((lang === 'es' ? Es : En) as unknown as Record<string, string>);
  defineModuleBlocks(allModules);
}

import type * as Blockly from 'blockly/core';
import { luaGenerator } from 'blockly/lua';

export const APP_VERSION = '0.1.0';
export const ENGINE_VERSION = '1.0.4';

/** Genera el script Lua completo (con cabecera) a partir de los bloques del área de trabajo. */
export function generateLua(workspace: Blockly.Workspace, projectName: string): string {
  const body = luaGenerator.workspaceToCode(workspace).trim();
  if (!body) return '';
  const header = [
    `-- Generated with PsychBlocks ${APP_VERSION} for Psych Engine ${ENGINE_VERSION}`,
    `-- Project: ${projectName.replace(/[\r\n]+/g, ' ')}`,
    '',
  ].join('\n');
  return `${header}\n${body}\n`;
}

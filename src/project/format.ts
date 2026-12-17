// Formato de archivo .psblocks: un JSON con el contenido del área de trabajo de Blockly y metadatos.
// Reglas: se valida todo lo que viene de fuera, y un archivo de una versión más nueva se rechaza con un aviso claro.

import { APP_VERSION, ENGINE_VERSION } from '../lua/generate';

export const FORMAT_ID = 'psychblocks';
/** Súbela solo si cambia la estructura de forma incompatible; añade migraciones en migrate(). */
export const FORMAT_VERSION = 1;
export const PROJECT_EXTENSION = '.psblocks';

export interface PsbProject {
  format: typeof FORMAT_ID;
  version: number;
  psychEngine: string;
  appVersion: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /** Resultado de Blockly.serialization.workspaces.save() */
  workspace: Record<string, unknown>;
  /** Código Lua editado a mano (si el usuario salió del modo bloques). */
  luaOverride?: string;
}

export type ParseResult =
  | { ok: true; project: PsbProject }
  | { ok: false; reason: 'invalid' | 'newer' | 'workspace'; version?: number };

export interface SerializeInput {
  name: string;
  workspace: Record<string, unknown>;
  luaOverride: string | null;
  createdAt?: string;
}

export function serializeProject(input: SerializeInput, now: Date = new Date()): PsbProject {
  const iso = now.toISOString();
  const project: PsbProject = {
    format: FORMAT_ID,
    version: FORMAT_VERSION,
    psychEngine: ENGINE_VERSION,
    appVersion: APP_VERSION,
    name: input.name,
    createdAt: input.createdAt ?? iso,
    updatedAt: iso,
    workspace: input.workspace,
  };
  if (input.luaOverride !== null) project.luaOverride = input.luaOverride;
  return project;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Convierte proyectos de versiones anteriores al formato actual (por ahora solo existe la 1). */
function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  return raw;
}

export function parseProject(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (!isObject(raw) || raw.format !== FORMAT_ID) return { ok: false, reason: 'invalid' };
  const version = raw.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) return { ok: false, reason: 'invalid' };
  if (version > FORMAT_VERSION) return { ok: false, reason: 'newer', version };

  const data = migrate(raw);
  if (!isObject(data.workspace)) return { ok: false, reason: 'workspace' };
  if (typeof data.name !== 'string') return { ok: false, reason: 'invalid' };
  if (data.luaOverride !== undefined && typeof data.luaOverride !== 'string') return { ok: false, reason: 'invalid' };

  const now = new Date().toISOString();
  return {
    ok: true,
    project: {
      format: FORMAT_ID,
      version: FORMAT_VERSION,
      psychEngine: typeof data.psychEngine === 'string' ? data.psychEngine : ENGINE_VERSION,
      appVersion: typeof data.appVersion === 'string' ? data.appVersion : APP_VERSION,
      name: data.name.slice(0, 80),
      createdAt: typeof data.createdAt === 'string' ? data.createdAt : now,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : now,
      workspace: data.workspace,
      ...(typeof data.luaOverride === 'string' ? { luaOverride: data.luaOverride } : {}),
    },
  };
}

/** Nombre de archivo seguro: solo letras, números, espacios y . _ - */
export function safeFileName(name: string, extension: string, fallback = 'script'): string {
  const cleaned = name
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} ._-]/gu, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
    .slice(0, 80);
  return `${cleaned || fallback}${extension}`;
}

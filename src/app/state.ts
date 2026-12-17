import type { Diagnostic } from '../diagnostics/rules';
import type { SyntaxResult } from '../lua/syntax';

export type SideTab = 'lua' | 'inspector';

export interface AppState {
  projectName: string;
  /** true mientras el nombre sea el de un proyecto sin título (se traduce al cambiar de idioma). */
  nameIsDefault: boolean;
  createdAt: string;
  /** Hay cambios desde el último guardado de archivo, apertura o proyecto nuevo. */
  dirty: boolean;
  /** Código Lua escrito a mano; null = el código sigue a los bloques. */
  luaOverride: string | null;
  generatedLua: string;
  /** El código que se muestra y se exporta (override ?? generado). */
  lua: string;
  syntax: SyntaxResult | 'checking' | null;
  blockDiagnostics: Diagnostic[];
  blockCount: number;
  selectedBlockId: string | null;
  autosavedAt: number | null;
  sideTab: SideTab;
}

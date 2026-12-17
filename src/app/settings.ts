// Ajustes del usuario guardados en este navegador.

import { storageGet, storageSet } from '../core/storage';
import type { ThemeMode } from '../theme/theme';

export interface Settings {
  theme: ThemeMode;
  autosave: boolean;
  grid: boolean;
  wrap: boolean;
}

export const DEFAULT_SETTINGS: Settings = { theme: 'system', autosave: true, grid: true, wrap: false };

const isTheme = (v: unknown): v is ThemeMode => v === 'system' || v === 'light' || v === 'dark';

export function loadSettings(): Settings {
  const raw = storageGet('settings');
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const data = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    return {
      theme: isTheme(data.theme) ? data.theme : DEFAULT_SETTINGS.theme,
      autosave: typeof data.autosave === 'boolean' ? data.autosave : DEFAULT_SETTINGS.autosave,
      grid: typeof data.grid === 'boolean' ? data.grid : DEFAULT_SETTINGS.grid,
      wrap: typeof data.wrap === 'boolean' ? data.wrap : DEFAULT_SETTINGS.wrap,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings): void {
  storageSet('settings', JSON.stringify(settings));
}

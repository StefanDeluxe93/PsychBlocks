// Tema claro/oscuro. La interfaz usa variables CSS (ver styles/tokens.css) y el atributo data-theme de <html>.

export type ThemeMode = 'system' | 'light' | 'dark';
export type EffectiveTheme = 'light' | 'dark';

let mode: ThemeMode = 'system';
let effective: EffectiveTheme = 'light';
const listeners = new Set<(theme: EffectiveTheme) => void>();

export function resolveTheme(m: ThemeMode): EffectiveTheme {
  if (m !== 'system') return m;
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

export function getThemeMode(): ThemeMode {
  return mode;
}

export function getEffectiveTheme(): EffectiveTheme {
  return effective;
}

export function setThemeMode(m: ThemeMode): void {
  mode = m;
  const next = resolveTheme(m);
  document.documentElement.dataset.theme = next;
  if (next === effective) return;
  effective = next;
  for (const fn of [...listeners]) fn(effective);
}

export function onThemeChange(fn: (theme: EffectiveTheme) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Si el modo es «system», sigue los cambios del sistema operativo en vivo. */
export function watchSystemTheme(): void {
  if (typeof matchMedia !== 'function') return;
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (mode === 'system') setThemeMode('system');
  });
}

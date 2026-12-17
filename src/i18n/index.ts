import { storageGet, storageSet } from '../core/storage';
import { es } from './es';
import { en } from './en';

export type Lang = 'es' | 'en';
export const LANGS: readonly Lang[] = ['es', 'en'];

type Dict = Record<string, string>;

/** Diccionarios: los de la app (es/en) y los que registran los módulos de la API. */
const dictionaries: Record<Lang, Dict> = { es: { ...es }, en: { ...en } };

let current: Lang = 'es';
const listeners = new Set<(lang: Lang) => void>();

/** Los módulos de la API añaden aquí sus textos (nombres de bloques, categorías...). */
export function registerMessages(lang: Lang, messages: Dict): void {
  Object.assign(dictionaries[lang], messages);
}

export function detectInitialLang(): Lang {
  const saved = storageGet('lang');
  if (saved === 'es' || saved === 'en') return saved;
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'es';
  return nav.toLowerCase().startsWith('es') ? 'es' : 'en';
}

export function getLang(): Lang {
  return current;
}

export function setLang(lang: Lang): void {
  if (lang === current) return;
  current = lang;
  storageSet('lang', lang);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  for (const fn of [...listeners]) fn(lang);
}

/** Fija el idioma inicial sin notificar (se usa una vez al arrancar). */
export function initLang(lang: Lang): void {
  current = lang;
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

export function onLangChange(fn: (lang: Lang) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** ¿Existe esta clave en el idioma indicado? (lo usan los tests) */
export function hasMessage(lang: Lang, key: string): boolean {
  return key in dictionaries[lang];
}

export function getMessages(lang: Lang): Readonly<Dict> {
  return dictionaries[lang];
}

/**
 * Traduce una clave. Los parámetros se escriben como {nombre} en el texto.
 * Si falta la traducción usa el inglés; si tampoco existe devuelve la clave (se nota en pantalla).
 */
export function t(key: string, params?: Record<string, string | number>): string {
  const raw = dictionaries[current][key] ?? dictionaries.en[key] ?? key;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => (name in params ? String(params[name]) : `{${name}}`));
}

/** Traduce los textos estáticos del HTML marcados con data-i18n, data-i18n-title, data-i18n-placeholder y data-i18n-aria. */
export function translateDom(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n!);
  });
  root.querySelectorAll<HTMLElement>('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle!);
  });
  root.querySelectorAll<HTMLInputElement>('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder!);
  });
  root.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria!));
  });
}

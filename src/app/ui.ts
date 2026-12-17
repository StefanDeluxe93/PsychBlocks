// Pequeños componentes de interfaz sin dependencias: avisos, menú desplegable y separador redimensionable.

import { storageGet, storageSet } from '../core/storage';

export type ToastKind = 'info' | 'error';

export function toast(message: string, kind: ToastKind = 'info'): void {
  const host = document.getElementById('toasts');
  if (!host) return;
  const node = document.createElement('div');
  node.className = 'toast';
  node.dataset.kind = kind;
  node.textContent = message;
  host.append(node);
  setTimeout(() => node.remove(), kind === 'error' ? 6500 : 3500);
}

/** Menú desplegable accesible: se cierra con Escape, con clic fuera o al elegir una opción; admite flechas. */
export function setupMenu(button: HTMLButtonElement, list: HTMLElement): void {
  const items = () => [...list.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not(:disabled)')];
  const close = (returnFocus = false) => {
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus) button.focus();
  };
  const open = () => {
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    items()[0]?.focus();
  };

  button.addEventListener('click', () => (list.hidden ? open() : close()));
  list.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button[role="menuitem"]')) close();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!list.hidden && !list.contains(e.target as Node) && !button.contains(e.target as Node)) close();
  });
  const onKey = (e: KeyboardEvent) => {
    if (list.hidden) return;
    const all = items();
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      all[(i + 1) % all.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      all[(i - 1 + all.length) % all.length]?.focus();
    } else if (e.key === 'Tab') {
      close();
    }
  };
  list.addEventListener('keydown', onKey);
  button.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && list.hidden) {
      e.preventDefault();
      open();
    } else onKey(e);
  });
}

/** Separador vertical entre los bloques y el panel derecho (ratón, táctil y teclado). */
export function setupSplitter(splitter: HTMLElement, main: HTMLElement): void {
  const MIN = 280;
  const clampWidth = (w: number) => Math.round(Math.min(Math.max(MIN, w), Math.min(760, main.clientWidth * 0.65)));
  const apply = (w: number) => {
    const width = clampWidth(w);
    document.documentElement.style.setProperty('--side-w', `${width}px`);
    splitter.setAttribute('aria-valuenow', String(width));
    return width;
  };

  const saved = Number(storageGet('sideWidth'));
  if (Number.isFinite(saved) && saved > 0) apply(saved);

  let dragging = false;
  splitter.addEventListener('pointerdown', (e) => {
    dragging = true;
    splitter.setPointerCapture(e.pointerId);
    splitter.classList.add('dragging');
  });
  splitter.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    apply(main.getBoundingClientRect().right - e.clientX - 8);
  });
  const stop = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    splitter.classList.remove('dragging');
    splitter.releasePointerCapture(e.pointerId);
    storageSet('sideWidth', String(Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--side-w')))));
  };
  splitter.addEventListener('pointerup', stop);
  splitter.addEventListener('pointercancel', stop);

  splitter.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const current = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--side-w')) || 400;
    const next = apply(current + (e.key === 'ArrowLeft' ? 24 : -24));
    storageSet('sideWidth', String(next));
  });
}

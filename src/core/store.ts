// Store mínimo: guarda un objeto de estado y avisa a los suscriptores cuando cambia.

export type Listener<T> = (state: Readonly<T>, prev: Readonly<T>) => void;

export class Store<T extends object> {
  private state: T;
  private listeners = new Set<Listener<T>>();

  constructor(initial: T) {
    this.state = initial;
  }

  get(): Readonly<T> {
    return this.state;
  }

  set(patch: Partial<T>): void {
    const prev = this.state;
    const next = { ...prev, ...patch };
    // Solo notifica si algún valor realmente cambió.
    const changed = (Object.keys(patch) as (keyof T)[]).some((k) => prev[k] !== next[k]);
    if (!changed) return;
    this.state = next;
    for (const fn of [...this.listeners]) fn(next, prev);
  }

  subscribe(fn: Listener<T>): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

/** Retrasa la ejecución hasta que pasen `ms` sin nuevas llamadas. */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wrapped = (...args: A) => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      fn(...args);
    }, ms);
  };
  wrapped.cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  wrapped.flush = (...args: A) => {
    wrapped.cancel();
    fn(...args);
  };
  return wrapped;
}

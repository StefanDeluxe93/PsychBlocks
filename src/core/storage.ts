// localStorage puede lanzar errores (modo privado, cuota llena, bloqueado por el navegador).
// Estas funciones nunca lanzan: devuelven null / false si algo sale mal.

const PREFIX = 'psychblocks:';

export function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

export function storageSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(PREFIX + key, value);
    return true;
  } catch {
    return false;
  }
}

export function storageRemove(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* sin acción */
  }
}

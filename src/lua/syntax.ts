// Comprobación real de sintaxis de Lua con fengari (una máquina virtual de Lua escrita en JavaScript).
// Solo COMPILA el código (nunca lo ejecuta). Fengari implementa Lua 5.3 y Psych Engine usa LuaJIT (5.1+),
// así que es una comprobación muy fiable para el código que generan los bloques, pero no es perfecta:
// puede aceptar sintaxis que LuaJIT no admite (por ejemplo el operador «//»).

export type SyntaxResult = { ok: true } | { ok: false; message: string; line: number | null };

// Usamos «fengari-web», la versión de fengari preparada para navegadores. El paquete «fengari» normal
// está pensado para Node.js (usa «process», «os», «fs») y falla en el navegador.
type Fengari = {
  lua: { LUA_OK: number; lua_tojsstring(L: unknown, idx: number): string; lua_close(L: unknown): void };
  lauxlib: {
    luaL_newstate(): unknown;
    luaL_loadbuffer(L: unknown, buff: Uint8Array, size: number, name: string): number;
  };
  to_luastring: (s: string) => Uint8Array;
};
let fengariPromise: Promise<Fengari> | null = null;

/** Carga fengari bajo demanda para no retrasar el arranque de la aplicación. */
function loadFengari(): Promise<Fengari> {
  fengariPromise ??= import('fengari-web/dist/fengari-web.bundle.js').then((m) => {
    const mod = m as unknown as { default?: Fengari } & Fengari;
    return mod.default ?? mod;
  });
  return fengariPromise;
}

export async function checkLuaSyntax(code: string): Promise<SyntaxResult> {
  if (code.trim() === '') return { ok: true };
  const { lua, lauxlib, to_luastring } = await loadFengari();
  const L = lauxlib.luaL_newstate();
  try {
    const buf = to_luastring(code);
    const status = lauxlib.luaL_loadbuffer(L, buf, buf.length, '=psychblocks');
    if (status === lua.LUA_OK) return { ok: true };
    const raw = lua.lua_tojsstring(L, -1);
    // Formato: "psychblocks:12: mensaje cerca de ..."
    const m = raw.match(/^psychblocks:(\d+):\s*(.*)$/s);
    return { ok: false, message: m ? m[2] : raw, line: m ? Number(m[1]) : null };
  } finally {
    lua.lua_close(L);
  }
}

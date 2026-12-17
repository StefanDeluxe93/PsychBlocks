// Copia los recursos (sonidos, iconos) de Blockly a public/ para que la app funcione sin internet.
import { cpSync, mkdirSync, existsSync } from 'node:fs';
const src = 'node_modules/blockly/media';
const dst = 'public/blockly-media';
if (!existsSync(src)) {
  console.error('No se encontró', src, '- ejecuta "npm install" primero.');
  process.exit(1);
}
mkdirSync(dst, { recursive: true });
cpSync(src, dst, { recursive: true });
console.log('Recursos de Blockly copiados a', dst);

// Descargar y abrir archivos en el navegador (sin servidor).

/** Descarga un texto como archivo. */
export function downloadText(fileName: string, text: string, mime: string): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Se libera un poco después para que el navegador alcance a iniciar la descarga.
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Lee un archivo elegido por el usuario como texto (límite de tamaño para evitar bloquear el navegador). */
export async function readFileText(file: File, maxBytes = 20 * 1024 * 1024): Promise<string> {
  if (file.size > maxBytes) throw new Error(`> ${Math.round(maxBytes / 1024 / 1024)} MB`);
  return file.text();
}

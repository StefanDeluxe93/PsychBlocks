// Panel inferior de diagnóstico: lista de problemas; al hacer clic se selecciona el bloque o se va a la línea de Lua.

import { countBySeverity, type Diagnostic } from '../../diagnostics/rules';
import { t } from '../../i18n';

export interface DiagnosticsPanelHandlers {
  onSelectBlock(blockId: string): void;
  onGotoLine(line: number): void;
}

export function renderDiagnostics(
  list: HTMLElement,
  summary: HTMLElement,
  diagnostics: readonly Diagnostic[],
  handlers: DiagnosticsPanelHandlers,
): void {
  list.replaceChildren();

  if (diagnostics.length === 0) {
    summary.textContent = '';
    const li = document.createElement('li');
    const row = document.createElement('div');
    row.className = 'diag-item';
    row.dataset.sev = 'ok';
    row.append(Object.assign(document.createElement('span'), { className: 'dot' }), t('diag.empty'));
    li.append(row);
    list.append(li);
    return;
  }

  const { errors, warnings } = countBySeverity(diagnostics);
  summary.textContent = t('diag.summary', { errors, warnings });

  for (const d of diagnostics) {
    const li = document.createElement('li');
    const clickable = d.blockId !== undefined || d.line !== undefined;
    const row = document.createElement(clickable ? 'button' : 'div');
    row.className = 'diag-item';
    row.dataset.sev = d.severity;
    if (row instanceof HTMLButtonElement) row.type = 'button';

    const dot = document.createElement('span');
    dot.className = 'dot';
    const message = document.createElement('span');
    message.textContent = t(d.key, d.params);
    row.append(dot, message);

    if (d.line !== undefined) {
      const where = document.createElement('span');
      where.className = 'where';
      where.textContent = t('diag.line', { line: d.line });
      row.append(where);
    }

    if (clickable) {
      row.addEventListener('click', () => {
        if (d.blockId) handlers.onSelectBlock(d.blockId);
        else if (d.line !== undefined) handlers.onGotoLine(d.line);
      });
    }
    li.append(row);
    list.append(li);
  }
}

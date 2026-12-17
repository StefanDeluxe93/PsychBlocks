// Vista previa del código Lua con CodeMirror 6. Es de solo lectura salvo que el usuario active la edición manual.

import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { bracketMatching, HighlightStyle, StreamLanguage, syntaxHighlighting } from '@codemirror/language';
import { lua } from '@codemirror/legacy-modes/mode/lua';
import { Annotation, Compartment, EditorState } from '@codemirror/state';
import { drawSelection, EditorView, highlightActiveLine, keymap, lineNumbers, placeholder } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';

// Los colores salen de variables CSS: el resaltado sigue al tema claro/oscuro sin código extra.
const highlight = HighlightStyle.define([
  { tag: t.keyword, color: 'var(--syn-keyword)', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: 'var(--syn-string)' },
  { tag: [t.number, t.bool, t.null, t.atom], color: 'var(--syn-number)' },
  { tag: t.comment, color: 'var(--syn-comment)', fontStyle: 'italic' },
  { tag: [t.standard(t.variableName), t.function(t.variableName)], color: 'var(--syn-fn)' },
  { tag: [t.operator, t.punctuation, t.bracket], color: 'var(--syn-op)' },
]);

const theme = EditorView.theme({
  '&': { height: '100%', color: 'var(--text)', backgroundColor: 'var(--code-bg)', fontSize: '12.5px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.55', overflow: 'auto' },
  '.cm-content': { caretColor: 'var(--accent)', padding: '8px 0' },
  '.cm-cursor': { borderLeftColor: 'var(--accent)' },
  '.cm-gutters': { color: 'var(--text-muted)', backgroundColor: 'var(--code-gutter)', border: 'none' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--accent) 8%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--text)' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': {
    backgroundColor: 'var(--code-selection)',
  },
  '.cm-placeholder': { color: 'var(--text-muted)' },
  '.cm-line.cm-flash': { backgroundColor: 'color-mix(in srgb, var(--danger) 22%, transparent)' },
});

/** Marca los cambios hechos por el programa (no por el usuario) para no confundirlos con ediciones manuales. */
const programmatic = Annotation.define<boolean>();

export interface LuaPreview {
  setCode(code: string): void;
  getCode(): string;
  setEditable(editable: boolean): void;
  setWrap(wrap: boolean): void;
  setPlaceholder(text: string): void;
  revealLine(line: number): void;
  /** Se llama solo cuando el usuario escribe en el editor. */
  onUserEdit(fn: (code: string) => void): void;
}

export function createLuaPreview(parent: HTMLElement): LuaPreview {
  const editable = new Compartment();
  const wrap = new Compartment();
  const placeholderSlot = new Compartment();
  const listeners: ((code: string) => void)[] = [];

  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: '',
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        bracketMatching(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        StreamLanguage.define(lua),
        syntaxHighlighting(highlight),
        theme,
        editable.of([EditorView.editable.of(false), EditorState.readOnly.of(true)]),
        wrap.of([]),
        placeholderSlot.of(placeholder('')),
        EditorView.updateListener.of((u) => {
          if (!u.docChanged) return;
          if (u.transactions.some((tr) => tr.annotation(programmatic))) return;
          const code = u.state.doc.toString();
          for (const fn of listeners) fn(code);
        }),
      ],
    }),
  });

  return {
    setCode(code) {
      if (view.state.doc.toString() === code) return;
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: code },
        annotations: programmatic.of(true),
      });
    },
    getCode: () => view.state.doc.toString(),
    setEditable(on) {
      view.dispatch({
        effects: editable.reconfigure(
          on ? [EditorView.editable.of(true), EditorState.readOnly.of(false)] : [EditorView.editable.of(false), EditorState.readOnly.of(true)],
        ),
      });
    },
    setWrap(on) {
      view.dispatch({ effects: wrap.reconfigure(on ? EditorView.lineWrapping : []) });
    },
    setPlaceholder(text) {
      view.dispatch({ effects: placeholderSlot.reconfigure(placeholder(text)) });
    },
    revealLine(line) {
      const clamped = Math.min(Math.max(1, line), view.state.doc.lines);
      const pos = view.state.doc.line(clamped).from;
      view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
      view.focus();
    },
    onUserEdit: (fn) => void listeners.push(fn),
  };
}

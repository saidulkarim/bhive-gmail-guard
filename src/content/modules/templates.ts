import { getLock } from '../../shared/extras';
const COMPOSE = '[contenteditable="true"][g_editable="true"], [contenteditable="true"].Am.editable';
let lastEditor: HTMLElement | null = null;
let lastRange: Range | null = null;
function editorFor(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element ? target.closest<HTMLElement>(COMPOSE) : null;
}
function rememberSelection(): void {
  const editor = editorFor(document.activeElement);
  if (!editor) return;
  lastEditor = editor;
  const s = getSelection();
  if (s?.rangeCount && editor.contains(s.getRangeAt(0).commonAncestorContainer))
    lastRange = s.getRangeAt(0).cloneRange();
}
export function initTemplates(): void {
  document.addEventListener('focusin', (e) => {
    const editor = editorFor(e.target);
    if (editor !== lastEditor) lastRange = null;
    lastEditor = editor;
    if (editor) rememberSelection();
  });
  document.addEventListener('selectionchange', rememberSelection);
  chrome.runtime.onMessage.addListener((message: unknown, sender, respond) => {
    if (sender.id !== chrome.runtime.id || !message || typeof message !== 'object') return;
    const request = message as Record<string, unknown>;
    if (request.type !== 'bhive-gmail-insert-template') return;
    void (async () => {
      if (typeof request.text !== 'string' || !request.text.trim() || request.text.length > 5000)
        throw Error('Invalid template');
      if ((await getLock())?.locked) throw Error('Unlock Gmail first');
      const editor = lastEditor;
      if (
        !editor?.isConnected ||
        !editor.isContentEditable ||
        !editor.getClientRects().length ||
        editor.closest('[inert]')
      )
        throw Error('Focus a Gmail compose body first');
      const range =
        lastRange && editor.contains(lastRange.commonAncestorContainer)
          ? lastRange.cloneRange()
          : null;
      editor.focus();
      const selection = getSelection();
      if (!selection) throw Error('No editable selection');
      const insertion = range ?? document.createRange();
      if (!range) {
        insertion.selectNodeContents(editor);
        insertion.collapse(false);
      }
      selection.removeAllRanges();
      selection.addRange(insertion);
      // Native editor insertion preserves Gmail undo/input handling. Never click Send.
      if (!document.execCommand('insertText', false, request.text))
        throw Error('Gmail refused insertion; use Copy instead');
      respond({ ok: true });
    })().catch((error) =>
      respond({ ok: false, error: error instanceof Error ? error.message : 'Unable to insert' }),
    );
    return true;
  });
}

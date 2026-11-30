import { mountLockRain } from './lockRain';
import {
  getExtras,
  getLock,
  hashPin,
  EXTRA_KEY,
  LOCK_KEY,
  type Extras,
  type Lock,
} from '../../shared/extras';
let extras: Extras;
let lock: Lock | null = null;
let last = Date.now();
let overlay: HTMLElement | null = null;
let hidden: HTMLElement | null = null;
let priorInert = false;
let refreshing = false;
let stopRain: (() => void) | undefined;
function appearance() {
  const root = document.documentElement;
  root.dataset.bhiveTheme = extras.theme;
  if (extras.fontSize !== 14) root.style.setProperty('--bhive-font', `${extras.fontSize}px`);
  else root.style.removeProperty('--bhive-font');
  if (extras.wallpaper) root.style.setProperty('--bhive-wallpaper', `url("${extras.wallpaper}")`);
  else root.style.removeProperty('--bhive-wallpaper');
  root.classList.toggle('bhive-wallpaper', !!extras.wallpaper);
}
function render() {
  if (!lock?.locked) {
    stopRain?.();
    stopRain = undefined;
    overlay?.remove();
    overlay = null;
    if (hidden) {
      hidden.inert = priorInert;
      hidden = null;
    }
    return;
  }
  if (overlay?.isConnected) return;
  stopRain?.();
  stopRain = undefined;
  const app = document.body;
  if (app) {
    hidden = app;
    priorInert = app.inert;
    app.inert = true;
  }
  overlay = document.createElement('div');
  overlay.id = 'bhive-lock-overlay';
  const shadow = overlay.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent =
    ':host{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;overflow:hidden!important;isolation:isolate!important;z-index:2147483647!important;background:#000!important;display:grid!important;place-items:center!important;color:#39ff78!important;font:16px monospace!important} form{position:relative;z-index:1;box-sizing:border-box;width:min(400px,90vw);padding:30px;border:1px solid #39ff78;border-radius:4px;background:#000;display:grid;gap:14px;text-align:center} input,button{font:inherit;padding:12px;border-radius:8px;border:1px solid #237a42;background:#000;color:#39ff78} input{text-align:center;letter-spacing:.4em;font-size:22px;min-width:0} button{background:#000;color:#39ff78;cursor:pointer} p{font-size:13px;color:#75d694;margin:0} p:empty{display:none} h2{margin:0 0 5px;font-size:20px}';
  const form = document.createElement('form');
  form.autocomplete = 'off';
  const title = document.createElement('h2');
  title.textContent = 'bHiVE Gmail Guard';
  const input = document.createElement('input');
  input.type = 'text';
  input.inputMode = 'numeric';
  input.autocomplete = 'off';
  input.setAttribute('autocorrect', 'off');
  input.setAttribute('autocapitalize', 'off');
  input.style.setProperty('-webkit-text-security', 'disc');
  input.spellcheck = false;
  input.maxLength = 4;
  input.minLength = 4;
  input.pattern = '[0-9]{4}';
  input.required = true;
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '').slice(0, 4);
    status.textContent = '';
  });
  input.setAttribute('aria-label', 'PIN');
  const button = document.createElement('button');
  button.type = 'submit';
  button.textContent = extras.language === 'bn' ? 'আনলক' : 'Unlock';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  form.append(title, input, button, status);
  shadow.append(style, form);
  document.documentElement.append(overlay);
  stopRain = mountLockRain(shadow, form, extras.codedWords);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (button.disabled) return;
    if (!/^[0-9]{4}$/.test(input.value)) {
      status.textContent = 'Enter exactly 4 digits';
      return;
    }
    button.disabled = true;
    void (async () => {
      const current = await getLock();
      if (current && (await hashPin(input.value, current.salt)) === current.hash) {
        const latest = await getLock();
        if (!latest || latest.hash !== current.hash || latest.salt !== current.salt)
          throw Error('PIN changed');
        await chrome.storage.local.set({ [LOCK_KEY]: { ...latest, locked: false } });
        last = Date.now();
      } else {
        status.textContent = 'Incorrect PIN';
        input.value = '';
        await new Promise((r) => setTimeout(r, 1000));
      }
    })()
      .catch(() => {
        status.textContent = 'Unable to unlock';
      })
      .finally(() => {
        button.disabled = false;
      });
  });
  // Handle Enter before it can bubble to Gmail's keyboard shortcuts.
  const handleEnter = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.isComposing || shadow.activeElement !== input) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat || button.disabled) return;
    if (!/^[0-9]{4}$/.test(input.value)) {
      status.textContent = 'Enter exactly 4 digits';
      return;
    }
    form.requestSubmit(button);
  };
  window.addEventListener('keydown', handleEnter, true);
  const cleanupRain = stopRain;
  stopRain = () => {
    window.removeEventListener('keydown', handleEnter, true);
    cleanupRain?.();
  };
  input.focus();
}
async function reload() {
  extras = await getExtras();
  lock = await getLock();
  appearance();
  render();
}
async function lockNow() {
  if (refreshing) return;
  refreshing = true;
  try {
    const x = await getLock();
    if (x && !x.locked) await chrome.storage.local.set({ [LOCK_KEY]: { ...x, locked: true } });
  } finally {
    refreshing = false;
  }
}
export async function initExtras() {
  await reload();
  chrome.storage.onChanged.addListener((c, a) => {
    if (a === 'local' && (c[EXTRA_KEY] || c[LOCK_KEY])) {
      last = Date.now();
      void reload().catch(console.error);
    }
  });
  for (const event of ['pointerdown', 'keydown', 'wheel', 'pointermove'])
    document.addEventListener(
      event,
      () => {
        if (!lock?.locked) last = Date.now();
      },
      { capture: true, passive: true },
    );
  // A second distinct L press within 400ms locks Gmail. Never intercept typing.
  let firstL: number | null = null;
  const resetQuickLock = () => {
    firstL = null;
  };
  const editable = (target: EventTarget | null): boolean =>
    target instanceof Element &&
    ((target instanceof HTMLElement && target.isContentEditable) ||
      !!target.closest(
        'input, textarea, select, [role="textbox"], [role="searchbox"], [role="combobox"], [contenteditable]:not([contenteditable="false"])',
      ));
  window.addEventListener('blur', resetQuickLock);
  document.addEventListener('visibilitychange', resetQuickLock);
  document.addEventListener('focusin', resetQuickLock, true);
  document.addEventListener('pointerdown', resetQuickLock, true);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes[EXTRA_KEY] || changes[LOCK_KEY])) resetQuickLock();
  });
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        !extras.doubleL ||
        !lock ||
        lock.locked ||
        refreshing ||
        document.hidden ||
        e.isComposing ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        editable(document.activeElement) ||
        e.composedPath().some(editable) ||
        document.designMode === 'on'
      ) {
        resetQuickLock();
        return;
      }
      if (e.key === 'Shift') return; // Allow mixed-case sequences.
      if (e.key.toLowerCase() !== 'l') {
        resetQuickLock();
        return;
      }
      if (e.repeat) return;
      // Prevent Gmail's own L shortcut (labels) from intercepting the sequence.
      e.preventDefault();
      e.stopImmediatePropagation();
      const now = performance.now();
      if (firstL !== null && now - firstL <= 400) {
        resetQuickLock();
        void lockNow().catch(console.error);
      } else {
        firstL = now;
      }
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !lock?.locked) last = Date.now();
  });
  setInterval(() => {
    if (lock?.locked) render();
    else if (lock && extras.idle && !document.hidden && Date.now() - last >= extras.idle * 60000)
      void lockNow().catch(console.error);
  }, 1000);
}

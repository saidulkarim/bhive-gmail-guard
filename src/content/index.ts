import { initExtras } from './modules/extras';
import { getSettings, DEFAULT_SETTINGS, STORAGE_KEY, normalizeSettings } from '../storage/settings';
import { getExtras, EXTRA_KEY } from '../shared/extras';
import { panic } from '../shared/panic';
import { initTemplates } from './modules/templates';
import { applyPrivacy, applySenderHighlights } from './modules/privacy';
import type { ExtensionSettings } from '../types/settings';

let settings: ExtensionSettings = { ...DEFAULT_SETTINGS };
let highlightSenders: string[] = [];
function apply(): void {
  applyPrivacy(settings);
  applySenderHighlights(highlightSenders, !settings.enabled || settings.screenshotMode);
}
let refreshTimer: ReturnType<typeof setTimeout> | undefined;

/** Schedule a privacy refresh. */
function refreshPrivacy(): void {
  if (refreshTimer !== undefined) {
    return;
  }
  refreshTimer = setTimeout(() => {
    refreshTimer = undefined;
    apply();
  }, 100);
}

/** Check whether any blur feature is enabled. */
function hasActivePrivacy(): boolean {
  return (
    settings.enabled &&
    (settings.screenshotMode ||
      settings.focusMode ||
      highlightSenders.length > 0 ||
      settings.blurContactNames ||
      settings.blurSenderAddresses ||
      settings.blurSubjects ||
      settings.blurLabels ||
      settings.blurContactPhotos ||
      settings.blurRecentMessages ||
      settings.blurConversationMessages ||
      settings.blurMedia ||
      settings.blurTypingArea ||
      settings.blurChatHeader)
  );
}

/** Initialize bHiVE Gmail Guard. */
async function initialize(): Promise<void> {
  settings = await getSettings();
  highlightSenders = (await getExtras()).highlightSenders;
  initTemplates();
  void initExtras().catch(console.error);
  apply();
  const observer = new MutationObserver(() => {
    if (hasActivePrivacy()) {
      refreshPrivacy();
    }
  });
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      'title',
      'email',
      'dir',
      'data-testid',
      'role',
      'contenteditable',
      'data-icon',
      'alt',
      'src',
      'draggable',
    ],
  });
  window.addEventListener('resize', refreshPrivacy);
  // Gmail sometimes reuses nodes and updates only class names. Periodic reconciliation avoids observing our own CSS classes.
  window.setInterval(() => {
    if (!document.hidden && hasActivePrivacy()) refreshPrivacy();
  }, 1500);
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyP') {
        e.preventDefault();
        void panic().catch(console.error);
      }
    },
    true,
  );
  document.addEventListener(
    'scroll',
    () => {
      if (hasActivePrivacy()) refreshPrivacy();
    },
    { capture: true, passive: true },
  );
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if (changes[STORAGE_KEY]) {
      settings = normalizeSettings(changes[STORAGE_KEY].newValue);
      apply();
    }
    if (changes[EXTRA_KEY])
      void getExtras()
        .then((x) => {
          highlightSenders = x.highlightSenders;
          apply();
        })
        .catch(console.error);
  });
  console.log('[bHiVE Gmail Guard] Successfully initialized.');
}

initialize().catch((error) => {
  console.error('[bHiVE Gmail Guard] Initialization failed:', error);
});

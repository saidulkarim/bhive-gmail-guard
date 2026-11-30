import {
  clearMatrixDecode,
  syncMatrixDecode,
  syncHoverRegions,
  clearHoverRegions,
} from './matrixDecode';
import type { ExtensionSettings } from '../../types/settings';
import { SELECTORS } from '../selectors';
import { PRIVACY_FIELDS } from '../../storage/settings';

const BLUR_CLASS = 'bhive-gg-blur';
const HOVER_CLASS = 'bhive-gg-reveal-on-hover';
const BLUR_VARIABLE = '--bhive-gg-blur-intensity';

/** Collect DOM elements using the supplied selectors. */
function collectElements(selectors: string[], elements: Set<Element>): void {
  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      elements.add(element);
    });
  });
}

/** Remove all privacy-related styles. */
export function clearPrivacy(): void {
  clearMatrixDecode();
  clearHoverRegions();
  document.querySelectorAll(`.${BLUR_CLASS}`).forEach((element) => {
    element.classList.remove(BLUR_CLASS);
  });
  document.documentElement.classList.remove(HOVER_CLASS, 'bhive-gg-screenshot', 'bhive-gg-focus');
  document.documentElement.style.removeProperty(BLUR_VARIABLE);
}

/** Apply privacy settings to Gmail. */
export function applyPrivacy(settings: ExtensionSettings): void {
  if (!settings.enabled) {
    clearPrivacy();
    return;
  }
  const root = document.documentElement;
  root.classList.toggle('bhive-gg-screenshot', settings.screenshotMode);
  root.classList.toggle('bhive-gg-focus', settings.focusMode && !settings.screenshotMode);
  if (settings.screenshotMode) {
    settings = { ...settings, revealOnHover: false, matrixDecode: false };
    for (const key of PRIVACY_FIELDS) settings[key] = true;
  }
  const intensity = Math.min(20, Math.max(2, Number(settings.blurIntensity) || 7));
  document.documentElement.style.setProperty(BLUR_VARIABLE, `${intensity}px`);
  document.documentElement.classList.toggle(HOVER_CLASS, settings.revealOnHover);
  const targetElements = new Set<Element>();
  if (settings.screenshotMode)
    collectElements(
      ['[role="banner"]', '[role="main"] tr.zA', '[role="main"] .a3s', '[role="main"] .gE'],
      targetElements,
    );
  if (settings.blurContactNames) {
    collectElements(SELECTORS.contactNames, targetElements);
  }
  if (settings.blurContactPhotos) {
    collectElements(SELECTORS.contactPhotos, targetElements);
  }
  if (settings.blurSenderAddresses) collectElements(SELECTORS.senderAddresses, targetElements);
  if (settings.blurSubjects) collectElements(SELECTORS.subjects, targetElements);
  if (settings.blurLabels) collectElements(SELECTORS.labels, targetElements);
  if (settings.blurRecentMessages) {
    collectElements(SELECTORS.recentMessages, targetElements);
  }
  if (settings.blurConversationMessages) {
    collectElements(SELECTORS.conversationMessages, targetElements);
  }
  if (settings.blurMedia) collectElements(SELECTORS.media, targetElements);
  if (settings.blurTypingArea) collectElements(SELECTORS.typingArea, targetElements);
  if (settings.blurChatHeader) collectElements(SELECTORS.chatHeader, targetElements);
  // Remove blur from elements that no longer require it.
  document.querySelectorAll(`.${BLUR_CLASS}`).forEach((element) => {
    if (!targetElements.has(element)) {
      element.classList.remove(BLUR_CLASS);
    }
  });
  // Avoid nested filters, which otherwise prevent hover from revealing content.
  // The outer selected element takes precedence.
  for (const element of targetElements) {
    let parent = element.parentElement;
    while (parent) {
      if (targetElements.has(parent)) {
        targetElements.delete(element);
        element.classList.remove(BLUR_CLASS);
        break;
      }
      parent = parent.parentElement;
    }
  }
  // Apply blur to selected elements.
  targetElements.forEach((element) => {
    if (!element.classList.contains(BLUR_CLASS)) {
      element.classList.add(BLUR_CLASS);
    }
  });
  syncHoverRegions(targetElements, settings.revealOnHover);
  syncMatrixDecode(targetElements, settings.matrixDecode, settings.revealOnHover);
}

/** Local email-address matching only; never save or transmit Gmail page content. */
export function applySenderHighlights(senders: readonly string[], suppress: boolean): void {
  const matches = new Set<Element>();
  if (!suppress && senders.length) {
    const wanted = new Set(senders);
    for (const row of document.querySelectorAll('[role="main"] tr.zA')) {
      const addresses = row.querySelectorAll('.yW [email]');
      if (
        Array.from(addresses).some((a) =>
          wanted.has((a.getAttribute('email') ?? '').trim().toLowerCase()),
        )
      )
        matches.add(row);
    }
  }
  document.querySelectorAll('.bhive-gg-highlight').forEach((el) => {
    if (!matches.has(el)) el.classList.remove('bhive-gg-highlight');
  });
  matches.forEach((el) => el.classList.add('bhive-gg-highlight'));
}

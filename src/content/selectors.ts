/** Gmail DOM heuristics. Verify on live Gmail after UI updates. */
export const SELECTORS = {
  contactNames: [
    '[role="main"] tr.zA .yW [email]',
    '[role="main"] tr.zA .yW :is(.zF,.yP)',
    '[role="main"] .gD',
  ],
  senderAddresses: [
    '[role="main"] .go',
    '[role="main"] .g2',
    '[role="main"] .g6 [email]',
    '[role="dialog"] [email]',
  ],
  contactPhotos: [
    '[role="main"] img.ajn',
    '[role="main"] .gK img',
    '[role="main"] img[data-hovercard-id]',
  ],
  subjects: ['[role="main"] tr.zA .bog', '[role="main"] h2.hP'],
  labels: [
    '[role="navigation"] a[href*="#label/"]',
    '.aim a[href*="#label/"]',
    '[role="navigation"] a[href*="#label%2F"]',
  ],
  recentMessages: ['[role="main"] tr.zA .y2'],
  conversationMessages: ['[role="main"] .a3s.aiL', '[role="main"] .a3s'],
  media: [
    '[role="main"] .a3s img',
    '[role="main"] .aQH',
    '[role="main"] .aZo',
    '[role="dialog"] .dL',
  ],
  typingArea: [
    '[contenteditable="true"][g_editable="true"]',
    '[contenteditable="true"].Am.editable',
    'input[name="subjectbox"]',
  ],
  chatHeader: [
    '[role="main"] .g2',
    '[role="main"] .hb',
    '[role="dialog"] [email]',
    'input[name="to"]',
    'input[name="cc"]',
    'input[name="bcc"]',
  ],
};

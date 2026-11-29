# Privacy and permissions — development preview

## Scope

bHiVE Gmail Guard operates on the Gmail website. It reads the currently rendered Gmail elements needed for visual masking, local highlighting, and optional Matrix text decoding. It does not implement email harvesting, remote storage, analytics, automatic email sending, or a Gmail API integration. A user-initiated template insertion writes only the selected locally saved plain-text template into a recognized draft editor. Gmail itself continues to process email and drafts in its normal manner.

## Chrome permissions

| Permission | Purpose |
| --- | --- |
| `storage` | Save privacy settings, local theme, PIN hash and lock state, custom profile, templates, notes, reminders and sender highlight references. |
| `alarms` | Schedule local reminder events. |
| `notifications` | Show generic reminder notifications. |
| `https://mail.google.com/*` | Run the Gmail content script, style recognized DOM elements and communicate with the active Gmail tab for explicit template insertion. |

No all-sites host permission, Gmail OAuth token or external backend is included. The extension uses Chrome local storage, not Chrome sync storage. The extension does not make network requests for its own data. GitHub README badges are external repository documentation images and not loaded by the installed extension.

## Data stored

Settings, selected local wallpaper, manually entered templates, contact references, notes, sender addresses for highlighting, reminders, coded words, and a custom privacy profile are stored locally. The PIN is represented by a per-PIN random salt and PBKDF2-SHA-256 hash; the lock state is a local boolean. The four-digit PIN is a low-entropy visual deterrent, not an authentication boundary.

Email text used in the canvas decoder is held temporarily in the page's content-script memory; it is not saved in the extension's storage. Gmail email addresses in inbox rows are compared locally against a user-entered highlight list. No automatic contact extraction or collection is performed.

## Backups and removal

JSON backups include the locally stored preferences and productivity data, but exclude PIN and lock state. Backups are not encrypted. Removing the extension normally removes its local extension storage; deleting downloaded backups is a separate action. The user can also remove individual saved notes, templates, reminders, highlights, wallpaper, or the PIN through the relevant controls.

## Limitations

This is not a replacement for Gmail's account security, operating-system locking, encryption, data-loss prevention, or irreversible redaction. DOM masking can miss new Gmail layouts, and browser tools, screen readers or other extensions may access original content. Screen lock does not log the user out of Google. Before public distribution, review these statements against the actual tested build and publish a privacy policy appropriate to the release.

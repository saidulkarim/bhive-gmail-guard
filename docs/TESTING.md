# Verification and live-Gmail acceptance checklist

## Checks completed during source-package preparation

| Check | Result |
| --- | --- |
| TypeScript/TSX syntax transpilation | Passed for all 17 source files. This was a syntax check, not full dependency-resolved type checking. |
| Node core regression tests | 6 passed: normalization, profiles, custom Matrix words/highlights, PIN hashing, custom profile persistence, panic actions. |
| Chromium local DOM fixture | Passed with representative synthetic Gmail markup and mocked extension APIs: Matrix theme, subject decode/reconceal, text preservation, screenshot opacity, disable cleanup, sender highlight, template insertion, panic fallback, full lock overlay, masked numeric input, locked insertion denial, wrong PIN and correct PIN unlock. The test used a local mock bridge for WebCrypto; actual hashing was separately exercised by the Node tests. |
| Dependency installation | Blocked in the packaging environment by unavailable npm registry DNS. |
| Full TypeScript, ESLint and Vite build | Not run successfully; requires installed project dependencies. |
| Actual Chrome extension and live Gmail | Not verified. |

## Run on your machine

1. Run `npm install`, `npm test`, `npx tsc -b`, `npm run lint`, `npm run build`.
2. Verify that `dist/manifest.json` references existing content/background scripts, popup and icon files. The build script checks those assets automatically.
3. Load `dist` as an unpacked extension. Open Chrome's Extensions page and inspect any errors. Refresh Gmail.

## Acceptance checklist

Use a non-sensitive test mailbox and messages. Test standard inbox and different Gmail density/layout settings, opened conversations, reply, forward, compose, and at least two Gmail tabs. Check the following manually:

- The popup opens; Matrix dashboard, tab navigation, expanded dashboard and version display are correct.
- Individual privacy toggles conceal the intended items and disable cleanly. Check sender names, addresses, profile photos, subjects, snippets, opened bodies, attachments, To/Cc/Bcc fields and draft text.
- Matrix Decode does not alter email content; hover decodes eligible text, leaving re-conceals it, unsupported formatted email remains blurred, and reduced-motion mode works.
- Privacy still applies after searching, switching folders, changing account tabs, loading new rows, resizing and scrolling.
- Screenshot mode removes recognized content opaquely with no hover reveal; inspect unrecognized regions, hover cards and menus. Turn the mode off and verify the prior settings return.
- Home, Office, Public and saved Custom profiles apply the expected settings. Panic works with and without a PIN.
- The local lock overlays the full page, blocks normal interaction, validates an incorrect PIN, unlocks with the correct four-digit PIN (including leading zero), changes/removes PIN with the current PIN, and synchronizes loaded Gmail tabs.
- No unwanted browser password suggestions appear in your Chrome setup. The PIN remains masked while typed. Third-party managers may behave differently.
- Inactivity locks a visible Gmail tab after the configured period. Returning to a previously hidden tab starts a fresh timer in this preview.
- Rain covers the viewport outside the PIN form, custom words appear in the next lock session, and the canvas disappears after unlocking.
- Each theme and wallpaper option works acceptably. Native Gmail dialogs and HTML emails remain usable; switch to Default if there is a contrast issue.
- Templates can be saved, copied and explicitly inserted into an active Gmail compose body without sending the message. Insertion while locked is rejected.
- Notes/labels, highlights, reminders and backup/restore work locally. Notification text is generic. A backup contains no PIN or lock state.
- Disable the privacy master switch and remove/disable the extension; refresh Gmail and verify the native layout returns.

Only publish an installable ZIP after the above checks succeed. Record Gmail selector or compatibility problems and adjust the code before public distribution.

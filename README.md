# bHiVE Gmail Guard

**Your Inbox. Your Privacy. Your Control.**

`SYSTEM ONLINE // MATRIX MAIL`

![Version](https://img.shields.io/badge/VERSION-0.0.1-39FF78?style=for-the-badge&labelColor=000000)
![Matrix](https://img.shields.io/badge/MATRIX-MAIL-39FF78?style=for-the-badge&labelColor=000000)
![Chrome](https://img.shields.io/badge/CHROME-MANIFEST_V3-39FF78?style=for-the-badge&labelColor=000000)

bHiVE Gmail Guard is an independent Chrome extension designed to make Gmail more visually private and customizable. Inspired by the bHiVE WhatsApp Guard product family, it brings a black and neon-green Matrix experience, interactive text decoding, a local PIN screen lock, and productivity tools to Gmail.

> **Development preview — v0.0.1.** The extension uses Gmail page structure rather than a Gmail API. Features are best-effort and may need selector adjustments after Gmail interface updates. Visual concealment is not encryption, account authentication, or guaranteed redaction.

## Matrix Mail experience

- Matrix-styled control dashboard with animated digital rain and sticky navigation.
- Expandable dashboard, or a compact Chrome toolbar popup.
- Matrix, AMOLED, Dark, Light and Default Gmail surface themes.
- Progressive Matrix Decode on supported subjects, snippets and plain email bodies; text becomes concealed again when the pointer leaves.
- Full-viewport digital rain around the PIN form. The PIN box stays black and readable.
- Custom coded words in the rain, local wallpaper and adjustable email font size.
- Reduced-motion preference respected by the animations.

Matrix Decode preserves the original displayed email text. It is a visual overlay; complex formatted emails, attachments and large or unsupported text blocks use the ordinary blur instead. It does not encrypt messages or change email content.

## Quick start — developer installation

### Requirements

- Windows, macOS or Linux with Node.js 20.19+ or 22.12+ (a recent LTS release is recommended).
- npm, Google Chrome 120 or later, and optionally VS Code/Git.
- No server, database, Google API key or OAuth configuration.

This ZIP contains the full project source and configuration, not a compiled Chrome extension. If you already initialized a Vite starter, back it up and extract the package into the project root, replacing the starter files. A clean folder is preferable; preserve your `.git` directory and any personal work if applicable.

The dependency ranges are supplied in `package.json`. The package does not include a generated `package-lock.json`; run `npm install` to resolve dependencies and create the lockfile. Commit that lockfile to GitHub, and use `npm ci` for reproducible installations thereafter. If you previously created a Vite starter using different dependency versions, `npm install` will reconcile its dependencies with this project's package manifest.

```powershell
cd "D:\Working\bSoft\Extensions\bhive-gmail-guard"
npm install
npm run format
npm test
npm run lint
npm run build
```

If PowerShell blocks `npm.ps1`, use `npm.cmd` instead (for example, `npm.cmd install` and `npm.cmd run build`), without changing your organization's security policy.

### Load the extension in Chrome

1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this project's **dist** folder.
4. Pin **bHiVE Gmail Guard** to the Chrome toolbar.
5. Open or refresh `https://mail.google.com/`.
6. Open the extension popup and customize the privacy settings.

After changing source code, run `npm run build`, reload the extension on the Extensions page, and refresh Gmail. `npm run dev` previews the dashboard only; it does not inject privacy controls into Gmail.

## User guide

### 1. Privacy panel

The master switch controls privacy masks and sender highlights. Theme and screen-lock controls are independent. Privacy options start off until selected. Matrix is the initial Gmail surface theme; change to Default if you prefer the native Gmail appearance.

| Control | Purpose |
| --- | --- |
| Blur sender names | Conceal recognized names in inbox rows and opened messages. |
| Blur email addresses | Conceal recognized displayed sender and recipient addresses. |
| Blur avatars | Conceal recognized sender profile images. |
| Blur email subjects | Conceal subjects in inbox and opened email. |
| Blur inbox previews | Conceal message snippets. |
| Blur email body | Conceal recognized open-email bodies, including media via ordinary blur. |
| Blur attachments and media | Conceal recognized attachment cards and embedded images. |
| Blur compose area | Conceal recognized draft body and subject while typing. |
| Blur recipient details | Conceal recognized To, Cc and Bcc fields/details. |
| Focus mode | Dim recognized navigation and side panels until hovered or focused. |
| Screenshot mode | Opaquely conceal recognized private regions and disable hover reveal temporarily. Turn it off to restore your prior privacy choices. |
| Matrix Decode | Scramble eligible concealed text, then decode progressively on hover. |
| Reveal on hover | Temporarily reveal the item under the pointer. Turn off for stronger visual concealment. |
| Blur intensity | Set a blur radius from 2 to 20 pixels. Blur is not irreversible redaction. |

Do not rely on the extension to sanitize screenshots. Inspect the entire capture yourself: Gmail UI changes, tooltips, notifications, account menus and unrecognized DOM elements can expose information. Do not share an image that still contains confidential information.

### 2. Privacy profiles and Panic mode

- **Home:** defaults with individual concealment options off.
- **Office:** conceals sender names, addresses, subjects, inbox previews and composing fields.
- **Public:** enables all individual privacy masks, stronger blur and no hover reveal.
- **Save custom / Load custom:** save or restore one preferred privacy configuration. Transient Screenshot mode is not saved in the custom profile.
- **Panic:** press `Alt + Shift + P` while Gmail is active, or use the Panic button. With a PIN configured, this activates the local lock. Without a PIN, this enables Screenshot mode; turn Screenshot mode off to return to your prior settings.

### 3. Screen lock

Open **Lock**, enter exactly four numeric digits, and choose **Set PIN**. Leading zeros are supported. The PIN entry uses a visually masked text field, numeric input mode and disabled autocomplete rather than a native password field. This reduces password-manager popups but cannot guarantee suppression by every browser or password manager.

- Click **Lock now** or press `Alt + Shift + L` on Gmail.
- The full-page black overlay displays animated Matrix rain behind a separate PIN card.
- Enter the correct PIN to unlock. Incorrect PINs produce a validation message; there is a short delay before another attempt.
- The same lock state applies across loaded Gmail tabs in the same Chrome profile.
- Enable inactivity locking at 1, 5, 10, 15 or 30 minutes. This preview checks inactivity while a Gmail tab is visible and resets the timer when returning to a hidden tab; it is not an operating-system lock or a background computer-idle monitor.
- To change or remove the PIN, provide the current PIN in the Lock panel.

The PIN is stored as a salted PBKDF2-SHA-256 hash (210,000 iterations), not as plain text. A four-digit PIN has low entropy, and the overlay can be bypassed by disabling the extension or using another browser/profile. Use your device lock and Google account protections for real access control.

### 4. Theme panel

Choose the Matrix theme for black Gmail surfaces and neon-green accents. The other theme presets are Dark, Light, AMOLED and Default. All surface overrides are best-effort, not complete replacements for Gmail's built-in theme system. If an HTML email or native Gmail dialog becomes difficult to read, select Default.

- Adjust supported email font sizes between 12 and 22 pixels.
- Choose a local PNG, JPEG or WebP wallpaper (up to approximately 1.4 MB), or remove it.
- Add up to 20 custom rain words consisting of 1–24 letters A–Z or digits; words take effect the next time the lock opens. An empty list uses product-themed words such as BHIVE, MATRIX and MAIL.
- The **Digital rain ON/OFF** button pauses the decorative dashboard rain for the current popup session.

### 5. Tools panel

**Email templates and quick replies:** write a reusable response, save it, then copy it or insert it into a draft. To insert, open Gmail Compose or Reply, place your cursor in its message body, open the toolbar popup, and click **Insert into draft**. The extension inserts plain text only into a recognized, last-focused compose body on the active Gmail tab. It does not send emails. If Gmail changes its editor, use Copy and paste manually. The expanded dashboard can still copy templates, but insertion requires the popup on the Gmail tab.

**Contact notes and labels:** enter your own contact reference and a note/label, then save, edit or delete it. These are local reference notes, not Gmail labels or synced contacts.

**Reminders:** enter reminder text and a future date/time. Chrome shows a generic reminder notification when due, if notification permissions and browser/OS conditions permit. Open the Tools panel to read the saved reminder. These are not Google Calendar events.

**Highlight senders:** add an exact email address. Matching recognized inbox rows receive a green outline. Remove an address to stop highlighting it. Highlighting is suppressed in Screenshot mode.

### 6. Backup panel

Export privacy settings, the custom profile, theme, templates, notes, reminders and other local configuration to JSON. Importing a backup replaces those settings. The PIN hash, PIN and lock state are excluded. Backups may contain private notes, contact references and templates in plain text: store them securely.

The Tools and lock controls include partial English/Bangla support; the primary dashboard is currently English.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Alt + Shift + L | Activate the local Gmail lock if a PIN is configured. |
| Alt + Shift + P | Panic mode: lock or enable screenshot concealment. |

Shortcuts run only when the Gmail page receives the keystroke; Chrome, the OS or Gmail may intercept a combination. The popup buttons are the fallback.

## Development architecture

```text
bhive-gmail-guard/
├── public/
│   ├── icons/                 # Matrix shield/mail icon and PNG sizes
│   └── manifest.json          # Chrome Manifest V3
├── scripts/
│   ├── build-extension.mjs    # Bundle content/background and verify manifest assets
│   └── test.mjs               # Node-based core regression tests
├── src/
│   ├── background/service-worker.ts
│   ├── components/Toggle.tsx
│   ├── content/
│   │   ├── index.ts
│   │   ├── selectors.ts       # Gmail-specific DOM heuristics
│   │   ├── privacy.css
│   │   └── modules/
│   │       ├── privacy.ts
│   │       ├── matrixDecode.ts
│   │       ├── lockRain.ts
│   │       ├── extras.ts
│   │       └── templates.ts
│   ├── popup/                 # React dashboard and tools
│   ├── shared/                # Product config, local extras, panic helper
│   ├── storage/settings.ts
│   ├── types/settings.ts
│   ├── index.css
│   └── main.tsx
├── docs/
├── package.json
├── tsconfig*.json
├── vite.config.ts
├── eslint.config.js
├── .prettierrc
└── README.md
```

React + TypeScript provide the popup; Vite builds the UI and esbuild bundles the content script and background service worker. Gmail DOM selectors are centralized in `src/content/selectors.ts`. Content-script reconciliation uses a throttled mutation observer and periodic refresh while privacy features are active. Canvas animations use a frame-rate limit and are cleaned up when no longer needed.

Product metadata is in `src/shared/config.ts`. Keep version `0.0.1` consistent in that file, `package.json` and `public/manifest.json` until you deliberately release a different extension version.

### Commands

| Command | Purpose |
| --- | --- |
| `npm install` | Resolve dependencies and generate the lockfile. |
| `npm ci` | Restore dependencies from a committed lockfile. |
| `npm run dev` | Preview the React dashboard. |
| `npm run format` | Format the source using Prettier. |
| `npx tsc -b` | TypeScript project checking. |
| `npm test` | Run six core regression tests. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Type-check, compile and prepare `dist`. |

## Share a pre-release on GitHub

After building, load the extension and perform the live-Gmail checks in [docs/TESTING.md](docs/TESTING.md). To make an installable ZIP on Windows:

```powershell
npm run build
Compress-Archive -Path .\dist\* -DestinationPath .\bHiVE-Gmail-Guard-v0.0.1.zip -Force
```

The ZIP root must contain `manifest.json`, `index.html`, `content.js`, `background.js`, `privacy.css`, `assets/` and `icons/`. Attach this compiled ZIP as a release asset in GitHub, use tag `v0.0.1`, title **bHiVE Gmail Guard v0.0.1 — Matrix Mail**, and mark it as a pre-release. Users must download the compiled asset, not the automatically generated Source code ZIP. A user installs by extracting it and selecting the folder containing `manifest.json` using Chrome's Load unpacked button. Retain the extracted folder.

Once the release asset exists, optionally add this Matrix download badge near the top of the README:

```markdown
[![Download Matrix Mail](https://img.shields.io/badge/DOWNLOAD-MATRIX_MAIL-39FF78?style=for-the-badge&labelColor=000000)](../../releases/download/v0.0.1/bHiVE-Gmail-Guard-v0.0.1.zip)
```

## Privacy and permissions

The extension has no custom backend and does not use Gmail OAuth, Gmail API, analytics, or external data collection. Gmail itself continues its normal Google-hosted operation. The extension processes recognized elements locally to apply visual styles. The host permission is restricted to `https://mail.google.com/*`. See [docs/PRIVACY.md](docs/PRIVACY.md) for permission and storage details.

## Testing status and limitations

Source syntax transpilation, six core unit tests, and a Chromium DOM fixture smoke test with mocked extension APIs passed during package preparation. Dependency installation could not complete in the packaging environment because npm registry DNS was unavailable; therefore the complete dependency-resolved TypeScript check, ESLint, Vite production build, installation as an actual extension, and live Gmail tests are **not verified**. Follow the test checklist before sharing publicly. The package is an independent development preview, not a Chrome Web Store release.

Gmail DOM class names and structures can change without notice. Templates, attachment concealment, sender matching, theme coverage and privacy selectors may require changes on your Gmail layout. No email is sent automatically. The extension is not intended for account authentication, cryptographic encryption, screenshot prevention or guaranteed security.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| `node` not recognized | Install Node.js LTS, restart the terminal and check PATH. |
| `npm.ps1` blocked | Use `npm.cmd` / `npx.cmd` or follow approved local execution-policy guidance. |
| Missing dependencies | Run `npm install` first. |
| Missing `dist/manifest.json` | Run `npm run build` and resolve all build errors. |
| Settings do not affect Gmail | Reload the extension, refresh Gmail and confirm the host permission. |
| Some Gmail elements remain visible | Gmail's structure may differ; report the affected view without sharing real private email contents. |
| Template insertion fails | Focus a Gmail draft body, use the toolbar popup, or copy/paste manually. |
| Forgot local PIN | The extension is a visual guard; removing/resetting its local extension data can clear the lock and may delete saved settings. Export backups first if possible. |

## Roadmap

After live testing: refine selectors for different Gmail layouts and languages, improve theme coverage and compose compatibility, add broader automated integration tests, optimize animation performance, and prepare a privacy review and Chrome Web Store listing.

---

**bHiVE Gmail Guard** · **Matrix Mail** · `v0.0.1`

*Your Inbox. Your Privacy. Your Control.*

`WELCOME TO THE MATRIX`

Independent extension. Not affiliated with or endorsed by Google. No software license has been selected for this project; choose an appropriate license before public distribution.

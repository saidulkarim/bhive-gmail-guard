<div align="center">

# bHiVE Gmail Guard

### MATRIX MAIL

**Your Inbox. Your Privacy. Your Control.**

A Matrix-inspired privacy and productivity extension for Gmail.

[![Download ZIP](https://img.shields.io/badge/Download-Matrix%20Mail-176B87?style=for-the-badge&logo=github&logoColor=white&labelColor=24292f)](../../releases/download/v0.0.1/bHiVE-Gmail-Guard-v0.0.1.zip)
[![Pre-release](https://img.shields.io/badge/v0.0.1-Pre--release-64748b?style=for-the-badge&labelColor=24292f)](../../releases/tag/v0.0.1)
![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-475569?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=24292f)

[Installation](#installation) · [User guide](#user-guide) · [Shortcuts](#keyboard-shortcuts) · [Development](#development) · [Privacy](#privacy-and-security)

`SYSTEM ONLINE // MATRIX MAIL`

</div>

---

## Overview

**bHiVE Gmail Guard** brings an interactive Matrix experience to Gmail, combining visual privacy, progressive text decoding, a local PIN screen lock and everyday productivity tools in one browser extension.

Whether working in an office, sharing a screen or simply personalizing your inbox, you can choose what is visible and how it is revealed.

> **Early preview — version 0.0.1.** Designed for desktop Google Chrome. Visual privacy features are best-effort and depend on Gmail's changing interface. This is not an email encryption or account security product.

## The Matrix experience

| Feature | Experience |
| :--- | :--- |
| **Matrix Decode** | Scrambled characters progressively reveal readable text on hover. |
| **Synchronized inbox reveal** | Supported sender names, subjects and previews decode together when hovering over an email row. |
| **Full email reveal** | Hover over the supported reading area to decode the email body as a group. |
| **Label privacy** | Conceal custom Gmail labels and decode them individually on hover. |
| **Digital Rain** | Animated falling characters in the dashboard and across the lock screen. |
| **Matrix theme** | Black surfaces and signature Matrix accents, including supported empty inbox tabs. |
| **Control dashboard** | Wide 560px popup and an expandable full-tab dashboard. |

A simplified illustration of the text reveal:

```text
CONCEALED   //  ア7カ01ネ9シ0101タ8ク
DECODING    //  Project Reポ7ネ01シ8ク
REVEALED    //  Project Review Meeting
```

Move the pointer away to conceal the text again. The original email is not rewritten. Long or unsupported content may fall back to ordinary blur, and text not loaded by Gmail cannot be recovered by the extension.

## Installation

### Install the pre-release ZIP (recommended for users)

[**Download bHiVE Gmail Guard v0.0.1**](../../releases/download/v0.0.1/bHiVE-Gmail-Guard-v0.0.1.zip) or visit the [release page](../../releases/tag/v0.0.1).

1. Download `bHiVE-Gmail-Guard-v0.0.1.zip` from the release **Assets** section.
2. Extract the ZIP to a permanent folder on your computer.
3. Open Google Chrome and enter `chrome://extensions/` in the address bar.
4. Enable **Developer mode** in the upper-right corner.
5. Click **Load unpacked**.
6. Select the extracted folder containing `manifest.json`.
7. Open the Extensions menu and pin **bHiVE Gmail Guard**.
8. Open or refresh [Gmail](https://mail.google.com/).

> Download the named extension ZIP, **not** GitHub's automatically generated Source code ZIP. No Node.js, npm, server or API key is required for the compiled extension. Keep the extracted folder after installation.

### Update an existing installation

Download the replacement release asset, extract it over the existing extension files, open `chrome://extensions/`, click **Reload** on Gmail Guard and refresh Gmail. GitHub-distributed unpacked extensions do not update automatically.

## User guide

Open the toolbar popup to access **Privacy**, **Lock**, **Theme**, **Tools** and **Backup**. Use **Expand dashboard** for a larger workspace.

### 1. Privacy — choose what to conceal

Enable the master privacy switch, then select the information you want to hide.

| Control | What it conceals |
| :--- | :--- |
| Sender names and addresses | Recognized sender identities and displayed addresses |
| Avatars | Sender profile images |
| Subjects and previews | Email titles and inbox snippets |
| Email body | Supported opened email content |
| Attachments and media | Recognized attachment cards and images |
| Compose area | Recognized draft fields and message content |
| Recipient details | Recognized To, Cc and Bcc information |
| Gmail labels | Custom sidebar label names; standard navigation stays readable |

Turn on **Matrix Decode** and **Reveal on hover** to reveal supported concealed text through the decoding animation. Adjust **Blur intensity** to your preference. For more concealment, turn off hover reveal.

**Privacy profiles:** Home, Office and Public offer preset configurations. Save or load a Custom profile for your own preferences.

**Focus mode** dims supported navigation and side panels without adding a separate text background. **Screenshot mode** opaquely conceals recognized private regions and disables hover reveal. Always inspect screenshots before sharing them; not every sensitive element can be detected.

### 2. Lock — protect your visible inbox

1. Open the **Lock** tab.
2. Set a four-digit PIN. Leading zeros are supported.
3. Enable **Double-L Quick Lock** if desired.
4. Click **Lock now**, or press `L` twice quickly outside a typing field.
5. Enter the correct PIN and press **Enter** or click **Unlock**.

The lock displays full-screen Matrix Digital Rain behind a masked PIN entry card. Configure an inactivity timer if you want automatic locking while Gmail is visible. The local lock state is shared across loaded Gmail tabs in the same Chrome profile.

To change or remove a PIN, use the current PIN in the Lock panel. Password-manager suggestions are suppressed where possible, but individual password managers may override those settings.

### 3. Theme — personalize Gmail

| Theme | Appearance |
| :--- | :--- |
| Matrix | Signature black cyber interface |
| AMOLED | Deep black surfaces |
| Dark | Dark interface |
| Light | Light interface |
| Default | Original Gmail appearance |

Adjust supported email font sizes, choose a local wallpaper, customize rain words and toggle decorative dashboard rain. Select **Default** if a native Gmail dialog or HTML email is difficult to read under another theme.

### 4. Tools — simplify everyday email tasks

| Tool | How to use it |
| :--- | :--- |
| Email templates / quick replies | Save reusable messages, copy them or insert plain text into a supported Gmail draft from the toolbar popup. |
| Contact notes and labels | Save local notes and reference labels; these are not synced Gmail labels. |
| Sender highlighting | Add an email address to highlight supported matching inbox rows. |
| Reminders | Save reminder text and a future time for a local browser notification. |

To insert a template, open Compose or Reply, focus the message body, open the extension popup and choose **Insert into draft**. If insertion is unavailable, copy and paste manually. The extension does not send emails automatically.

### 5. Backup — keep your preferences

Use **Export** to save supported settings and tools to a JSON file. Use **Import** to restore them on another installation. Importing replaces the supported local settings. The PIN and lock state are excluded; configure your PIN again on a new machine.

Backups may contain private notes, templates and contact references in plain text. Store them securely.

## Keyboard shortcuts

| Shortcut | Action |
| :--- | :--- |
| `ll` / `LL` / `lL` / `Ll` | Lock Gmail by pressing L twice within 400 ms |
| `Enter` | Submit the entered PIN to unlock |
| `Alt + Shift + P` | Activate Panic Mode |

Double-L requires a configured PIN and the enabled Quick Lock setting. It ignores typing fields and held-down key repeats. Gmail's native L shortcut is reserved while Quick Lock is enabled; disable Quick Lock to restore normal L behavior. Panic Mode locks Gmail when a PIN is configured, or enables Screenshot mode otherwise.

## Privacy and security

- Settings and productivity data are stored locally in the Chrome profile.
- No dedicated backend, database, Gmail API key or OAuth setup is required.
- The PIN is stored as a salted hash rather than plain text.
- Gmail access is used to apply visual features to supported page elements.

| Permission | Purpose |
| :--- | :--- |
| `storage` | Save local settings, PIN hash and productivity data |
| `alarms` | Schedule local reminders |
| `notifications` | Display reminder notifications |
| `https://mail.google.com/*` | Apply privacy, theme and productivity features to Gmail |

**Important limitations:** Matrix Decode is a visual concealment effect, not cryptographic encryption. The PIN overlay is not Google account authentication and can be bypassed by disabling the extension or using a different browser/profile. Use your operating system lock and Google account security for real access control. Blur and Screenshot mode are not guaranteed redaction. Review [privacy documentation](docs/PRIVACY.md) for more detail.

## Development

### Technology stack

React · TypeScript · Vite · esbuild · Chrome Manifest V3 · Canvas · CSS · Chrome Local Storage · ESLint · Prettier

### Build from source

Install a recent Node.js LTS compatible with the project's dependencies, npm, and desktop Chrome (120 or later according to the manifest). Git and VS Code are recommended for development.

Clone or pull the repository, then open its root directory in your terminal. If `package-lock.json` is present, run:

```powershell
npm ci
```

Otherwise use `npm install` to generate the lockfile. Then run:

```powershell
npm run format
npm test
npx tsc -b
npm run lint
npm run build
```

Load the generated `dist` directory through Chrome's **Load unpacked** option. After source changes, rebuild, reload the extension and refresh Gmail.

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Preview the React dashboard only |
| `npm run format` | Format source files |
| `npm test` | Run core regression tests |
| `npx tsc -b` | Validate TypeScript projects |
| `npm run lint` | Check source quality |
| `npm run build` | Generate the installable extension in `dist/` |
| `npm outdated` | Check available dependency updates |

If PowerShell blocks `npm.ps1`, use `npm.cmd` and `npx.cmd` instead. Upgrade dependencies with care: TypeScript and typescript-eslint must have compatible peer versions.

### Project structure

```text
bhive-gmail-guard/
├── public/                 # Manifest and extension icons
├── scripts/                # Build and regression tests
├── src/
│   ├── background/          # Reminder service worker
│   ├── components/          # Shared UI components
│   ├── content/             # Gmail integration and styles
│   │   ├── modules/         # Privacy, Matrix Decode, lock and templates
│   │   ├── selectors.ts     # Gmail DOM selectors
│   │   └── privacy.css      # Gmail visual styling
│   ├── popup/               # React dashboard and tools
│   ├── shared/              # Configuration and shared logic
│   ├── storage/             # Local settings
│   └── types/               # TypeScript definitions
├── docs/                   # Privacy and testing documentation
├── package.json
└── README.md
```

### Package a GitHub pre-release

After a successful build and live Gmail smoke test, create the distribution ZIP on Windows:

```powershell
npm run build
Compress-Archive -Path .\dist\* -DestinationPath .\bHiVE-Gmail-Guard-v0.0.1.zip -Force
```

Verify `manifest.json` is at the ZIP root. Upload the compiled asset to GitHub Releases under tag `v0.0.1`, mark it as a pre-release and publish. Keep product version metadata consistent across `package.json`, `public/manifest.json` and `src/shared/config.ts`.

## Troubleshooting

| Problem | What to try |
| :--- | :--- |
| Chrome cannot load the extension | Extract the compiled ZIP and select the folder containing `manifest.json`. |
| No privacy effect in Gmail | Enable the master switch and desired controls, reload the extension and refresh Gmail. |
| Text remains concealed on hover | Enable Reveal on hover; disable Screenshot mode. |
| PIN does not unlock | Verify the PIN; try the Unlock button if Enter is intercepted. |
| Double-L does not lock | Set a PIN, enable Quick Lock and press L twice outside editable fields. |
| Theme makes a dialog unreadable | Switch to Default and report the affected screen. |
| Template insertion fails | Focus the draft body before opening the toolbar popup, or copy and paste. |

## Release status and feedback

**v0.0.1 — Matrix Mail Edition** is an early development preview. Future work may include more Gmail compatibility improvements, refined animations, accessibility enhancements and performance optimization. See the [testing guide](docs/TESTING.md) for checks before distribution.

Report bugs or suggestions via [GitHub Issues](../../issues). Include your Chrome version, extension version, steps to reproduce and expected behavior. Remove private email contents and account information from screenshots or logs.

## About bHiVE

Part of the bHiVE browser privacy product family, alongside **bHiVE WhatsApp Guard — Matrix Edition**.

This independent project is not affiliated with, endorsed by or sponsored by Google. Gmail and Chrome are trademarks of their respective owners. No software license is asserted here; refer to the repository's license, if provided.

---

<div align="center">

**bHiVE Gmail Guard · MATRIX MAIL**

*Your Inbox. Your Privacy. Your Control.*

`ACCESS GRANTED // WELCOME TO THE MATRIX`

</div>

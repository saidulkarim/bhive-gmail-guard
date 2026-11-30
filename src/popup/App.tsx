import { useEffect, useState, useRef } from 'react';
import { ShieldCheck, EyeOff, Settings2, Power, RotateCcw, ExternalLink } from 'lucide-react';
import Tools from './Tools';
import { APP_CONFIG } from '../shared/config';
import { panic } from '../shared/panic';
import Toggle from '../components/Toggle';
import {
  DEFAULT_SETTINGS,
  getSettings,
  saveSettings,
  resetSettings,
  makeProfile,
  getCustomProfile,
  saveCustomProfile,
} from '../storage/settings';
import type { ExtensionSettings } from '../types/settings';
import './App.css';
import './Matrix.css';

type Panel = 'privacy' | 'lock' | 'theme' | 'tools' | 'backup';
const panels: { id: Panel; label: string }[] = [
  { id: 'privacy', label: 'Privacy' },
  { id: 'lock', label: 'Lock' },
  { id: 'theme', label: 'Theme' },
  { id: 'tools', label: 'Tools' },
  { id: 'backup', label: 'Backup' },
];
const glyphs = '01アイウエオカキクケコサシスセソ0123456789';
function MatrixRain() {
  return (
    <div className="matrix-rain" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 100) / 18}%`,
            animationDelay: `-${i * 0.83}s`,
            animationDuration: `${5 + (i % 5)}s`,
          }}
        >
          {Array.from({ length: 23 }, (_, j) => glyphs[(i * 7 + j * 11) % glyphs.length]).join(' ')}
        </span>
      ))}
    </div>
  );
}

type PrivacyKey =
  | 'focusMode'
  | 'screenshotMode'
  | 'blurSenderAddresses'
  | 'blurSubjects'
  | 'blurLabels'
  | 'matrixDecode'
  | 'blurContactNames'
  | 'blurContactPhotos'
  | 'blurRecentMessages'
  | 'blurConversationMessages'
  | 'revealOnHover'
  | 'blurMedia'
  | 'blurTypingArea'
  | 'blurChatHeader';
const features: { key: PrivacyKey; label: string; description: string }[] = [
  {
    key: 'blurContactNames',
    label: 'Blur sender names',
    description: 'Conceal sender names in inbox and open email',
  },
  {
    key: 'blurSenderAddresses',
    label: 'Blur email addresses',
    description: 'Conceal displayed sender and recipient addresses',
  },
  {
    key: 'blurContactPhotos',
    label: 'Blur avatars',
    description: 'Conceal supported sender profile images',
  },
  {
    key: 'blurSubjects',
    label: 'Blur email subjects',
    description: 'Conceal inbox and opened email subjects',
  },
  {
    key: 'blurLabels',
    label: 'Blur Gmail labels',
    description: 'Conceal custom sidebar label names; Matrix Decode reveals on hover',
  },
  {
    key: 'blurRecentMessages',
    label: 'Blur inbox previews',
    description: 'Conceal email snippets in the inbox',
  },
  {
    key: 'blurConversationMessages',
    label: 'Blur email body',
    description: 'Conceal opened email text and embedded images',
  },
  {
    key: 'blurMedia',
    label: 'Blur attachments and media',
    description: 'Conceal supported attachment cards and inline images',
  },
  {
    key: 'blurTypingArea',
    label: 'Blur compose area',
    description: 'Conceal draft text and subject while writing',
  },
  {
    key: 'blurChatHeader',
    label: 'Blur recipient details',
    description: 'Conceal supported To, Cc and Bcc fields',
  },
  { key: 'focusMode', label: 'Focus mode', description: 'Dim navigation until hovered or focused' },
  {
    key: 'screenshotMode',
    label: 'Screenshot mode',
    description: 'Opaque concealment of recognized private regions; no hover reveal',
  },
  {
    key: 'matrixDecode',
    label: 'Matrix Decode',
    description:
      'Scramble selected text; hover over a full inbox row, reading pane or custom label to decode',
  },
  {
    key: 'revealOnHover',
    label: 'Reveal on hover',
    description: 'Temporarily reveal concealed content',
  },
];

export default function App() {
  const dashboard = new URLSearchParams(window.location.search).get('view') === 'dashboard';
  const [panel, setPanel] = useState<Panel>('privacy');
  const [motion, setMotion] = useState(true);
  const [settings, setSettings] = useState<ExtensionSettings>({ ...DEFAULT_SETTINGS });
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);
  const current = useRef(settings);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const revision = useRef(0);
  const pendingWrites = useRef(0);
  const preview = typeof chrome === 'undefined' || !chrome.storage?.local;

  useEffect(() => {
    let active = true;
    const load = preview ? Promise.resolve({ ...DEFAULT_SETTINGS }) : getSettings();
    void load
      .then((value) => {
        if (!active) return;
        current.current = value;
        setSettings(value);
        setReady(true);
      })
      .catch(() => {
        if (active) {
          setError(true);
          setStatus('Unable to load settings. Reopen the popup.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const listener = (changes: Record<string, unknown>, area: string) => {
      if (area === 'local' && changes.bhiveGmailGuardSettings)
        void getSettings()
          .then((value) => {
            if (active && pendingWrites.current === 0) {
              current.current = value;
              setSettings(value);
            }
          })
          .catch(console.error);
    };
    if (!preview) chrome.storage.onChanged.addListener(listener);
    return () => {
      active = false;
      if (!preview) chrome.storage.onChanged.removeListener(listener);
    };
  }, [preview]);

  function update<K extends keyof ExtensionSettings>(key: K, value: ExtensionSettings[K]) {
    if (!ready || busy) return;
    commit({ ...current.current, [key]: value });
  }

  function commit(next: ExtensionSettings) {
    if (!ready || busy) return;
    current.current = next;
    setSettings(next);
    const id = ++revision.current;
    if (preview) {
      setStatus('Preview only — not saved');
      return;
    }
    setStatus('Saving…');
    setError(false);
    pendingWrites.current += 1;
    queue.current = queue.current.then(async () => {
      try {
        await saveSettings(next);
        if (id === revision.current) {
          setStatus('Settings saved');
          setError(false);
        }
      } catch {
        if (id === revision.current) {
          setStatus('Save failed. Reopen popup to check saved preferences.');
          setError(true);
        }
      } finally {
        pendingWrites.current -= 1;
      }
    });
  }

  async function loadCustom() {
    if (preview) {
      setStatus('Install extension to load custom profile');
      return;
    }
    try {
      const custom = await getCustomProfile();
      if (!custom) {
        setStatus('Save a custom profile first');
        return;
      }
      commit(custom);
    } catch {
      setError(true);
      setStatus('Unable to load profile');
    }
  }
  async function storeCustom() {
    if (preview) {
      setStatus('Install extension to save custom profile');
      return;
    }
    try {
      await queue.current;
      await saveCustomProfile(current.current);
      setStatus('Custom profile saved');
    } catch {
      setError(true);
      setStatus('Unable to save profile');
    }
  }
  async function runPanic() {
    if (preview) {
      commit({ ...current.current, enabled: true, screenshotMode: true });
      return;
    }
    try {
      await queue.current;
      const result = await panic();
      setStatus(result === 'lock' ? 'Gmail locked' : 'Screenshot mode enabled');
    } catch {
      setError(true);
      setStatus('Unable to activate panic mode');
    }
  }
  async function restore() {
    if (!ready || busy) return;
    setBusy(true);
    ++revision.current;
    setError(false);
    try {
      await queue.current;
      const value = preview ? { ...DEFAULT_SETTINGS } : await resetSettings();
      current.current = value;
      setSettings(value);
      setStatus(preview ? 'Preview defaults restored' : 'Default settings restored');
    } catch {
      setError(true);
      setStatus('Unable to restore defaults');
    } finally {
      setBusy(false);
    }
  }

  const disabled = !ready || busy;
  const featureDisabled = disabled || !settings.enabled;
  const version = preview ? APP_CONFIG.version : chrome.runtime.getManifest().version;
  if (loading) return <main className="loading">Loading bHiVE Guard…</main>;
  return (
    <main
      className={`app matrix-app ${dashboard ? 'dashboard' : ''} ${motion ? '' : 'matrix-paused'}`}
    >
      <header className="app-header">
        <div className="brand-icon" aria-hidden="true">
          <img src={`${import.meta.env.BASE_URL}icons/brand.svg`} alt="" width="46" height="46" />
        </div>
        <div className="brand">
          <h1>
            bHiVE <span>Gmail Guard</span>
          </h1>
          <p>MATRIX MAIL // CONTROL SYSTEM</p>
        </div>
        <span className="version">v{version}</span>
      </header>
      {preview && (
        <p className="notice">
          Browser preview · settings are not persisted and Gmail is not affected.
        </p>
      )}
      <section className="hero-card">
        <MatrixRain />
        <div className="hero-top">
          <ShieldCheck size={32} />
          <span className={`badge ${settings.enabled ? '' : 'inactive'}`}>
            <i />
            {settings.enabled ? 'ENABLED' : 'DISABLED'}
          </span>
        </div>
        <h2>Your Inbox. Your Privacy. Your Control.</h2>
        <p>Protect, personalize and enhance your Gmail experience.</p>
        <a className="gmail-button" href={APP_CONFIG.target} target="_blank" rel="noreferrer">
          Open Gmail <ExternalLink size={14} />
        </a>
      </section>
      <nav className="matrix-nav" aria-label="Control panel">
        {panels.map((p) => (
          <button
            type="button"
            key={p.id}
            aria-pressed={panel === p.id}
            onClick={() => setPanel(p.id)}
          >
            {p.label}
          </button>
        ))}
      </nav>
      <div className="matrix-toolbar">
        <button
          className="matrix-motion"
          type="button"
          aria-pressed={motion}
          onClick={() => setMotion((v) => !v)}
        >
          Digital rain: {motion ? 'ON' : 'OFF'}
        </button>
        <button
          className="matrix-motion"
          type="button"
          hidden={dashboard || preview}
          onClick={() =>
            void chrome.tabs.create({ url: chrome.runtime.getURL('index.html?view=dashboard') })
          }
        >
          Expand dashboard ↗
        </button>
      </div>
      <div hidden={panel !== 'privacy'}>
        <section className="card">
          <h2 className="section-title">
            <Power size={17} />
            Extension control
          </h2>
          <Toggle
            label="Enable bHiVE Guard"
            description="Activate configured privacy features"
            checked={settings.enabled}
            disabled={disabled}
            onChange={(v) => update('enabled', v)}
          />
        </section>
        <section className="card">
          <h2 className="section-title">Privacy profiles</h2>
          <div className="profile-row">
            <button disabled={disabled} onClick={() => commit(makeProfile('home'))}>
              Home
            </button>
            <button disabled={disabled} onClick={() => commit(makeProfile('office'))}>
              Office
            </button>
            <button disabled={disabled} onClick={() => commit(makeProfile('public'))}>
              Public
            </button>
            <button disabled={disabled} onClick={() => void storeCustom()}>
              Save custom
            </button>
            <button disabled={disabled} onClick={() => void loadCustom()}>
              Load custom
            </button>
            <button disabled={disabled} className="panic-button" onClick={() => void runPanic()}>
              Panic · Alt+Shift+P
            </button>
          </div>
        </section>
        <section className="card">
          <h2 className="section-title">
            <EyeOff size={17} />
            Privacy protection
          </h2>
          {features.map((f) => (
            <Toggle
              key={f.key}
              label={f.label}
              description={f.description}
              checked={settings[f.key]}
              disabled={featureDisabled}
              onChange={(v) => update(f.key, v)}
            />
          ))}
        </section>
        <section className="card">
          <h2 className="section-title">
            <Settings2 size={17} />
            Appearance settings
          </h2>
          <label className="range-header" htmlFor="blur-intensity">
            Blur intensity <strong>{settings.blurIntensity}px</strong>
          </label>
          <input
            id="blur-intensity"
            className="range"
            type="range"
            min={2}
            max={20}
            value={settings.blurIntensity}
            disabled={featureDisabled}
            onChange={(e) => update('blurIntensity', Number(e.target.value))}
          />
          <div className="range-labels">
            <span>Light</span>
            <span>Strong</span>
          </div>
        </section>
        <button className="reset-button" disabled={disabled} onClick={() => void restore()}>
          <RotateCcw size={15} />
          {busy ? 'Restoring…' : 'Restore default settings'}
        </button>
        <div className={`save-status ${error ? 'error' : ''}`} role="status">
          {status}
        </div>
      </div>
      <Tools preview={preview} panel={panel} />
      <footer>
        <strong>bHiVE Gmail Guard</strong>
        <span>Protect · Personalize · Simplify</span>
        <small>Visual privacy only · Independent extension, not affiliated with Google.</small>
      </footer>
    </main>
  );
}

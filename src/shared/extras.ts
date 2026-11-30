export const EXTRA_KEY = 'bhiveGmailExtras';
export const LOCK_KEY = 'bhiveGmailLock';
export type Extras = {
  language: 'en' | 'bn';
  theme: 'default' | 'dark' | 'light' | 'amoled' | 'matrix';
  wallpaper: string;
  fontSize: number;
  idle: number;
  doubleL: boolean;
  codedWords: string[];
  highlightSenders: string[];
  replies: string[];
  notes: { id: string; contact: string; text: string; label: string }[];
  reminders: { id: string; text: string; when: number }[];
};
export const defaults: Extras = {
  language: 'en',
  theme: 'matrix',
  wallpaper: '',
  fontSize: 14,
  idle: 0,
  doubleL: true,
  codedWords: [],
  highlightSenders: [],
  replies: [],
  notes: [],
  reminders: [],
};
export type Lock = { salt: string; hash: string; locked: boolean };
const record = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const str = (v: unknown, n = 5000) => (typeof v === 'string' ? v.slice(0, n) : '');
export function normalizeExtras(v: unknown): Extras {
  const x = record(v);
  const arr = (v: unknown) => (Array.isArray(v) ? v.slice(0, 200) : []);
  return {
    language: x.language === 'bn' ? 'bn' : 'en',
    theme:
      x.theme === 'dark' ||
      x.theme === 'light' ||
      x.theme === 'amoled' ||
      x.theme === 'matrix' ||
      x.theme === 'default'
        ? x.theme
        : 'matrix',
    wallpaper:
      typeof x.wallpaper === 'string' &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x.wallpaper) &&
      x.wallpaper.length < 2000000
        ? x.wallpaper
        : '',
    fontSize:
      typeof x.fontSize === 'number' && Number.isFinite(x.fontSize)
        ? Math.max(12, Math.min(22, x.fontSize))
        : 14,
    idle: typeof x.idle === 'number' && [0, 1, 5, 10, 15, 30].includes(x.idle) ? x.idle : 0,
    doubleL: x.doubleL !== false,
    codedWords: [
      ...new Set(
        arr(x.codedWords)
          .map((v) => str(v, 24).trim().toUpperCase())
          .filter((v) => /^[A-Z0-9]{1,24}$/.test(v)),
      ),
    ].slice(0, 20),
    highlightSenders: [
      ...new Set(
        arr(x.highlightSenders)
          .map((v) => str(v, 254).trim().toLowerCase())
          .filter((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)),
      ),
    ].slice(0, 100),
    replies: arr(x.replies)
      .map((v) => str(v))
      .filter(Boolean),
    notes: arr(x.notes)
      .map((v) => {
        const a = record(v);
        return {
          id: str(a.id, 80),
          contact: str(a.contact, 150),
          text: str(a.text),
          label: str(a.label, 80),
        };
      })
      .filter((v) => v.id && v.contact),
    reminders: arr(x.reminders)
      .map((v) => {
        const a = record(v);
        return {
          id: str(a.id, 80),
          text: str(a.text, 500),
          when: typeof a.when === 'number' ? a.when : 0,
        };
      })
      .filter(
        (v) => /^[a-zA-Z0-9-]+$/.test(v.id) && v.text && Number.isFinite(v.when) && v.when > 0,
      ),
  };
}
export async function getExtras() {
  return normalizeExtras((await chrome.storage.local.get(EXTRA_KEY))[EXTRA_KEY]);
}
export async function getLock(): Promise<Lock | null> {
  const x = record((await chrome.storage.local.get(LOCK_KEY))[LOCK_KEY]);
  return typeof x.salt === 'string' && typeof x.hash === 'string'
    ? { salt: x.salt, hash: x.hash, locked: x.locked === true }
    : null;
}
export async function hashPin(pin: string, salt: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 210000, hash: 'SHA-256' },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}

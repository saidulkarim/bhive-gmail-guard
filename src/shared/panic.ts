import { getLock, LOCK_KEY } from './extras';
import { getSettings, saveSettings } from '../storage/settings';
/** Explicit user action. Lock if a PIN exists; otherwise enable opaque screenshot mode. */
export async function panic(): Promise<'lock' | 'screenshot'> {
  const lock = await getLock();
  if (lock) {
    await chrome.storage.local.set({ [LOCK_KEY]: { ...lock, locked: true } });
    return 'lock';
  }
  await saveSettings({ ...(await getSettings()), enabled: true, screenshotMode: true });
  return 'screenshot';
}

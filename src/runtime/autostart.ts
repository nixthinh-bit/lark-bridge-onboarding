import { mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { log } from '../core/logger';
import { writeFileAtomic } from '../platform/atomic-write';
import type { Supervisor } from './supervisor';

/**
 * Which bots the web-page process should bring online when it starts, one
 * machine-wide list. Without it a reboot would only bring back the active
 * profile, so a second bot added from the page would go quiet unnoticed, and
 * one switched off there would come back.
 */
export async function readAutostart(file: string): Promise<string[] | undefined> {
  try {
    const parsed: unknown = JSON.parse(await readFile(file, 'utf8'));
    return Array.isArray(parsed) ? parsed.filter((p): p is string => typeof p === 'string') : undefined;
  } catch {
    return undefined; // never written yet
  }
}

export async function setAutostart(file: string, profile: string, on: boolean): Promise<void> {
  const next = new Set(await readAutostart(file));
  if (on) next.add(profile);
  else next.delete(profile);
  await mkdir(dirname(file), { recursive: true });
  await writeFileAtomic(file, `${JSON.stringify([...next])}\n`, { mode: 0o600 });
}

const RETRY_MS = [15_000, 30_000, 60_000, 120_000, 300_000];

/**
 * Bring a listed bot online, retrying until it works or it leaves the list. A
 * single-bot daemon exits on failure and the OS restarts it, which is what
 * rides out a login before the Wi-Fi is up. This process stays alive for the
 * page, so it has to do its own retrying.
 */
export async function bringOnlineWithRetry(
  supervisor: Pick<Supervisor, 'startProfile'>,
  file: string,
  profile: string,
  report: { online: (profile: string) => void; failed: (profile: string, err: unknown) => void },
  retryMs: readonly number[] = RETRY_MS,
): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      await supervisor.startProfile(profile);
      report.online(profile);
      return;
    } catch (err) {
      log.warn('supervisor', 'autostart-failed', { profile, attempt, err: String(err) });
      if (attempt === 0) report.failed(profile, err);
    }
    await new Promise((r) => setTimeout(r, retryMs[Math.min(attempt, retryMs.length - 1)]));
    if (!(await readAutostart(file))?.includes(profile)) return;
  }
}

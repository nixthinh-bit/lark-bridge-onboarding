import { t } from '../../i18n';
import { readAndPrune, resolveTarget, isAlive } from '../../runtime/registry';
import type { ProcessEntry } from '../../runtime/registry';

/**
 * Pretty-print the list of running lark-channel-bridge processes.
 *
 * `readAndPrune` is a legacy name; read-only views never rewrite registry
 * state. Persistence happens on the next `register` / `unregister` /
 * `updateEntry` call.
 */
export function runPs(): void {
  const live = readAndPrune();
  if (live.length === 0) {
    console.log(t().service.noBots);
    return;
  }
  console.log(t().service.botCount(live.length));
  const rows = live.map((e, idx) => {
    const ago = formatAgo(Date.now() - new Date(e.startedAt).getTime());
    const app = e.botName ? `${e.botName} (${e.appId})` : e.appId;
    return {
      idx: String(idx + 1),
      id: e.id,
      pid: String(e.pid),
      app,
      started: ago,
      version: e.version,
    };
  });
  const m = t().service;
  const headers = { idx: '#', id: 'ID', pid: 'PID', app: 'Bot', started: m.colStarted, version: m.colVersion };
  printTable([headers, ...rows]);
}

export async function runKillCli(target: string | undefined): Promise<void> {
  if (!target) {
    console.error(t().service.killUsage);
    process.exit(1);
  }
  const entry = resolveTarget(target);
  if (!entry) {
    console.error(t().service.killNotFound(target));
    process.exit(1);
  }
  let result: StopProcessEntryResult;
  try {
    result = await stopProcessEntry(entry);
  } catch (err) {
    console.error(t().service.botCloseFailed(entry.id, (err as Error).message));
    process.exit(1);
  }

  console.log(result === 'killed' ? t().service.pidKilled(entry.pid) : t().service.botClosed(entry.id));
}

export type StopProcessEntryResult = 'terminated' | 'killed';

export async function stopProcessEntry(
  entry: Pick<ProcessEntry, 'pid'> & { id?: string },
  timeoutMs = 2000,
): Promise<StopProcessEntryResult> {
  process.kill(entry.pid, 'SIGTERM');

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!isAlive(entry.pid)) {
      return 'terminated';
    }
    await new Promise((r) => setTimeout(r, 100));
  }

  process.kill(entry.pid, 'SIGKILL');
  const forceDeadline = Date.now() + timeoutMs;
  while (Date.now() < forceDeadline) {
    if (!isAlive(entry.pid)) {
      return 'killed';
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`process ${entry.pid} did not exit after SIGKILL`);
}

export function formatAgo(ms: number): string {
  const { ago } = t().service;
  if (ms < 60_000) return ago(Math.floor(ms / 1000), 's');
  if (ms < 3_600_000) return ago(Math.floor(ms / 60_000), 'm');
  if (ms < 86_400_000) return ago(Math.floor(ms / 3_600_000), 'h');
  return ago(Math.floor(ms / 86_400_000), 'd');
}

/** Minimal fixed-width table. Header row is index 0. */
function printTable(rows: Record<string, string>[]): void {
  if (rows.length === 0) return;
  const headerRow = rows[0];
  if (!headerRow) return;
  const cols = Object.keys(headerRow);
  const widths: Record<string, number> = {};
  for (const col of cols) {
    widths[col] = Math.max(...rows.map((r) => displayWidth(r[col] ?? '')));
  }
  for (const r of rows) {
    const line = cols
      .map((c) => padEndDisplay(r[c] ?? '', widths[c] ?? 0))
      .join('  ');
    console.log(line);
  }
}

function displayWidth(s: string): number {
  // Approximate — CJK chars take 2 cells. Avoids pulling in wcwidth.
  let w = 0;
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 0;
    w += code > 0x2e80 ? 2 : 1;
  }
  return w;
}

function padEndDisplay(s: string, target: number): string {
  const pad = target - displayWidth(s);
  return pad > 0 ? s + ' '.repeat(pad) : s;
}

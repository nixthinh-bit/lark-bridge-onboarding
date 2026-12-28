import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bringOnlineWithRetry, readAutostart, setAutostart } from '../../../src/runtime/autostart';

let dir: string;
let file: string;
const report = { online: vi.fn(), failed: vi.fn() };

beforeEach(async () => {
  vi.clearAllMocks();
  dir = await mkdtemp(join(tmpdir(), 'bridge-autostart-'));
  file = join(dir, 'ui-autostart.json');
});
afterEach(() => rm(dir, { recursive: true, force: true }));

describe('autostart list', () => {
  it('tells "never written" apart from "everything turned off"', async () => {
    expect(await readAutostart(file)).toBeUndefined();
    await setAutostart(file, 'claude', true);
    await setAutostart(file, 'claude', true);
    expect(await readAutostart(file)).toEqual(['claude']);
    await setAutostart(file, 'claude', false);
    expect(await readAutostart(file)).toEqual([]);
  });

  it('keeps trying while the network is not up yet, and reports only once', async () => {
    await setAutostart(file, 'claude', true);
    const startProfile = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(undefined);
    await bringOnlineWithRetry({ startProfile }, file, 'claude', report, [1]);
    expect(startProfile).toHaveBeenCalledTimes(3);
    expect(report.failed).toHaveBeenCalledTimes(1);
    expect(report.online).toHaveBeenCalledWith('claude');
  });

  it('gives up once the bot is turned off', async () => {
    await setAutostart(file, 'claude', true);
    const startProfile = vi.fn(async () => {
      await setAutostart(file, 'claude', false);
      throw new Error('offline');
    });
    await bringOnlineWithRetry({ startProfile }, file, 'claude', report, [1]);
    expect(startProfile).toHaveBeenCalledTimes(1);
  });
});

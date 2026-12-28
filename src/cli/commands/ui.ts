import { platform } from 'node:os';
import { resolveAppPaths } from '../../config/app-paths';
import { daemonStderrPath, SUPERVISOR_SERVICE_ID } from '../../daemon/paths';
import { t } from '../../i18n';
import { isAlive } from '../../runtime/registry';
import { spawnProcess } from '../../platform/spawn';
import { readUiSidecar } from '../../ui/sidecar';
import { runServiceStart } from './service';

export interface RunUiOptions {
  /** Print the URL instead of launching a browser, and start nothing. */
  print?: boolean;
}

/**
 * Open the control page in the browser. The page is served by one background
 * process per machine, which advertises its URL + token in a sidecar file.
 *
 * If that process is not there yet, start it: whoever types `ui` wants the page,
 * not a lesson on which service mode hosts it. Starting it moves the active bot
 * over from its own background service (see `runServiceStart`).
 */
export async function runUi(opts: RunUiOptions = {}): Promise<void> {
  const { hostUiFile } = resolveAppPaths({ rootDir: process.env.LARK_CHANNEL_HOME });

  let url = await runningConsoleUrl(hostUiFile);
  if (opts.print) {
    if (url) console.log(url);
    else {
      console.error(t().webUi.notRunning);
      process.exitCode = 1;
    }
    return;
  }

  if (!url) {
    await runServiceStart({ webUi: true });
    for (let i = 0; !url && i < 20; i++) {
      await new Promise((r) => setTimeout(r, 500));
      url = await runningConsoleUrl(hostUiFile);
    }
  }
  if (!url) {
    console.error(t().webUi.notReady(daemonStderrPath(SUPERVISOR_SERVICE_ID)));
    process.exitCode = 1;
    return;
  }

  console.log(t().webUi.opening(url));
  openBrowser(url);
}

async function runningConsoleUrl(hostUiFile: string): Promise<string | undefined> {
  const sidecar = await readUiSidecar(hostUiFile);
  return sidecar && isAlive(sidecar.pid) ? sidecar.url : undefined;
}

/** Best-effort: the address is already printed for when this does nothing. */
function openBrowser(url: string): void {
  const os = platform();
  const [cmd, args] =
    os === 'darwin'
      ? ['open', [url]]
      : os === 'win32'
        ? ['cmd', ['/c', 'start', '', url]]
        : ['xdg-open', [url]];
  try {
    const child = spawnProcess(cmd as string, args as string[], { stdio: 'ignore' });
    child.on('error', () => {});
    child.unref?.();
  } catch {
    /* address printed above */
  }
}

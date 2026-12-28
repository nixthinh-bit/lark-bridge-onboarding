import { resolveAppPaths } from '../config/app-paths';
import {
  loadRootConfig,
  saveRootConfig,
  withConfigFileLock,
  writeActiveProfile,
} from '../config/profile-store';
import { listAllProfiles } from '../runtime/profile-discovery';
import type { AgentKind } from '../config/profile-schema';
import type { TenantBrand } from '../config/schema';
import { HttpError } from './http';
import type { UiSupervisor } from './types';

export interface ProfileSummary {
  name: string;
  agentKind: AgentKind;
  active: boolean;
  /** Whether the supervisor currently hosts this profile's channel. */
  running: boolean;
  /** Name shown in Lark; known only while online. */
  botName?: string;
}

export interface BotSummary {
  id: string;
  profileName: string;
  agentKind: AgentKind;
  botName?: string;
  appId?: string;
  pid: number;
  version: string;
  startedAt?: string;
  uptimeMs: number;
  /** Opens the chat with this bot. A new bot never writes first, and people
   * could not find it in Lark by themselves. */
  chatUrl?: string;
}

function botChatUrl(appId: string, tenant: TenantBrand | undefined): string {
  const host = tenant === 'feishu' ? 'applink.feishu.cn' : 'applink.larksuite.com';
  return `https://${host}/client/bot/open?appId=${encodeURIComponent(appId)}`;
}

/** Online channels the supervisor currently hosts (all under one pid). */
export function listBots(supervisor: UiSupervisor, version: string, now: number): BotSummary[] {
  return supervisor.list().map((s) => ({
    id: s.profile,
    profileName: s.profile,
    agentKind: s.agentKind,
    botName: s.botName,
    appId: s.appId,
    pid: s.pid,
    ...(s.appId ? { chatUrl: botChatUrl(s.appId, s.tenant) } : {}),
    version,
    startedAt: s.startedAt,
    uptimeMs: s.startedAt ? Math.max(0, now - Date.parse(s.startedAt)) : 0,
  }));
}

/** All profiles with agent kind, active flag, and whether the supervisor hosts them. */
export async function listProfiles(
  supervisor: UiSupervisor,
  rootDir?: string,
): Promise<ProfileSummary[]> {
  const profiles = await listAllProfiles(rootDir).catch(() => []);
  const names = new Map(supervisor.list().map((s) => [s.profile, s.botName]));
  return profiles.map((p) => ({
    name: p.name,
    agentKind: p.agentKind,
    active: p.active,
    running: supervisor.isOnline(p.name),
    botName: names.get(p.name),
  }));
}

/** Switch the active profile (disk metadata only; does not stop/start channels). */
export async function activateProfile(
  name: string,
  rootDir?: string,
): Promise<{ ok: true; active: string }> {
  const appPaths = resolveAppPaths({ rootDir });
  await withConfigFileLock(appPaths.configFile, async () => {
    const root = await loadRootConfig(appPaths.configFile);
    if (!root?.profiles[name]) throw new HttpError(404, `profile not found: ${name}`);
    root.activeProfile = name;
    await saveRootConfig(root, appPaths.configFile);
  });
  await writeActiveProfile(appPaths.rootDir, name);
  return { ok: true, active: name };
}

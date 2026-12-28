import { AsyncLocalStorage } from 'node:async_hooks';
import { en, vi, zh, type Messages } from './messages';

export type { Messages } from './messages';

/** Languages the terminal output is available in. */
export type Lang = 'zh' | 'en' | 'vi';

const PACKS: Record<Lang, Messages> = { zh, en, vi };

/**
 * Chinese is the default so that importing this module changes nothing for
 * existing users (and for the test suite, which asserts on the original
 * strings). A language is only selected when a CLI entry point explicitly
 * calls {@link setLang} — detection never happens as an import side effect,
 * which would make output depend on the ambient locale of whoever runs the
 * tests.
 */
let current: Lang = 'zh';

/**
 * True once the language was chosen deliberately for this process (`--lang`,
 * or `LARK_CHANNEL_LANG`) rather than inferred from the ambient locale. A
 * deliberate choice outranks the stored profile preference; an inferred one
 * does not — see {@link applyProfileLang}.
 */
let pinned = false;

/** True once a CLI entry point chose a language, by flag or by locale. */
let selected = false;

/**
 * One process can host several bots, each with its own stored language, plus a
 * web page whose reader may want yet another. Work done on behalf of one of
 * them runs inside a scope that names its language; everything else (the plain
 * single-bot CLI) sees the process-wide {@link current}.
 */
interface LangScope {
  read: () => Lang | undefined;
  /** An explicit choice for this scope, which even `--lang` does not outrank. */
  explicit: boolean;
}
const scopes = new AsyncLocalStorage<LangScope>();

/** Run `fn`, and all async work it starts, in a language picked by the caller. */
export function withLang<T>(lang: Lang | undefined, fn: () => T): T {
  return lang ? scopes.run({ read: () => lang, explicit: true }, fn) : fn();
}

/**
 * Run a bot in its profile's language. Takes a reader, not a value, so that a
 * change saved from `/config` or the web page shows on the very next message.
 */
export function withProfileLang<T>(read: () => Lang | undefined, fn: () => T): T {
  return scopes.run({ read, explicit: false }, fn);
}

/** The active language. */
export function getLang(): Lang {
  const scope = scopes.getStore();
  if (!scope || (pinned && !scope.explicit)) return current;
  return scope.read() ?? current;
}

/**
 * The language first-run setup should store on the new profile, so that the
 * bot (started later by launchd / systemd with no locale) answers in Lark in
 * the language the person set it up in. Undefined for library callers, which
 * never chose one.
 */
export function langToRemember(): Lang | undefined {
  return selected || scopes.getStore() ? getLang() : undefined;
}

/**
 * Select the active language deliberately. Outranks the profile preference.
 *
 * Inside a scope the caller has just saved the choice to the profile, which is
 * where the scope reads it from. All that is left is to lift a `--lang` that
 * would hide it; other bots in this process keep their own language.
 */
export function setLang(lang: Lang): void {
  if (scopes.getStore()) {
    pinned = false;
    return;
  }
  current = lang;
  pinned = true;
  selected = true;
}

/**
 * Seed the language from the environment, at a CLI entry point. Only counts as
 * a deliberate choice when `LARK_CHANNEL_LANG` names it — a plain OS locale is
 * an inference, and loses to whatever the operator picked in `/config`.
 */
export function initLangFromEnv(env: NodeJS.ProcessEnv = process.env): void {
  current = detectLang(env);
  selected = true;
  pinned = parseLang(env.LARK_CHANNEL_LANG) !== undefined;
}

/**
 * Apply the language stored on the profile (set from `/config` inside Lark).
 *
 * This is the only path that reaches the daemon. It is started by launchd /
 * systemd with a near-empty environment — no `LANG` — so locale detection
 * always lands on the default there, and every card would render in Chinese
 * no matter what the operator's terminal says. The stored preference is what
 * makes the in-chat language stick across restarts.
 *
 * A deliberate `--lang` / `LARK_CHANNEL_LANG` still wins, so a one-off run can
 * always override the stored value.
 */
export function applyProfileLang(lang: Lang | undefined): void {
  if (lang && !pinned) current = lang;
}

/** True when `value` names a language this build can render. */
export function isLang(value: unknown): value is Lang {
  return value === 'zh' || value === 'en' || value === 'vi';
}

/** The message pack for the active language. */
export function t(): Messages {
  return PACKS[getLang()];
}

/** Parse a language tag (`vi`, `vi_VN.UTF-8`, `en-GB`, …), if supported. */
function parseLang(value: string | undefined): Lang | undefined {
  if (!value) return undefined;
  const tag = value.trim().toLowerCase();
  if (tag.startsWith('vi')) return 'vi';
  if (tag.startsWith('en')) return 'en';
  if (tag.startsWith('zh')) return 'zh';
  return undefined;
}

/**
 * Resolve the language to use, in precedence order:
 *
 *   1. `LARK_CHANNEL_LANG` — explicit override, also the escape hatch when the
 *      OS locale is wrong or unset (common under launchd / systemd / Docker).
 *   2. The POSIX locale environment (`LC_ALL` > `LC_MESSAGES` > `LANG`).
 *   3. English.
 *
 * Step 3 is where this fork parts with upstream, which falls back to Chinese.
 * A missing locale is common (bare shells, SSH, CI, anything launchd starts),
 * and the fork's audience is international — landing them in Chinese reads as
 * "wrong product" and is the point where first-run setup gets abandoned. The
 * module default stays `zh` (see {@link current}), so nothing changes for code
 * that never calls a CLI entry point.
 *
 * Unrecognised values fall through rather than throw: a stray locale should
 * never stop the bridge from starting.
 */
export function detectLang(env: NodeJS.ProcessEnv = process.env): Lang {
  return (
    parseLang(env.LARK_CHANNEL_LANG) ??
    parseLang(env.LC_ALL) ??
    parseLang(env.LC_MESSAGES) ??
    parseLang(env.LANG) ??
    'en'
  );
}

# Message Claude from Lark

**English** | [Tiếng Việt](./README.vi.md) | [中文](./README.zh.md)

> Send a message in Lark, even from your phone, and Claude does the work on your computer and replies. No coding required.

![status](https://img.shields.io/badge/status-active-brightgreen)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows%20(WSL)-blue)
![license](https://img.shields.io/badge/license-MIT-yellow)

**Contents:** [Why use it](#why) · [What you can do](#what) · [What you need](#need) · [How to install](#install) · [If something goes wrong](#help) · [Technical details](#tech)

---

<a id="why"></a>
## 1. Why use it?

Normally you have to sit at your computer to use Claude Code. With the bridge, you message a bot in Lark from anywhere, and the Claude on your computer picks it up.

```mermaid
flowchart LR
    A["You<br/>message in Lark"] --> B["Lark Bridge<br/>on your computer"]
    B --> C["Claude Code<br/>does the work"]
    C -. "replies in Lark" .-> A
```

**Is this the same as lark-cli?** No, they work in opposite directions. [lark-cli](https://github.com/nixthinh-bit/lark-cli-onboarding) lets Claude work *on* Lark while you sit at the computer. The bridge lets you talk to Claude *from* Lark. You don't need to set up lark-cli first: the installer below adds what the bot needs.

> ⚠️ **The bot only answers while your computer is on and awake.** It is not a cloud service. Messages sent while the computer is off are not handled later, so send them again.

---

<a id="what"></a>
## 2. What can you do with it?

| Area | You can say |
|------|-------------|
| 📁 Files on your computer | *"Read the files in Downloads/report and summarize them."* |
| 🖼️ Images and files you send | Send a photo or file, then *"Put this into a table."* |
| 📄 Lark docs, Base, calendar | *"What's on my calendar today?"* The first time, the bot sends a link to approve access |
| 💬 Comments in Lark docs | Mention the bot in a comment, and it replies there |
| 💻 Code | *"Fix the bug in this project and explain what you changed."* |

Handy commands to send to the bot: `/help` (everything), `/new` (start fresh), `/stop` (stop the current task), `/config` (language, model, access).

---

<a id="need"></a>
## 3. What do you need?

- [ ] **A paid Claude account** (Pro or higher)
- [ ] **A Lark account**, signed in on your phone to scan a QR code
- [ ] **A Mac, Linux, or Windows computer** (Windows needs Ubuntu added once, [see Step 1](#install))

You don't need to install anything beforehand, and you don't need an App ID.

---

<a id="install"></a>
## 4. How to install

One window, one command. You do two things yourself: sign in to Claude and scan a QR code.

```mermaid
flowchart LR
    S1["1. Open Terminal"] --> S2["2. Paste one command<br/>press Enter"]
    S2 --> S3["3. Sign in<br/>to Claude"]
    S3 --> S4["4. Scan the QR code<br/>with Lark"]
    S4 --> S5["5. Message<br/>the bot"]
```

### Step 1. Open Terminal

Terminal is a window for typing commands. Macs have it built in; Windows needs Ubuntu added once.

| | 🍎 Mac | 🪟 Windows |
|---|--------|------------|
| **Open it** | Press `Cmd ⌘` + `Space`, type `Terminal`, press `Enter` | Press the `Windows` key, type `Ubuntu`, press `Enter` |
| **Paste a command** | `Cmd ⌘` + `V` | `Ctrl` + `Shift` + `V`, or right-click |
| **Run it** | `Enter` | `Enter` |

<details>
<summary>🪟 No Ubuntu on Windows yet? Install it once</summary>

1. Press the `Windows` key and type `PowerShell`. Right-click **Windows PowerShell** and choose **Run as administrator**.
2. Paste this and press `Enter`:
   ```powershell
   wsl --install
   ```
3. Restart your computer.
4. Press the `Windows` key, type `Ubuntu`, press `Enter`. Choose a username and password when asked.

You need Windows 11, or Windows 10 version 2004 or later. Paste the command in Step 2 into the **Ubuntu** window, not PowerShell.

</details>

### Step 2. Paste this command

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/nixthinh-bit/lark-bridge-onboarding/main/install.sh)"
```

Press `Enter` and keep the window open. It installs Node.js, Claude Code, lark-cli and the bridge if they are missing, and skips what you already have. It doesn't ask for your computer's password.

### Step 3. Sign in to Claude

Your browser opens by itself. Sign in, approve, and return to the same window. If the page shows a code, copy it, paste it into the window and press `Enter`.

Already signed in? This step is skipped.

### Step 4. Scan the QR code

A QR code appears in the same window. Open **Lark on your phone**, scan it and approve. No phone nearby? Open the link printed under the code.

Lark creates the bot for you. If you are asked to choose between Lark and Feishu, pick the one you use; Feishu is the version for China.

### Step 5. Message the bot

At the end, the window shows the **bot's name** and a link. Open the link to go straight to the chat (on a Mac it opens by itself) and say *"hello"*. On your phone, type the bot's name into Lark search. The bot doesn't message you first.

On a Mac you can now close the window; the bot runs in the background and comes back when you sign in to the computer. On Windows, keep one Ubuntu window open (minimized is fine).

<a id="settings-page"></a>
### Change settings from a web page

Open a new Terminal window (Ubuntu on Windows), paste this and press `Enter`:

```bash
lark-channel-bridge ui
```

Your browser opens a settings page. If it doesn't, copy the address printed in the window into your browser. There you can turn bots on and off, create another bot with a QR code, choose who may message it, and change its access level, all without typing commands.

The page only opens on the computer that runs the bot. Its address includes an access code, so don't share it.

### 🔒 Before you share the bot

- **Only you can use it** at first. To add one person: `/invite user @name`.
- **Don't send `/invite group`** unless you mean it. Everyone in that group could then have Claude read, change and delete files on your computer.
- The bot can do anything you can on this computer. To limit it, see [Permission modes](#permission-modes).
- Each message uses your Claude plan, just like typing in Claude Code. Choose a lighter model in `/config` for small tasks.

<a id="app-id"></a>
### When do you need an App ID?

**Usually never.** Only if your company blocks creating apps by QR code. Then:

1. Ask your Lark admin for an app with a bot, and its **App ID** (starts with `cli_`) and **App Secret**. The app must be published, and its **Event Subscription** must use **long connection**, or the bot receives nothing.
2. Open a new Terminal window, paste this with your own App ID, and press `Enter`:
   ```bash
   lark-channel-bridge start --app-id cli_xxx
   ```
3. Paste the App Secret when asked and press `Enter`. Nothing shows as you paste; that's normal. The App Secret is a password, so don't share it.

---

<a id="help"></a>
## 5. If something goes wrong

**First, try this:** paste the command from [Step 2](#install) again. It skips finished steps, repairs the rest and restarts the bot.

| You see | Do this |
|---------|---------|
| You can't find the bot in Lark | Paste the install command again; it ends with the bot's name and a chat link. If it says this computer already has a bot, but from another Lark account, type `m` to create a new one |
| The bot doesn't answer | Check that the computer is on, awake and online. Then paste the install command again |
| The bot stops when the Mac sleeps | System Settings → Battery → Options → turn on *Prevent automatic sleeping on power adapter when the display is off*. Closing the lid still puts it to sleep |
| The bot stops after closing Ubuntu on Windows | Keep one Ubuntu window open |
| The QR code expired | Paste the install command again for a new one |
| Lark won't scan the code | You may be using Feishu. Put `LARK_BRIDGE_TENANT=feishu ` in front of the install command |
| Lark says you can't create an app | Ask your admin, or see [App ID](#app-id) |
| Claude sign-in fails | Check that your Claude account is on a paid plan |
| `command not found` for `lark-channel-bridge` | Open a new Terminal window |
| Some lines appear in Chinese | The bot still works. Look for `✓` (good) or `✗` (problem) |

**Turn the bot on and off:** use the [settings page](#settings-page), or type a command in a new Terminal window:

```bash
lark-channel-bridge stop        # turn off
lark-channel-bridge start       # turn on
lark-channel-bridge status      # is it running?
lark-channel-bridge unregister  # turn off for good, including at startup
```

---

<a id="tech"></a>
## 6. Technical details

You don't need this part to use the bot.

This is a fork of **[zarazhangrui/lark-coding-agent-bridge](https://github.com/zarazhangrui/lark-coding-agent-bridge)**. The bridge itself is their work; this fork adds the installer, translations and this guide. If you are comfortable in a terminal, you can use upstream directly.

### What the installer does

| Step | Details |
|------|---------|
| Node.js | If missing or older than 20.12, downloads the official v24 build from nodejs.org, checks its SHA-256, and unpacks it to `~/.local/share/lark-bridge/node` |
| Claude Code, lark-cli | Installed if missing |
| Bridge | `npm i -g lark-bridge-onboarding`. Replaces upstream's `lark-channel-bridge` package if present. Uses `~/.local` when npm's own folder is not writable |
| PATH | Adds the folders above to `~/.zshrc`, `~/.bash_profile` or `~/.bashrc` |
| Sign-in and start | `claude auth login`, then `lark-channel-bridge start`, which shows the QR code and installs a background service |

| Environment variable | Effect |
|----------------------|--------|
| `LARK_CHANNEL_LANG=vi` or `en` | Language (default: your system's) |
| `LARK_BRIDGE_TENANT=feishu` | Create the app on Feishu (China) |
| `LARK_BRIDGE_INSTALL_ONLY=1` | Install without signing in or connecting |
| `LARK_BRIDGE_NPM_PREFIX=<dir>` | Install npm packages under this folder |

### What it does

- Forwards Feishu / Lark messages to local Claude Code or Codex CLI. Send a DM directly, or `@bot` in a group.
- **Streaming card**: text replies and tool calls update on one Lark card in real time.
- **COT process messages**: optionally send a process message with agent progress text and tool calls, then send the final answer separately.
- **Session continuity**: each chat, topic, or document comment thread keeps its own session.
- **Queueing and batching**: messages sent in quick succession are handled together; messages sent during a run are queued for the next turn, while commands like `/new`, `/cd`, `/ws use`, and `/stop` can interrupt the current task.
- **Multiple workspaces**: use `/cd` to switch the current project, and `/ws` to save and reuse common project directories.
- **Images and files**: send them to the bot directly, and the bridge downloads them locally for the agent.
- **Interactive cards**: `/help`, `/ws list`, and `/status` return cards with clickable buttons.

### First run without the installer

Needs Node.js **>= 20.12.0** and at least one signed-in agent: [Claude Code](https://code.claude.com/docs/en/quickstart) (`claude`) or [Codex CLI](https://developers.openai.com/codex/cli) (`codex`).

```bash
npm i -g lark-bridge-onboarding
lark-channel-bridge start   # QR code on first run, then runs in the background
```

`npm i -g lark-channel-bridge` installs **upstream**, not this fork: its interface is Chinese only and its QR code points at Feishu China. Both packages own the same command, so remove one before installing the other. Settings in `~/.lark-channel` are kept.

You do not need to choose a project directory up front. The bridge creates a profile-managed default working directory; after startup, send `/cd <path>` in Feishu / Lark to switch to a real project.

If you already have a PersonalAgent app, pass `--app-id` during initialization to skip app creation. The command then prompts for the App Secret — the prompt echoes nothing, so paste it and press Enter.

```bash
lark-channel-bridge run --app-id cli_xxx
# or initialize and start the background service directly
lark-channel-bridge start --app-id cli_xxx
```

Both the QR wizard and `--app-id` assume **Lark international**. For a Feishu (China) tenant, add `--tenant feishu`.

### Background service

Use `start` for normal operation: it runs the bot as an OS-managed service. Use `run` to keep it in the foreground for debugging.

```bash
lark-channel-bridge start
lark-channel-bridge status
lark-channel-bridge stop
```

Install globally before using service commands. The daemon's launchd plist / systemd unit / Windows task records the bridge CLI path; if that path comes from an npm temp cache through `npx`, the daemon can break when the cache is cleaned. `run` is fine through `npx` as a one-shot foreground process.

Service commands install a per-profile service:

```bash
lark-channel-bridge start [--profile <name>]
lark-channel-bridge stop [--profile <name>]
lark-channel-bridge restart [--profile <name>]
lark-channel-bridge status [--profile <name>]
lark-channel-bridge unregister [--profile <name>]
```

Platform mapping:
- **macOS**: launchd user agent `ai.lark-channel-bridge.bot.<profile>`
- **Linux**: systemd user unit `lark-channel-bridge.bot.<profile>.service`
- **Windows**: Task Scheduler task `LarkChannelBridge.Bot.<profile>`, launched through a `.cmd` wrapper

Daemon logs are under `~/.lark-channel/profiles/<profile>/logs/daemon/`.

#### Web console service

`lark-channel-bridge ui` opens the local web console and starts it first if needed. The console is hosted by one machine-wide service that runs every bot in a single process:

```bash
lark-channel-bridge ui [--print]          # open the page; --print only prints its address
lark-channel-bridge start --web-ui        # same service, without opening a browser
lark-channel-bridge stop --web-ui
lark-channel-bridge unregister --web-ui
```

- Starting it moves the active bot over from its per-profile service, so the two never compete for the same Lark app. Plain `start`, `stop` and `status` then act on the shared service.
- To go back, run `unregister --web-ui`, then `start --profile <name>`.
- Bots turned on in the page are listed in `~/.lark-channel/ui-autostart.json` and come back after a reboot.
- The page listens on `127.0.0.1` only, on a random port, and needs the token in its address.

#### Multiple profiles: Claude and Codex

By default, the bridge starts with the currently selected profile. Use `profile use <name>` to change it. Each profile keeps its own app credentials, sessions, working directories, and logs. Create multiple profiles only when you need to connect multiple PersonalAgent apps, or run Claude and Codex as separate bots:

```bash
lark-channel-bridge start --profile claude --agent claude
lark-channel-bridge start --profile codex --agent codex
```

For example, to restart only the Codex bot:

```bash
lark-channel-bridge restart --profile codex
lark-channel-bridge status --profile codex
```

### Commands

#### Host CLI

```text
lark-channel-bridge run [--profile <name>] [--agent claude|codex] [--workspace <path>] [-c <config>]
lark-channel-bridge migrate [--profile <name>] [--agent claude|codex]
lark-channel-bridge ui [--print]
lark-channel-bridge ps
lark-channel-bridge kill <id|#>
lark-channel-bridge --help
```

`profile use <name>` changes the profile used by later default starts. Use these profile management commands when running separate Claude / Codex bots, connecting multiple PersonalAgent apps, or doing scripted deployment:

```bash
lark-channel-bridge profile create claude --agent claude
lark-channel-bridge profile create codex --agent codex
lark-channel-bridge profile list
lark-channel-bridge profile use <name>
lark-channel-bridge profile remove <name>
lark-channel-bridge profile remove <name> --purge --yes
lark-channel-bridge profile export <name> [--output ./profile.json] [--force]
lark-channel-bridge profile export <name> --include-secrets --yes
```

`profile remove` archives local state by default, including the active profile. If other profiles remain, the bridge switches to the next one; if it was the last profile, the root config is cleared so the same name can be created again. `--purge --yes` permanently deletes local state. `profile export` redacts app secrets by default; `--include-secrets --yes` includes sensitive config.

If a profile was created with the wrong agent kind, stop or unregister any matching background service first, then run `profile remove <name>` and recreate it with the intended `--agent`.

#### Slash commands inside Feishu / Lark

| Command | Effect |
|---|---|
| `/new`, `/reset` | Clear the current session |
| `/cd <path>` | Switch working directory and reset the session |
| `/ws list` | List named workspaces |
| `/ws save <name>` | Save the current working directory as a named workspace |
| `/ws use <name>` | Switch to a named workspace |
| `/ws remove <name>` | Delete a named workspace |
| `/resume` | Resume compatible history for the same agent, working directory, and permission mode |
| `/status` | Show profile, agent, working directory, session, lark-cli identity, and run state |
| `/config` | Adjust presentation preferences, access settings, and lark-cli identity policy |
| `/invite user @name` | Allow a user to use the bot in DMs |
| `/invite admin @name` | Add an access-control admin |
| `/invite group` | Allow the current group to use the bot |
| `/invite all group` | Allow all groups the bot has joined |
| `/remove user @name`, `/remove admin @name`, `/remove group` | Remove access entries |
| `/stop` | Stop the current run, including the card stop button |
| `/timeout [N\|off\|default]` | Set or clear the current session idle watchdog |
| `/ps` | List local bridge processes |
| `/exit <id\|#>` | Stop a bridge process |
| `/reconnect` | Force a WebSocket reconnect |
| `/doctor [description]` | Run low-sensitive diagnostics |
| `/help` | Help card |

DMs do not require an @ mention. Groups and topic groups require `@bot` by default; `@all` is ignored. Cloud-doc comments in supported document types run when the bot is mentioned.

### Reply Display and COT

`/config` controls three presentation settings:

- **Message reply mode**: `message card` streams the final reply; `plain text` sends once after the run finishes.
- **Tool-call display**: controls whether tool blocks appear in the final card / markdown reply.
- **COT process message**: `off` sends only the final reply; `brief` first sends a COT message with agent progress text and tool summaries; `detailed` also includes tool args and truncated output.

When COT is enabled, the bridge splits the process view and final answer into two messages. The COT message is for tracing what the agent did; the final answer is still generated from the agent's raw text, without heuristic bridge-side filtering. If an agent emits final-answer text as ordinary stream text, that text can also appear in the COT process message.

### lark-cli identity policy

Each profile uses a profile-local lark-cli directory at `~/.lark-channel/profiles/<profile>/lark-cli`. The agent process receives `LARKSUITE_CLI_CONFIG_DIR` for that directory, so personal authorization in one profile is not shared with another profile.

The default policy is `bot-only`: lark-cli uses the app/bot identity and does not access personal resources. When a user authorizes personal resources such as calendar, mail, or drive, the current profile can switch to `user-default`, which keeps app identity available and also allows the authorized user identity. Owner/admin users can inspect or change this policy in `/config`; `/status` shows the current summary as `lark-cli: app` or `lark-cli: user-ready`.

### Working directories

Each profile may define a default working directory through `workspaces.default`. New profiles may be created with `--workspace <path>`; if omitted, the bridge creates a profile-managed default working directory.

This is a profile-field snippet. Do not replace the whole `config.json` with it; edit the matching profile's `workspaces` field.

```json
{
  "workspaces": {
    "default": "/Users/me/.lark-channel-workspaces/claude/default"
  }
}
```

The bridge checks that a selected directory exists, is a directory, and is not an overly broad location such as `/`, the home root, a system directory, or a temp root. The working directory is only the current directory for an agent run. It is not a filesystem sandbox; actual file access still depends on the local agent process and its permission mode.

### Permission modes

The recommended user-facing profile config is `permissions.defaultAccess` and `permissions.maxAccess`. New profiles default to `full` for both values so the bridge can keep local tools, authorization flows, file writes, and other agent features fully usable. To tighten a profile, set one or both values to `workspace` or `read-only`; stricter modes can limit local tool execution, login/authorization flows, file writes, and similar capabilities.

This is a profile-field snippet. Do not replace the whole `config.json` with it; edit the matching profile's `permissions` field.

```json
{
  "permissions": {
    "defaultAccess": "full",
    "maxAccess": "full"
  }
}
```

Mode mapping:

| Bridge access | Claude permission mode | Codex mode |
|---|---|---|
| `full` | `bypassPermissions` | `danger-full-access` |
| `workspace` | `acceptEdits` | `workspace-write` |
| `read-only` | `plan` | `read-only` |

The legacy `sandbox` field is still readable for old configs. After the bridge saves the profile, it migrates that setting to canonical `permissions`.

### Data directories

| Path | Content |
|---|---|
| `~/.lark-channel/config.json` | Root config with profiles and active profile |
| `~/.lark-channel/active-profile` | Last selected profile |
| `~/.lark-channel/profiles/<profile>/sessions.json` | Session state |
| `~/.lark-channel/profiles/<profile>/sessions.json.catalog.json` | Agent-aware session catalog |
| `~/.lark-channel/profiles/<profile>/workspaces.json` | Current and named workspace bindings |
| `~/.lark-channel/profiles/<profile>/secrets.enc` | Profile-local encrypted secrets |
| `~/.lark-channel/profiles/<profile>/lark-cli/` | Profile-local lark-cli directory |
| `~/.lark-channel/profiles/<profile>/media/` | Attachment cache |
| `~/.lark-channel/profiles/<profile>/logs/` | Structured run logs |
| `~/.lark-channel/registry/processes.json` | Local process registry |
| `~/.lark-channel/registry/locks/` | Profile and app locks |

Set `LARK_CHANNEL_HOME=/path/to/state` to move all local bridge state. `LARK_CHANNEL_LOG_DAYS` overrides log retention.

### Access control

**Chat access is private by default: out of the box, only *you* can use the bot in DMs and groups.** "You" = whoever created / owns the Feishu app (the person who scanned the QR to set it up). The bot figures out who the app owner is automatically from Feishu, so **solo chat use needs zero configuration** — you can DM it and `@`-mention it in any group, and everyone else's chat messages are silently ignored (no "permission denied" reply, which would only confirm the bot exists). Cloud-doc comments are document-scoped; see below.

To let other people or groups in, add them to one of three lists:

| List | Controls | Add | Remove |
|------|----------|-----|--------|
| **Allowed users** | who can DM the bot | `/invite user @them` | `/remove user @them` |
| **Allowed chats** | which groups the bot answers in (for **everyone** in them) | `/invite group` (current group) / `/invite all group` (every group the bot is in) | `/remove group` (current group) |
| **Admins** | who can change settings, and use the bot in any group | `/invite admin @them` | `/remove admin @them` |

> `/invite` and `/remove` can only be run by **you (the creator) and admins**. The `@` in the command points at the *target person* (not the bot) — the bot resolves the mention to their identity, so you never deal with raw IDs.

#### Two identities that bypass everything

- **You (the creator)**: subject to no list at all — DMs, any group, every command. You **can never lock yourself out**: even if the lists get messed up, DM the bot and send `/config` to get back in. Transfer the app's ownership in the Feishu console and the bot follows the new owner automatically.
- **Admins**: can DM, run management commands like `/config`, and **bypass the allowed-chats list** — the bot answers them in any group, listed or not. Good for teammates who co-maintain the bot.

#### Common setups

- **Just me** → nothing to do; this is the default.
- **Let a teammate DM the bot** → `/invite user @them`
- **Open a work group to everyone in it** → send `/invite group` inside that group
- **First-time setup, onboard every group the bot is already in** → `/invite all group` pulls them all into the list at once; trim with `/remove group` afterwards
- **Add a co-admin** → `/invite admin @them`

#### Worth knowing

- Changes take effect on the **next message** — no restart needed.
- **In groups you must `@` the bot first** (DMs don't need it). That's a separate toggle (`/config` → "require @ in groups"), independent of the lists above.
- Strangers get pure silence — no reply at all. The one exception: if someone `@`-mentions the bot in a group that hasn't been opened up, the bot posts a friendly one-liner telling them an admin can run `/invite group` to enable it.
- Cloud-doc comments are document-scoped: anyone who can comment in a supported document and mention the bot can trigger a reply.

#### Advanced: editing the config file directly

If you'd rather not do it inside Feishu, `/invite` and `/config` write the matching profile's `access` field in `~/.lark-channel/config.json`. Empty lists mean nobody from that list, not open access. This is a profile-field snippet; do not replace the whole `config.json` with it:

```json
{
  "schemaVersion": 2,
  "profiles": {
    "claude": {
      "agentKind": "claude",
      "access": {
        "allowedUsers": ["ou_xxxxxxxxxxxxx"],
        "allowedChats": ["oc_xxxxxxxxxxxxx"],
        "admins": ["ou_xxxxxxxxxxxxx"],
        "requireMentionInGroup": true
      }
    }
  }
}
```

`allowedUsers` / `admins` take user `open_id`s; `allowedChats` takes group `chat_id`s. The easiest way to find an ID by hand: have the person message the bot (or `@` it in the group), then check the active profile's log:

```bash
grep '"event":"enter"' ~/.lark-channel/profiles/<profile>/logs/bridge-$(date +%Y%m%d).jsonl | tail -5
```

Each line carries `chatId` (group / DM id) and `senderId` (user `open_id`). After a manual edit, **restart the bridge** or send `/reconnect` from an allowed admin context to apply it. For day-to-day tweaks `/invite` / `/config` are easier; direct edits are mainly for deployment scripts that pre-seed access.

### Cloud-doc comments

Cloud-doc comments do not need a separate workspace binding or document allowlist. In supported document comments, mention the bot and the bridge replies in the same thread. Comment runs reuse the document session key and fall back to the user home directory when no document cwd was previously recorded.

### FAQ

**The bot stays silent or the local CLI never replies.** Usually the local `claude` or `codex` CLI is not logged in, or the current session points to a working directory that no longer exists. Send `/status` to inspect; `/new` often fixes it by starting a fresh session.

**The agent subprocess looks frozen (card stuck on the last frame).** The bridge supports an idle watchdog: if the agent emits nothing for N minutes, the process is killed and the card is annotated with the auto-termination reason. Disabled by default. Enable with `/config` globally, or `/timeout 10` for the current session; `/timeout off` disables it for the session; `/timeout default` clears the session override.

**The agent says it cannot see an image I sent.** Upgrade to the latest version. Releases before 0.1.0 had a filename-dedup bug.

### Testing and CI

Local checks:

```bash
pnpm test
pnpm typecheck
pnpm build
```

`pnpm test` includes unit, integration, and process-level adapter tests. CI runs on macOS, Ubuntu, and Windows with `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm typecheck`, and `pnpm build`.

### Optional telemetry

By default the bridge reports **nothing**: no metrics, no logs leave your machine, and it pulls in zero telemetry dependencies. The hook below is inert unless you opt in.

To wire up your own monitoring, point an environment variable at a module that default-exports (or exports `createAdapter`) an `AdapterFactory`:

```bash
LARK_CHANNEL_TELEMETRY_MODULE=your-telemetry-package lark-channel-bridge start
```

That module receives every `log.*` event plus error/metric hooks and forwards them wherever you like. The interface is exported from the package root:

```ts
import type { AdapterFactory, TelemetryAdapter, TelemetryEvent } from 'lark-channel-bridge';

const createAdapter: AdapterFactory = (meta) => ({
  emit(event) {/* ship event */},
  recordError(err, ctx) {/* ship exception */},
  recordMetric(name, value, tags) {/* ship metric */},
  flush(timeoutMs) {/* drain buffered events */},
});
export default createAdapter;
```

A missing module, a bad factory, or a throwing adapter all degrade to noop — telemetry can never stop the bridge from starting or break logging.

### Credits

This project would not exist without **[zarazhangrui/lark-coding-agent-bridge](https://github.com/zarazhangrui/lark-coding-agent-bridge)**, published under the MIT License by the Lark Channel Bridge contributors.

Everything that makes this work — the Lark WebSocket channel, the streaming card renderer, the Claude Code and Codex adapters, the QR registration wizard, sessions, and access control — is upstream's work. This fork contributes only the onboarding layer around it:

| Layer | Author |
|---|---|
| Bridge engine — channel, adapters, cards, sessions, access control, QR wizard | **Upstream**: [zarazhangrui/lark-coding-agent-bridge](https://github.com/zarazhangrui/lark-coding-agent-bridge) |
| One-command installer, bilingual EN/VI docs, wizard i18n, plain-language model presets | This fork |

The full upstream commit history is preserved in this repository, so `git log` and `git blame` continue to attribute every line of the engine to the people who wrote it.

Fixes that are not specific to onboarding are sent upstream as pull requests rather than kept here, so the original project benefits too.

**Report bugs in the bridge itself to [upstream's issue tracker](https://github.com/zarazhangrui/lark-coding-agent-bridge/issues)** — not here. Open an issue in this repo only for the installer, the translations, or the docs.

## License

[MIT](./LICENSE) — same as upstream. The original copyright notice is retained in full; this fork's additions are offered under the same terms.

---

<sub>The QR code below joins **the upstream project's** feedback group (in Chinese), maintained by the original authors — not by this fork.</sub>

<img src="./assets/feedback-group-qr.png" alt="Upstream project feedback group QR code" width="360">

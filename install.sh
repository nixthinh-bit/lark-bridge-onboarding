#!/usr/bin/env bash
#
# lark-bridge-onboarding installer
#
#   bash -c "$(curl -fsSL https://raw.githubusercontent.com/nixthinh-bit/lark-bridge-onboarding/main/install.sh)"
#
# One command, one window: from a bare machine to a bot that answers in Lark.
# It installs whatever is missing (Node.js, Claude Code, lark-cli, the bridge),
# signs you in to Claude, shows the QR code that creates the Lark app, and
# leaves the bot running in the background.
#
# A person is needed for exactly two things: signing in to Claude in the browser
# and scanning the QR code. Nothing here asks for the computer's password:
# everything goes under your home folder unless npm's own folder is writable.
#
# Safe to run again. Steps that are already done are skipped, so "run the same
# command again" is the answer to most failures.
#
# Environment:
#   LARK_CHANNEL_LANG=vi|en        language (default: your OS locale)
#   LARK_BRIDGE_TENANT=feishu      create the app on Feishu (China), not Lark
#   LARK_BRIDGE_INSTALL_ONLY=1     stop after installing: no sign-in, no QR code
#   LARK_BRIDGE_NPM_PREFIX=<dir>   install npm packages under <dir>

set -euo pipefail

REPO="nixthinh-bit/lark-bridge-onboarding"
NPM_PKG="lark-bridge-onboarding"
UPSTREAM_PKG="lark-channel-bridge"
BIN="lark-channel-bridge"
CLAUDE_PKG="@anthropic-ai/claude-code"
LARK_CLI_PKG="@larksuite/cli"
NODE_MIN_MAJOR=20
NODE_MIN_MINOR=12
NODE_DIST="https://nodejs.org/dist/latest-v24.x"
LOCAL_BIN="$HOME/.local/bin"
NODE_HOME="$HOME/.local/share/lark-bridge/node"
STATE_DIR="${LARK_CHANNEL_HOME:-$HOME/.lark-channel}"
CONFIG_FILE="$STATE_DIR/config.json"

# ---------------------------------------------------------------- presentation

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  B=$'\033[1m'; DIM=$'\033[2m'; R=$'\033[0m'
  RED=$'\033[31m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'
else
  B=''; DIM=''; R=''; RED=''; GREEN=''; YELLOW=''
fi

# LARK_CHANNEL_LANG wins, then the POSIX locale, then English (same order as
# src/i18n).
detect_lang() {
  local tag
  tag="$(printf '%s' "${LARK_CHANNEL_LANG:-${LC_ALL:-${LC_MESSAGES:-${LANG:-}}}}" | tr '[:upper:]' '[:lower:]')"
  case "$tag" in
    vi*) printf 'vi' ;;
    *)   printf 'en' ;;
  esac
}
LANG_SEL="$(detect_lang)"

# m <vietnamese> <english>: print whichever language is active
m() { if [ "$LANG_SEL" = "vi" ]; then printf '%s' "$1"; else printf '%s' "$2"; fi; }

step()  { printf '\n%s==>%s %s%s%s\n' "$B" "$R" "$B" "$1" "$R"; }
ok()    { printf '  %s✓%s %s\n' "$GREEN" "$R" "$1"; }
warn()  { printf '  %s⚠%s  %s\n' "$YELLOW" "$R" "$1"; }
info()  { printf '    %s%s%s\n' "$DIM" "$1" "$R"; }
die() {
  printf '\n  %s✗%s %s\n' "$RED" "$R" "$1" >&2
  printf '    %s\n\n' "$(m \
    'Sửa xong thì dán lại đúng lệnh cài lúc đầu. Bước nào xong rồi sẽ được bỏ qua.' \
    'Then paste the same install command again. Finished steps are skipped.')" >&2
  exit 1
}

# --------------------------------------------------------------------- helpers

is_wsl() { grep -qi microsoft /proc/version 2>/dev/null; }

# Inside WSL, Windows' own npm/claude leak in through /mnt/c. They look
# installed but do not work from Linux, so they count as missing.
have() {
  local found
  found="$(command -v "$1" 2>/dev/null)" || return 1
  if is_wsl; then
    case "$found" in /mnt/*) return 1 ;; esac
  fi
  return 0
}

# How to reach the person. `curl … | bash` leaves stdin on the script itself,
# so sign-in and the QR step must read the terminal instead. Try to open
# /dev/tty rather than test it: it can exist and still have no terminal behind
# it. The braces put 2>/dev/null in place before the open is attempted.
TTY_MODE=none
if [ -t 1 ]; then
  if [ -t 0 ]; then TTY_MODE=stdin
  elif { : </dev/tty; } 2>/dev/null; then TTY_MODE=dev
  fi
fi
with_tty() {
  if [ "$TTY_MODE" = dev ]; then "$@" </dev/tty; else "$@"; fi
}

node_version_ok() {
  local v major minor rest
  v="$(node -v 2>/dev/null | sed 's/^v//')" || return 1
  [ -n "$v" ] || return 1
  major="${v%%.*}"; rest="${v#*.}"; minor="${rest%%.*}"
  case "$major$minor" in *[!0-9]*) return 1 ;; esac
  [ "$major" -gt "$NODE_MIN_MAJOR" ] && return 0
  [ "$major" -eq "$NODE_MIN_MAJOR" ] && [ "$minor" -ge "$NODE_MIN_MINOR" ] && return 0
  return 1
}

sha256_of() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1"; else shasum -a 256 "$1"; fi | awk '{print $1}'
}

# Node's official build, unpacked under the home folder. No Homebrew, no sudo,
# no password. Distro packages are not an option anyway: Ubuntu 22.04 and 24.04
# both ship a Node older than the bridge needs.
install_node() {
  local os arch tmp line sum file
  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux)  os=linux ;;
    *) die "$(m 'Bộ cài chỉ chạy trên Mac, Linux, hoặc Ubuntu trên Windows.' 'This installer runs on Mac, Linux, or Ubuntu on Windows.')" ;;
  esac
  case "$(uname -m)" in
    x86_64|amd64)  arch=x64 ;;
    arm64|aarch64) arch=arm64 ;;
    *) die "$(m 'Loại chip này chưa được hỗ trợ:' 'Unsupported processor:') $(uname -m)" ;;
  esac
  tmp="$(mktemp -d)"
  line="$(curl -fsSL "$NODE_DIST/SHASUMS256.txt" | grep -E " node-v[0-9.]+-$os-$arch\.tar\.gz$")" \
    || die "$(m 'Không tải được Node.js từ nodejs.org. Kiểm tra mạng.' 'Could not reach nodejs.org to get Node.js. Check your connection.')"
  sum="${line%% *}"; file="${line##* }"
  curl -fsSL "$NODE_DIST/$file" -o "$tmp/$file" \
    || die "$(m 'Tải Node.js bị gián đoạn. Kiểm tra mạng.' 'The Node.js download was interrupted. Check your connection.')"
  [ "$(sha256_of "$tmp/$file")" = "$sum" ] \
    || die "$(m 'File Node.js tải về bị hỏng.' 'The downloaded Node.js file is damaged.')"
  mkdir -p "$tmp/node" "$(dirname "$NODE_HOME")"
  tar -xzf "$tmp/$file" -C "$tmp/node" --strip-components=1
  rm -rf "$NODE_HOME"
  mv "$tmp/node" "$NODE_HOME"
  rm -rf "$tmp"
}

# Make our folders visible to terminals opened later. This window already has
# them through `export PATH`.
persist_path() {
  local rc dirs
  dirs="$1"
  case "$(basename "${SHELL:-bash}")" in
    zsh)  rc="$HOME/.zshrc" ;;
    bash) if [ "$(uname -s)" = Darwin ]; then rc="$HOME/.bash_profile"; else rc="$HOME/.bashrc"; fi ;;
    *)    rc="$HOME/.profile" ;;
  esac
  grep -qsF "export PATH=\"$dirs:\$PATH\"" "$rc" && return 0
  printf '\n# lark-bridge-onboarding\nexport PATH="%s:$PATH"\n' "$dirs" >> "$rc" \
    || warn "$(m "Không ghi được vào $rc." "Could not write to $rc.")"
}

NPM_PREFIX="${LARK_BRIDGE_NPM_PREFIX:-}"
# npm 12 skips a package's own setup step unless it is named here, which leaves
# claude and lark-cli without their program file. Older npm ignores the flag.
npm_g() {
  set -- "$@" -g --loglevel=error --no-update-notifier \
    "--allow-scripts=$CLAUDE_PKG,$LARK_CLI_PKG,protobufjs"
  [ -z "$NPM_PREFIX" ] || set -- "$@" --prefix "$NPM_PREFIX"
  npm "$@" </dev/null
}

# Node from nodejs.org's .pkg or from a distro keeps global packages in a
# root-owned folder, where `npm i -g` dies with EACCES. Use ~/.local instead.
choose_npm_prefix() {
  local root
  [ -z "$NPM_PREFIX" ] || return 0
  root="$(npm root -g 2>/dev/null)" || root=''
  while [ -n "$root" ] && [ ! -e "$root" ]; do root="$(dirname "$root")"; done
  if [ -z "$root" ] || [ ! -w "$root" ]; then NPM_PREFIX="$HOME/.local"; fi
}

claude_logged_in() { claude auth status >/dev/null 2>&1 </dev/null; }

# The current bot as "profile<TAB>app id<TAB>tenant<TAB>name". The name is only
# known while the bot is online, so an empty name means "not connected".
current_bot() {
  node -e '
    const fs = require("fs"), dir = process.argv[1];
    const read = (f) => { try { return fs.readFileSync(dir + "/" + f, "utf8"); } catch { return ""; } };
    const cfg = JSON.parse(read("config.json") || "{}");
    const profile = read("active-profile").trim() || cfg.activeProfile || "claude";
    const app = (((cfg.profiles || {})[profile] || {}).accounts || cfg.accounts || {}).app || {};
    const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
    const live = (JSON.parse(read("registry/processes.json") || "{}").entries || [])
      .find((e) => e.appId === app.id && e.botName && alive(e.pid));
    console.log([profile, app.id || "", app.tenant || "lark", live ? live.botName : ""].join("\t"));
  ' "$STATE_DIR" 2>/dev/null </dev/null || true
}

# ------------------------------------------------------------------------ main

# Everything runs from a function so that a half-finished download of this
# script does nothing at all.
main() {
  local paths_added start_args profile app_id tenant bot_name reply chat_url try

  export PATH="$LOCAL_BIN:$PATH"
  paths_added="$LOCAL_BIN"
  if [ -x "$NODE_HOME/bin/node" ]; then
    export PATH="$NODE_HOME/bin:$PATH"
    paths_added="$NODE_HOME/bin:$paths_added"
  fi

  printf '\n%slark-bridge-onboarding%s: %s\n' "$B" "$R" "$(m 'nhắn tin cho Claude ngay trong Lark' 'message Claude from inside Lark')"
  printf '%s%s%s\n' "$DIM" "$(m \
    'Cứ để cửa sổ này mở. Bạn chỉ cần làm 2 việc: đăng nhập Claude và quét mã QR.' \
    'Keep this window open. You only do 2 things: sign in to Claude and scan a QR code.')" "$R"

  # 1. Install ---------------------------------------------------------------

  step "$(m '1/4  Cài những thứ cần thiết (vài phút)' '1/4  Installing what is needed (a few minutes)')"

  if ! have node || ! have npm || ! node_version_ok; then
    info "$(m 'Đang tải Node.js…' 'Downloading Node.js…')"
    install_node
    export PATH="$NODE_HOME/bin:$PATH"
    paths_added="$NODE_HOME/bin:$LOCAL_BIN"
    hash -r
    node_version_ok || die "$(m 'Node.js đã tải nhưng không chạy được trên máy này.' 'Node.js was downloaded but does not run on this machine.')"
  fi
  ok "Node.js $(node -v)"

  choose_npm_prefix
  if [ -n "$NPM_PREFIX" ] && [ "$NPM_PREFIX" != "$HOME/.local" ]; then
    export PATH="$NPM_PREFIX/bin:$PATH"
    paths_added="$NPM_PREFIX/bin:$paths_added"
  fi

  if ! have claude; then
    info "$(m 'Đang cài Claude Code…' 'Installing Claude Code…')"
    # The native installer first; npm when its download host is blocked.
    { curl -fsSL https://claude.ai/install.sh | bash >/dev/null 2>&1; } 2>/dev/null || true
    hash -r
    have claude || npm_g i "$CLAUDE_PKG" >/dev/null || true
    hash -r
    have claude || die "$(m 'Không cài được Claude Code (xem lỗi ở trên).' 'Could not install Claude Code (see the error above).')"
  fi
  ok "Claude Code $(claude --version 2>/dev/null </dev/null | head -1 || true)"

  # The bridge can install lark-cli itself, but only into npm's default folder,
  # which may not be writable. Not fatal: without it the bot still chats.
  if ! have lark-cli; then
    info "$(m 'Đang cài lark-cli…' 'Installing lark-cli…')"
    npm_g i "$LARK_CLI_PKG" >/dev/null || true
    hash -r
  fi
  if have lark-cli; then ok "lark-cli $(lark-cli --version 2>/dev/null </dev/null | head -1 | sed 's/^lark-cli version //' || true)"
  else warn "$(m 'Chưa cài được lark-cli. Bot vẫn trò chuyện được nhưng chưa sửa được tài liệu, Base.' 'lark-cli did not install. The bot can chat but cannot edit docs or Bases yet.')"
  fi

  # Upstream owns the same `lark-channel-bridge` command and npm refuses to
  # overwrite it (EEXIST), so it goes first. Its config is in ~/.lark-channel,
  # not in the package, and is kept.
  if npm_g ls "$UPSTREAM_PKG" --depth=0 >/dev/null 2>&1; then
    info "$(m "Gỡ bản gốc ${UPSTREAM_PKG} (giữ nguyên cấu hình của bạn)…" "Removing upstream ${UPSTREAM_PKG} (your config is kept)…")"
    npm_g rm "$UPSTREAM_PKG" >/dev/null || die "$(m "Không gỡ được ${UPSTREAM_PKG} (xem lỗi ở trên)." "Could not remove ${UPSTREAM_PKG} (see the error above).")"
  fi
  info "$(m 'Đang cài bridge…' 'Installing the bridge…')"
  npm_g i "${NPM_PKG}@latest" >/dev/null || die "$(m 'Không cài được bridge (xem lỗi ở trên).' 'Could not install the bridge (see the error above).')"
  hash -r
  have "$BIN" || die "$(m "Cài xong nhưng không thấy lệnh ${BIN}." "Installed, but the ${BIN} command is missing.")"
  ok "Lark Bridge $($BIN --version 2>/dev/null </dev/null | head -1 || true)"
  persist_path "$paths_added"

  if [ "$TTY_MODE" = none ] || [ -n "${LARK_BRIDGE_INSTALL_ONLY:-}" ]; then
    printf '\n%s\n\n    claude auth login\n    %s --lang %s start\n\n' "$(m \
      'Đã cài xong. Còn đăng nhập và quét mã QR, cần một cửa sổ Terminal thật. Mở Terminal rồi chạy:' \
      'Installed. Sign-in and the QR code need a real terminal window. Open one and run:')" "$BIN" "$LANG_SEL"
    return 0
  fi

  # 2. Claude ----------------------------------------------------------------

  step "$(m '2/4  Đăng nhập Claude' '2/4  Sign in to Claude')"
  if ! claude_logged_in; then
    info "$(m 'Trình duyệt sẽ mở ra. Đăng nhập, bấm đồng ý, rồi quay lại cửa sổ này.' 'Your browser opens. Sign in, approve, then come back to this window.')"
    info "$(m 'Nếu trang web đưa một mã, copy rồi dán vào đây và nhấn Enter.' 'If the page gives you a code, copy it, paste it here and press Enter.')"
    with_tty claude auth login || true
    claude_logged_in || die "$(m 'Chưa đăng nhập được Claude. Cần tài khoản Claude trả phí (Pro trở lên).' 'Claude sign-in did not finish. You need a paid Claude account (Pro or higher).')"
  fi
  ok "$(m 'Đã đăng nhập Claude' 'Signed in to Claude')"

  # 3. Lark + 4. background --------------------------------------------------
  # `start` does both in this same window: with no config it shows the QR code
  # first, then installs the background service and waits for the connection.

  start_args="--lang $LANG_SEL start"
  if [ -f "$CONFIG_FILE" ]; then
    step "$(m '3/4  Kết nối Lark' '3/4  Connect Lark')"
    IFS=$'\t' read -r profile app_id tenant bot_name <<<"$(current_bot)" || true
    ok "$(m 'Máy này đã có bot từ trước:' 'This computer already has a bot:') ${bot_name:-$app_id}"
    info "$(m 'Nhấn Enter để dùng tiếp bot này.' 'Press Enter to keep using it.')"
    info "$(m 'Bot đó thuộc tài khoản Lark khác? Gõ m rồi nhấn Enter để tạo bot mới.' 'Does it belong to another Lark account? Type m and press Enter to create a new bot.')"
    printf '    > '
    reply=''
    with_tty read -r reply || true
    case "$reply" in
      [mM]*)
        # The old bot's settings are archived under ~/.lark-channel, not deleted.
        "$BIN" --lang "$LANG_SEL" unregister --profile "$profile" >/dev/null 2>&1 </dev/null || true
        # With the settings page on, one shared service runs every bot and holds
        # the old one's lock. Stop it here and bring it back with the new bot.
        if [ -f "$(dirname "$CONFIG_FILE")/ui-autostart.json" ]; then
          "$BIN" --lang "$LANG_SEL" unregister --web-ui >/dev/null 2>&1 </dev/null || true
          start_args="$start_args --web-ui"
        fi
        for try in 1 2 3 4 5; do
          "$BIN" --lang "$LANG_SEL" profile remove "$profile" >/dev/null 2>&1 </dev/null && break
          [ "$try" -lt 5 ] || die "$(m 'Bot cũ vẫn đang chạy ở một cửa sổ khác. Đóng cửa sổ đó lại.' 'The old bot is still running in another window. Close that window.')"
          sleep 1
        done
        start_args="$start_args --profile $profile --agent claude"
        ;;
      *) profile='' ;;
    esac
  fi
  if [ ! -f "$CONFIG_FILE" ] || [ -n "${profile:-}" ]; then
    # Naming the agent skips the "Claude or Codex?" question. Only on a first
    # run: an existing profile may be Codex, and naming Claude would be an error.
    [ -n "${profile:-}" ] || start_args="$start_args --agent claude"
    [ -z "${LARK_BRIDGE_TENANT:-}" ] || start_args="$start_args --tenant $LARK_BRIDGE_TENANT"
    [ -n "${profile:-}" ] || step "$(m '3/4  Kết nối Lark: quét mã QR' '3/4  Connect Lark: scan the QR code')"
    info "$(m 'Mở app Lark trên điện thoại, quét mã sắp hiện ra, rồi bấm đồng ý.' 'Open Lark on your phone, scan the code that appears, and approve.')"
    info "$(m 'Không có điện thoại? Mở đường link in ngay dưới mã.' 'No phone nearby? Open the link printed under the code.')"
    info "$(m 'Quét xong, bot chạy trên máy này bằng quyền của bạn. Mặc định chỉ bạn dùng được.' 'After that the bot runs on this computer with your access. By default only you can use it.')"
  fi

  # shellcheck disable=SC2086  # start_args is a list of plain words
  if ! with_tty "$BIN" $start_args; then
    [ -f "$CONFIG_FILE" ] || die "$(m 'Chưa kết nối được Lark (xem lỗi ở trên).' 'Lark is not connected yet (see the error above).')"
    # Connected, but this system has no background service (e.g. WSL without
    # systemd). The bot still works for as long as this window is open.
    step "$(m '4/4  Bật bot' '4/4  Start the bot')"
    warn "$(m 'Máy này không chạy nền được, nên bot sẽ chạy ngay trong cửa sổ này.' 'This computer cannot run it in the background, so the bot runs in this window.')"
    info "$(m 'Giữ cửa sổ mở. Mở Lark, gõ tên bot vào ô tìm kiếm và nhắn "xin chào".' 'Keep the window open. Search Lark for the bot name and say "hello".')"
    with_tty "$BIN" --lang "$LANG_SEL" run
    return
  fi

  step "$(m '4/4  Bật bot' '4/4  Start the bot')"
  IFS=$'\t' read -r profile app_id tenant bot_name <<<"$(current_bot)" || true
  if [ -z "${bot_name:-}" ]; then
    die "$(m 'Bot đã bật nhưng chưa nối được tới Lark. Kiểm tra mạng.' 'The bot started but has not reached Lark. Check your connection.')"
  fi
  ok "$(m 'Bot đang chạy nền' 'The bot is running in the background')"

  # A new bot does not announce itself in Lark, so take people straight to it.
  if [ "$tenant" = feishu ]; then chat_url="https://applink.feishu.cn"; else chat_url="https://applink.larksuite.com"; fi
  chat_url="$chat_url/client/bot/open?appId=$app_id"
  printf '\n%s%s %s%s\n' "$B" "$(m 'Xong! Tên bot của bạn:' 'Done! Your bot is called:')" "$bot_name" "$R"
  printf '   %s\n   %s\n' "$(m 'Mở khung chat với bot bằng đường link này, rồi nhắn "xin chào":' 'Open the chat with this link, then say "hello":')" "$chat_url"
  printf '   %s\n' "$(m 'Trên điện thoại: gõ tên bot vào ô tìm kiếm của Lark.' 'On your phone: type the bot name into Lark search.')"
  if [ "$(uname -s)" = Darwin ]; then open "$chat_url" >/dev/null 2>&1 || true; fi
  # Older published versions do not have the settings page yet.
  if "$BIN" --help 2>/dev/null | grep -q '^  ui '; then
    printf '\n   %s\n   %s\n' "$(m 'Muốn đổi cài đặt hoặc thêm bot bằng trang web? Mở cửa sổ Terminal mới và gõ:' 'Want to change settings or add a bot from a web page? In a new Terminal window, type:')" 'lark-channel-bridge ui'
  fi
  printf '\n%s⚠  %s%s\n' "$YELLOW" "$(m 'Bot chỉ trả lời khi máy tính này đang bật và không ngủ.' 'The bot only answers while this computer is on and awake.')" "$R"
  if is_wsl; then
    printf '   %s\n' "$(m 'Trên Windows, hãy để mở ít nhất một cửa sổ Ubuntu (thu nhỏ cũng được).' 'On Windows, keep at least one Ubuntu window open (minimized is fine).')"
  else
    printf '   %s\n' "$(m 'Cửa sổ này đóng được rồi.' 'You can close this window now.')"
  fi
  printf '\n%s%s  https://github.com/%s%s\n\n' "$DIM" "$(m 'Hướng dẫn:' 'Guide:')" "$REPO" "$R"
}

main "$@"

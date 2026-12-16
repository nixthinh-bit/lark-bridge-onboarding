#!/usr/bin/env bash
#
# lark-bridge-onboarding installer
#
#   curl -fsSL https://raw.githubusercontent.com/nixthinh-bit/lark-bridge-onboarding/main/install.sh | bash
#
# Gets you from nothing to "ready to scan the QR code". It installs the bridge
# and, with your permission, Claude Code. It never installs Node.js (that needs
# a package manager and root, and is not ours to decide) and never installs
# lark-cli (that has its own onboarding) — it points you at both instead.
#
# Honest about what it can't do: the Lark app itself is created by the wizard
# after this script finishes, by scanning a QR code. No script can do that part
# for you, and no script needs to.
#
# Environment:
#   LARK_CHANNEL_LANG=vi|en        force the language (default: your OS locale)
#   LARK_BRIDGE_NPM_PREFIX=<dir>   pass through to `npm i -g --prefix <dir>` so
#                                  the bridge installs somewhere other than the
#                                  npm global root. Used by this project's own
#                                  tests.

set -euo pipefail

REPO="nixthinh-bit/lark-bridge-onboarding"
NPM_PKG="lark-bridge-onboarding"
UPSTREAM_PKG="lark-channel-bridge"
BIN="lark-channel-bridge"
CLAUDE_PKG="@anthropic-ai/claude-code"
LARK_CLI_ONBOARDING="https://github.com/nixthinh-bit/lark-cli-onboarding"
NODE_MIN_MAJOR=20
NODE_MIN_MINOR=12

# ---------------------------------------------------------------- presentation

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  B=$'\033[1m'; DIM=$'\033[2m'; R=$'\033[0m'
  RED=$'\033[31m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'
else
  B=''; DIM=''; R=''; RED=''; GREEN=''; YELLOW=''
fi

step()  { printf '\n%s==>%s %s%s%s\n' "$B" "$R" "$B" "$1" "$R"; }
ok()    { printf '  %s✓%s %s\n' "$GREEN" "$R" "$1"; }
warn()  { printf '  %s⚠%s  %s\n' "$YELLOW" "$R" "$1"; }
info()  { printf '    %s%s%s\n' "$DIM" "$1" "$R"; }
die()   { printf '\n  %s✗%s %s\n\n' "$RED" "$R" "$1" >&2; exit 1; }

# ------------------------------------------------------------------------ i18n
# Mirrors src/i18n: LARK_CHANNEL_LANG wins, then the POSIX locale. Unlike the
# CLI (which defaults to Chinese, upstream's original behaviour), this script
# defaults to English — it is the fork's own entry point, not upstream's.

detect_lang() {
  local tag
  tag="$(printf '%s' "${LARK_CHANNEL_LANG:-${LC_ALL:-${LC_MESSAGES:-${LANG:-}}}}" | tr '[:upper:]' '[:lower:]')"
  case "$tag" in
    vi*) printf 'vi' ;;
    *)   printf 'en' ;;
  esac
}
LANG_SEL="$(detect_lang)"
vi() { [ "$LANG_SEL" = "vi" ]; }

# --------------------------------------------------------------------- helpers

have() { command -v "$1" >/dev/null 2>&1; }

# `curl … | bash` leaves stdin pointing at the script, so prompts must read the
# terminal directly. Open /dev/tty rather than testing it: it can exist and be
# readable while still failing to open ("Device not configured") when there is
# no controlling terminal, and the failed redirect would spill a shell error
# over the output. With no terminal (CI, a pipe) we simply can't ask — answer
# no, and let the caller print instructions instead.
ask_yes() {
  local prompt="$1" reply
  # The braces matter: `exec 3<>/dev/tty 2>/dev/null` applies the redirections
  # left to right, so the tty error is printed before 2>/dev/null takes effect.
  # Grouping puts the suppression in place first.
  { exec 3<>/dev/tty; } 2>/dev/null || return 1
  printf '  %s [Y/n]: ' "$prompt" >&3
  if ! read -r reply <&3; then
    exec 3>&- 3<&-
    return 1
  fi
  exec 3>&- 3<&-
  case "$reply" in
    [nN]*) return 1 ;;
    *)     return 0 ;;
  esac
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

# ---------------------------------------------------------------------- banner

if vi; then
  printf '\n%slark-bridge-onboarding%s — nhắn tin cho Claude Code ngay trong Lark\n' "$B" "$R"
  printf '%sBản fork của zarazhangrui/lark-coding-agent-bridge (MIT)%s\n' "$DIM" "$R"
else
  printf '\n%slark-bridge-onboarding%s — message Claude Code from inside Lark\n' "$B" "$R"
  printf '%sA fork of zarazhangrui/lark-coding-agent-bridge (MIT)%s\n' "$DIM" "$R"
fi

# ------------------------------------------------------------------ 1. Node.js

step "$(vi && echo '1/4  Kiểm tra Node.js' || echo '1/4  Checking Node.js')"

if ! have node || ! have npm; then
  if vi; then
    die "$(cat <<EOF
Máy chưa có Node.js. Hãy cài Node.js 20.12 trở lên rồi chạy lại lệnh này.

    macOS:  brew install node
    Khác:   https://nodejs.org/en/download
EOF
)"
  else
    die "$(cat <<EOF
Node.js is not installed. Install Node.js 20.12 or newer, then run this again.

    macOS:  brew install node
    Other:  https://nodejs.org/en/download
EOF
)"
  fi
fi

if ! node_version_ok; then
  CURRENT="$(node -v 2>/dev/null || echo '?')"
  if vi; then
    die "Node.js quá cũ: $CURRENT (cần >= v${NODE_MIN_MAJOR}.${NODE_MIN_MINOR}). Hãy nâng cấp rồi chạy lại."
  else
    die "Node.js is too old: $CURRENT (need >= v${NODE_MIN_MAJOR}.${NODE_MIN_MINOR}). Upgrade, then run this again."
  fi
fi
ok "Node.js $(node -v)"

# -------------------------------------------------------------- 2. Claude Code

step "$(vi && echo '2/4  Kiểm tra Claude Code (bắt buộc)' || echo '2/4  Checking Claude Code (required)')"

if have claude; then
  ok "Claude Code $(claude --version 2>/dev/null | head -1 || echo '')"
else
  if vi; then
    warn 'Chưa có lệnh `claude` — đây là bộ não của bot, thiếu nó bot KHÔNG chạy được.'
    info 'Lưu ý: cài app Claude cho máy tính là CHƯA đủ — app đó không kèm lệnh `claude`.'
    if ask_yes "Cài Claude Code ngay bây giờ? (npm i -g ${CLAUDE_PKG})"; then
      npm i -g "$CLAUDE_PKG"
      have claude || die 'Cài xong nhưng vẫn không thấy lệnh `claude` trong PATH. Hãy mở terminal mới rồi chạy lại.'
      ok "Claude Code $(claude --version 2>/dev/null | head -1 || echo '')"
    else
      die "$(cat <<EOF
Cần Claude Code trước. Chạy hai lệnh này rồi quay lại:

    npm i -g ${CLAUDE_PKG}
    claude auth login
EOF
)"
    fi
  else
    warn 'The `claude` command is missing — it is the brain of the bot; without it the bot cannot run.'
    info 'Note: installing the Claude desktop app is NOT enough — it does not ship the `claude` command.'
    if ask_yes "Install Claude Code now? (npm i -g ${CLAUDE_PKG})"; then
      npm i -g "$CLAUDE_PKG"
      have claude || die 'Installed, but `claude` is still not on PATH. Open a new terminal and run this again.'
      ok "Claude Code $(claude --version 2>/dev/null | head -1 || echo '')"
    else
      die "$(cat <<EOF
Claude Code is required. Run these two commands, then come back:

    npm i -g ${CLAUDE_PKG}
    claude auth login
EOF
)"
    fi
  fi
fi

# ----------------------------------------------------------------- 3. lark-cli

step "$(vi && echo '3/4  Kiểm tra lark-cli (nên có)' || echo '3/4  Checking lark-cli (recommended)')"

if have lark-cli; then
  ok "lark-cli $(lark-cli --version 2>/dev/null | head -1 || echo '')"
else
  if vi; then
    warn 'Chưa có lark-cli. Bot vẫn chạy, nhưng sẽ KHÔNG đụng được vào Lark'
    info '(không gửi được thẻ, không đọc/sửa được Doc hay Base).'
    info 'Bridge có tự cài lark-cli, nhưng nó BỎ QUA khi chạy dạng dịch vụ nền —'
    info 'nên cài sẵn từ trước là chắc ăn nhất:'
    info "  ${LARK_CLI_ONBOARDING}"
  else
    warn 'lark-cli is missing. The bot still runs, but it will NOT be able to touch Lark'
    info '(no cards, no reading or editing Docs and Bases).'
    info 'The bridge can auto-install it, but it SKIPS that step when started as a'
    info 'background service — installing it up front is the reliable path:'
    info "  ${LARK_CLI_ONBOARDING}"
  fi
fi

# ------------------------------------------------------------------- 4. bridge

step "$(vi && echo '4/4  Cài bridge' || echo '4/4  Installing the bridge')"

PREFIX_FLAG=()
[ -n "${LARK_BRIDGE_NPM_PREFIX:-}" ] && PREFIX_FLAG=(--prefix "$LARK_BRIDGE_NPM_PREFIX")
npm_g() { npm "$@" -g "${PREFIX_FLAG[@]+"${PREFIX_FLAG[@]}"}"; }

UPSTREAM_INSTALLED=0
npm_g ls "$UPSTREAM_PKG" --depth=0 >/dev/null 2>&1 && UPSTREAM_INSTALLED=1

if [ "$UPSTREAM_INSTALLED" -eq 1 ]; then
  EXISTING="$($BIN --version 2>/dev/null | head -1 || echo '?')"
  if vi; then
    warn "Đã có sẵn lệnh ${BIN} (phiên bản ${EXISTING}) — bản này sẽ ĐÈ lên."
    info 'Fork này dùng chung tên lệnh với bản gốc nên là bản thay thế drop-in.'
    info "Mọi lệnh cũ vẫn chạy y hệt. Quay về bản gốc: npm rm -g ${NPM_PKG} && npm i -g ${UPSTREAM_PKG}"
  else
    warn "${BIN} is already installed (version ${EXISTING}) — this will REPLACE it."
    info 'This fork shares the upstream command name, so it is a drop-in replacement.'
    info "Every existing command still works. To go back: npm rm -g ${NPM_PKG} && npm i -g ${UPSTREAM_PKG}"
  fi
fi

# Both packages own the same `lark-channel-bridge` bin, and npm refuses to let
# one global package overwrite another's bin (EEXIST). So the upstream package
# has to go first — only it, and only when npm says it is installed. Its config
# lives in ~/.lark-channel, not in the package, so nothing of the user's is lost.
if [ "$UPSTREAM_INSTALLED" -eq 1 ]; then
  info "$(vi && echo "Gỡ gói gốc ${UPSTREAM_PKG} (cấu hình của bạn được giữ nguyên)…" \
               || echo "Removing upstream ${UPSTREAM_PKG} (your config is kept)…")"
  npm_g rm "$UPSTREAM_PKG" >/dev/null \
    || die "$(vi && echo "Không gỡ được ${UPSTREAM_PKG} (lỗi npm ở trên). Gỡ tay: npm rm -g ${UPSTREAM_PKG}, rồi chạy lại." \
                 || echo "Could not remove ${UPSTREAM_PKG} (npm error above). Remove it by hand: npm rm -g ${UPSTREAM_PKG}, then run this again.")"
fi

# The fork is published to npm as `lark-bridge-onboarding` with the built `dist/`
# already in the tarball, so this is a plain download — no git, no local build,
# no compiler. That is the whole reason it now installs the same way upstream
# does. `bin` is still `lark-channel-bridge`, so the command name is unchanged.
# stdout is muted for a clean screen; stderr is not, so npm's own error (EACCES,
# network, EEXIST…) is what the user sees when it fails.

info "$(vi && echo 'Đang cài đặt…' || echo 'Installing…')"
npm_g i "${NPM_PKG}@latest" >/dev/null \
  || die "$(vi \
    && echo "Cài thất bại — xem lỗi npm ở trên. Sửa xong thì chạy lại, hoặc chạy thẳng: npm i -g ${NPM_PKG}" \
    || echo "Install failed — see the npm error above. Fix it and run this again, or run: npm i -g ${NPM_PKG}")"

have "$BIN" || die "$(vi && echo "Cài xong nhưng không thấy lệnh ${BIN} trong PATH. Hãy mở terminal mới." || echo "Installed, but ${BIN} is not on PATH. Open a new terminal.")"
ok "$BIN $($BIN --version 2>/dev/null | head -1 || echo '')"

# --------------------------------------------------------------- what's next

if vi; then
  cat <<EOF

${B}Xong. Bước tiếp theo — quét mã QR:${R}

    ${B}${BIN} --lang vi run${R}

Terminal sẽ ${B}hỏi bạn dùng Lark (quốc tế) hay Feishu (Trung Quốc)${R} — chọn
bằng phím mũi tên, rồi mã QR hiện ra đúng bên bạn chọn. Quét bằng app trên
điện thoại là xong: ứng dụng được tạo tự động, bạn ${B}không${R} phải vào trang
lập trình viên, ${B}không${R} phải copy App ID hay App Secret.

Công ty chặn tạo ứng dụng bằng cách quét mã? Chọn mục thứ ba trong danh sách —
terminal sẽ hỏi App ID và App Secret của ứng dụng bạn tự tạo, và tự nhận ra nó
thuộc Lark hay Feishu.

${YELLOW}⚠  Bot chỉ trả lời khi máy tính này đang bật và không ngủ.${R}
   Bridge không phải dịch vụ đám mây — Claude chạy ngay trên máy bạn.

${DIM}Hướng dẫn đầy đủ:  https://github.com/${REPO}${R}

EOF
else
  cat <<EOF

${B}Done. Next step — scan the QR code:${R}

    ${B}${BIN} run${R}

The terminal ${B}asks whether you use Lark (international) or Feishu (China)${R},
then shows a QR code for the one you picked. Scan it with the app on your
phone and you are done: the app is created automatically, with no developer
console and no App ID or Secret to copy.

Organization blocks creating apps by scanning? Pick the third option — the
terminal asks for the App ID and Secret of an app you created yourself, and
works out which of the two it belongs to.

${YELLOW}⚠  The bot only answers while this computer is awake.${R}
   The bridge is not a cloud service — Claude runs on this machine.

${DIM}Full guide:  https://github.com/${REPO}${R}

EOF
fi

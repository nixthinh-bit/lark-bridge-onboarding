import { useSyncExternalStore } from "react";

export type Lang = "vi" | "en" | "zh";

export const LANGS: [Lang, string][] = [
  ["vi", "Tiếng Việt"],
  ["en", "English"],
  ["zh", "中文"],
];

/** Every string on the page. A missing translation is a type error. */
interface Messages {
  loadFailed: (e: string) => string;
  loading: string;
  language: string;
  setupTitle: string;
  footer: (v: string, n: number) => string;
  back: string;
  online: string;
  offline: string;
  start: string;
  starting: string;
  stop: string;
  stopping: string;
  started: (n: string) => string;
  stopped: (n: string) => string;
  stopTitle: (n: string) => string;
  stopBody: string;
  cancel: string;
  statusTitle: string;
  statusOff: string;
  connecting: string;
  runningFor: (d: string) => string;
  openChat: string;
  listTitle: string;
  listHint: string;
  newBot: string;
  listEmpty: string;
  created: (n: string) => string;
  qrFailed: string;
  appCreated: (n: string) => string;
  agent: string;
  name: string;
  nameTaken: string;
  create: string;
  creating: string;
  whichLark: string;
  lark: string;
  feishu: string;
  qrLoading: string;
  qrError: string;
  qrRetry: string;
  scanLark: string;
  scanFeishu: string;
  qrValid: (n: number) => string;
  openInBrowser: string;
  regenerate: string;
  noAgent: string;
  ownerNote: string;
  savedLive: string;
  savedLater: string;
  appliesLive: string;
  appliesLater: string;
  reload: string;
  save: string;
  saving: string;
  modeTitle: string;
  mode: string;
  modeHint: string;
  personal: string;
  team: string;
  botLang: string;
  replyTitle: string;
  model: string;
  reply: string;
  replyCard: string;
  replyText: string;
  tools: string;
  toolsHint: string;
  cot: string;
  off: string;
  brief: string;
  detailed: string;
  concurrency: string;
  idle: string;
  mention: string;
  mentionHint: string;
  identityTitle: string;
  identityBot: string;
  identityUser: string;
  identityHint: string;
  identityTeam: string;
  accessTitle: string;
  accessNote: string;
  accessTeam: string;
  users: string;
  admins: string;
  idHint: (cmd: string) => string;
  inviteUser: string;
  inviteAdmin: string;
  groups: string;
  none: string;
  remove: string;
  add: string;
  added: string;
  addOk: string;
  groupDefault: (need: boolean) => string;
  groupNeed: string;
  groupAll: string;
  pickGroup: string;
  orGroupId: string;
  pickHint: string;
  tabBot: string;
  tabMine: string;
  botGroupsHint: string;
  botGroupsEmpty: string;
  authOk: string;
  needAddScope: string;
  addBotFailed: string;
  addBotPending: string;
  addBotOk: string;
  authAddScope: string;
  authListScope: string;
  authOpen: string;
  authCode: string;
  authHow: string;
  authDone: string;
  authChecking: string;
  authIntro: string;
  authGo: string;
  wait: string;
  authAs: (n: string) => string;
  searchHint: string;
  search: string;
  searchEmpty: string;
  mineEmpty: string;
  addBot: string;
  more: string;
  mineHint: string;
}

const zh: Messages = {
  loadFailed: (e) => `加载失败：${e}`,
  loading: "加载中…",
  language: "语言",
  setupTitle: "初始化 AI 助手",
  footer: (v, n) => `v${v} · ${n} 个 bot 在线 · 此页面只能在本机打开`,
  back: "返回",
  online: "在线",
  offline: "未运行",
  start: "启动",
  starting: "启动中…",
  stop: "停止",
  stopping: "停止中…",
  started: (n) => `已启动 ${n}`,
  stopped: (n) => `已停止 ${n}`,
  stopTitle: (n) => `停止 ${n}？`,
  stopBody: "停止后该 bot 不再回复消息，电脑重启后也不会自动启动，直到你在这里重新启动它。设置会保留。",
  cancel: "取消",
  statusTitle: "运行状态",
  statusOff: "未运行。点「启动」让它上线。",
  connecting: "（连接中）",
  runningFor: (d) => `运行 ${d}`,
  openChat: "在 Lark 中打开对话",
  listTitle: "我的 bot",
  listHint: "选择一个 bot 查看运行状态与设置",
  newBot: "新建 bot",
  listEmpty: "暂无 bot，点「新建 bot」开始。",
  created: (n) => `「${n}」已创建`,
  qrFailed: "扫码创建失败",
  appCreated: (n) => `应用已创建${n ? `：${n}` : ""}，确认后完成`,
  agent: "AI Agent",
  name: "名称",
  nameTaken: "已存在同名 bot，请换个名字（不会覆盖现有的）。",
  create: "确定创建",
  creating: "创建中…",
  whichLark: "你用的是",
  lark: "Lark（国际版）",
  feishu: "飞书（中国）",
  qrLoading: "生成二维码中…",
  qrError: "二维码生成失败",
  qrRetry: "请重试",
  scanLark: "用 Lark App 扫码创建新 bot",
  scanFeishu: "用飞书 App 扫码创建新 bot",
  qrValid: (n) => `有效期约 ${n} 分钟`,
  openInBrowser: "在浏览器打开",
  regenerate: "重新生成",
  noAgent: "未检测到已安装的 agent，请确保 claude 或 codex 已安装。",
  ownerNote: "扫码人会成为 bot 的所有者，始终可以使用它。",
  savedLive: "已保存，立即生效",
  savedLater: "已保存，下次启动该 bot 生效",
  appliesLive: "即时生效",
  appliesLater: "下次启动生效",
  reload: "放弃修改",
  save: "保存",
  saving: "保存中…",
  modeTitle: "使用方式",
  mode: "个人版 / 团队版",
  modeHint: "团队版：任何人 @ 即可使用（不做白名单）；bot 只用应用身份。管理命令仍限所有者/管理员。",
  personal: "个人版（默认）",
  team: "团队版",
  botLang: "bot 使用的语言",
  replyTitle: "回复与运行",
  model: "模型",
  reply: "消息回复方式",
  replyCard: "消息卡片（默认）",
  replyText: "纯文本",
  tools: "工具调用显示",
  toolsHint: "显示 bot 执行的命令与文件读写过程",
  cot: "COT 过程消息",
  off: "关闭",
  brief: "简略",
  detailed: "详细",
  concurrency: "并发上限（1-50）",
  idle: "探活分钟（0=关闭）",
  mention: "群里需要 @ bot（全局默认）",
  mentionHint: "关闭后群里任何消息都会触发（需 im:message.group_msg 权限）。可在下方「允许响应的群」为单个群单独设置，优先级高于此项。",
  identityTitle: "lark-cli 身份策略",
  identityBot: "只允许应用身份",
  identityUser: "允许用户身份",
  identityHint: "只允许应用身份：不访问个人资源。允许用户身份：可访问已授权用户的日历/邮箱/云盘等。",
  identityTeam: "⚠️ 团队版已开启：本项被覆盖为「只允许应用身份」。切回个人版后恢复。",
  accessTitle: "访问控制",
  accessNote: "修改后立即保存。你（所有者）始终可以使用。",
  accessTeam: "团队版下访问控制不生效（任何人可用）；以下配置保留，切回个人版后恢复。",
  users: "允许私聊的用户（open_id）",
  admins: "管理员（open_id）",
  idHint: (cmd) => `不知道 open_id？在 Lark 里给 bot 发送 ${cmd} 更方便。`,
  inviteUser: "/invite user @名字",
  inviteAdmin: "/invite admin @名字",
  groups: "允许响应的群",
  none: "（暂无）",
  remove: "移除",
  add: "添加",
  added: "已添加",
  addOk: "添加成功",
  groupDefault: (need) => `@：跟随全局（${need ? "需@" : "无需@"}）`,
  groupNeed: "需要 @",
  groupAll: "无需 @",
  pickGroup: "选择群",
  orGroupId: "或手动输入 oc_...",
  pickHint: "从 bot 已加入的群里选，或用你的 Lark 身份从「我的群」里选（可把 bot 拉进去）。",
  tabBot: "bot 所在的群",
  tabMine: "我的群",
  botGroupsHint: "只列出 bot 已加入的群（需要该 bot 在线）。",
  botGroupsEmpty: "没有找到群。确认该 bot 在线，且已被拉进群聊。",
  authOk: "授权成功",
  needAddScope: "拉bot进群需要额外授权（添加群成员）",
  addBotFailed: "把 bot 拉进群失败",
  addBotPending: "已申请，等待群主/管理员通过",
  addBotOk: "已把 bot 拉进群，并加入允许列表",
  authAddScope: "把 bot 拉进群需要授权「添加群成员」权限。",
  authListScope: "列出「我的群」需要授权「查看群」权限。",
  authOpen: "在浏览器打开授权",
  authCode: "验证码：",
  authHow: "在浏览器里同意授权后，点下面按钮完成。",
  authDone: "我已完成授权",
  authChecking: "确认中…",
  authIntro: "列出「我的群」需要用你的 Lark 身份授权一次（只需「查看群」权限）。",
  authGo: "去授权（查看群）",
  wait: "请稍候…",
  authAs: (n) => `已授权：${n}`,
  searchHint: "按群名搜索…",
  search: "搜索",
  searchEmpty: "没搜到匹配的群。",
  mineEmpty: "没找到你所在的群。",
  addBot: "拉bot进群",
  more: "加载更多",
  mineHint: "bot 不在的群，先「拉bot进群」它才能在群里响应；「添加」只是把群加入允许列表。",
};

const en: Messages = {
  loadFailed: (e) => `Could not load: ${e}`,
  loading: "Loading…",
  language: "Language",
  setupTitle: "Set up your bot",
  footer: (v, n) => `v${v} · ${n} bot(s) online · This page only opens on this computer`,
  back: "Back",
  online: "Online",
  offline: "Off",
  start: "Turn on",
  starting: "Turning on…",
  stop: "Turn off",
  stopping: "Turning off…",
  started: (n) => `${n} is on`,
  stopped: (n) => `${n} is off`,
  stopTitle: (n) => `Turn off ${n}?`,
  stopBody: "The bot stops answering, also after you restart the computer, until you turn it on again here. Its settings are kept.",
  cancel: "Cancel",
  statusTitle: "Status",
  statusOff: "This bot is off. Turn it on to use it in Lark.",
  connecting: "(connecting)",
  runningFor: (d) => `on for ${d}`,
  openChat: "Open chat in Lark",
  listTitle: "Your bots",
  listHint: "Choose a bot to see its status and settings",
  newBot: "New bot",
  listEmpty: "No bots yet. Choose New bot to begin.",
  created: (n) => `${n} is ready`,
  qrFailed: "Could not create the bot from the QR code",
  appCreated: (n) => `Bot created${n ? `: ${n}` : ""}. One last step.`,
  agent: "Which AI does the work?",
  name: "Name on this page",
  nameTaken: "That name is taken. Choose another one.",
  create: "Finish",
  creating: "Finishing…",
  whichLark: "Which one do you use?",
  lark: "Lark (international)",
  feishu: "Feishu (China)",
  qrLoading: "Creating the QR code…",
  qrError: "No QR code",
  qrRetry: "Check your connection, then create a new code",
  scanLark: "Open Lark on your phone, scan the code and approve",
  scanFeishu: "Open Feishu on your phone, scan the code and approve",
  qrValid: (n) => `Valid for about ${n} minutes`,
  openInBrowser: "Open in browser instead",
  regenerate: "New code",
  noAgent: "Neither Claude Code nor Codex was found on this computer. Install one first.",
  ownerNote: "Whoever scans the code owns the bot and can always use it.",
  savedLive: "Saved. It applies from the next message.",
  savedLater: "Saved. It applies when you turn the bot on.",
  appliesLive: "Applies right away",
  appliesLater: "Applies when turned on",
  reload: "Discard changes",
  save: "Save",
  saving: "Saving…",
  modeTitle: "Who the bot is for",
  mode: "Personal or team",
  modeHint: "Team: anyone who mentions the bot can use it, and it never uses your personal Lark access. Only you and admins can change settings.",
  personal: "Personal (default)",
  team: "Team",
  botLang: "Language the bot uses in Lark",
  replyTitle: "Replies",
  model: "Model",
  reply: "Reply style",
  replyCard: "Message card (default)",
  replyText: "Plain text",
  tools: "Show what the bot does",
  toolsHint: "Shows the commands it runs and the files it reads",
  cot: "Progress messages",
  off: "Off",
  brief: "Brief",
  detailed: "Detailed",
  concurrency: "Tasks at the same time (1–50)",
  idle: "Stop if stuck, in minutes (0 = off)",
  mention: "In groups, answer only when mentioned",
  mentionHint: "When off, the bot reacts to every group message (needs the im:message.group_msg permission). You can set this per group below.",
  identityTitle: "Access to your Lark data",
  identityBot: "Bot access only",
  identityUser: "Also my own access",
  identityHint: "Bot access only: it cannot reach your personal data. Also my own access: it can use your calendar, mail and Drive once you approve.",
  identityTeam: "⚠️ In Team mode this is always Bot access only. Your choice returns when you switch back to Personal.",
  accessTitle: "Who can use the bot",
  accessNote: "Changes here are saved right away. You, the owner, can always use the bot.",
  accessTeam: "These lists have no effect in Team mode, where anyone can use the bot. They apply again in Personal mode.",
  users: "People who can message the bot directly",
  admins: "Admins",
  idHint: (cmd) => `Easier: send ${cmd} to the bot in Lark. Here you need the person's open_id.`,
  inviteUser: "/invite user @name",
  inviteAdmin: "/invite admin @name",
  groups: "Groups the bot answers in",
  none: "None yet",
  remove: "Remove",
  add: "Add",
  added: "Added",
  addOk: "Added",
  groupDefault: (need) => `Default (${need ? "mention" : "all messages"})`,
  groupNeed: "Only when mentioned",
  groupAll: "All messages",
  pickGroup: "Choose a group",
  orGroupId: "or paste a group ID (oc_...)",
  pickHint: "Choose from groups the bot is in, or from your own groups and add the bot to one.",
  tabBot: "Groups with the bot",
  tabMine: "My groups",
  botGroupsHint: "Shows groups the bot is already in. The bot has to be on.",
  botGroupsEmpty: "No groups found. Check that the bot is on and has been added to a group.",
  authOk: "Approved",
  needAddScope: "Adding the bot to a group needs one more permission",
  addBotFailed: "Could not add the bot to the group",
  addBotPending: "Request sent, waiting for a group admin",
  addBotOk: "The bot is in the group and can answer there",
  authAddScope: "To add the bot to a group, approve the \"add group members\" permission.",
  authListScope: "To list your groups, approve the \"view groups\" permission.",
  authOpen: "Open the approval page",
  authCode: "Code: ",
  authHow: "Approve there, then come back and press the button below.",
  authDone: "I approved it",
  authChecking: "Checking…",
  authIntro: "To list your groups, approve access once with your Lark account. It can only view groups.",
  authGo: "Approve access",
  wait: "One moment…",
  authAs: (n) => `Approved as ${n}`,
  searchHint: "Search by group name…",
  search: "Search",
  searchEmpty: "No matching groups.",
  mineEmpty: "You are not in any groups.",
  addBot: "Add bot to group",
  more: "Load more",
  mineHint: "If the bot is not in a group yet, add it there first. Add only allows it to answer.",
};

const vi: Messages = {
  loadFailed: (e) => `Không tải được: ${e}`,
  loading: "Đang tải…",
  language: "Ngôn ngữ",
  setupTitle: "Cài đặt bot",
  footer: (v, n) => `v${v} · ${n} bot đang hoạt động · Trang này chỉ mở được trên máy tính này`,
  back: "Quay lại",
  online: "Đang hoạt động",
  offline: "Đang tắt",
  start: "Bật",
  starting: "Đang bật…",
  stop: "Tắt",
  stopping: "Đang tắt…",
  started: (n) => `Đã bật ${n}`,
  stopped: (n) => `Đã tắt ${n}`,
  stopTitle: (n) => `Tắt ${n}?`,
  stopBody: "Bot sẽ không trả lời nữa, kể cả sau khi khởi động lại máy, cho tới khi bạn bật lại ở đây. Cài đặt vẫn được giữ nguyên.",
  cancel: "Huỷ",
  statusTitle: "Trạng thái",
  statusOff: "Bot đang tắt. Bấm Bật để dùng trong Lark.",
  connecting: "(đang kết nối)",
  runningFor: (d) => `đã chạy ${d}`,
  openChat: "Mở khung chat trong Lark",
  listTitle: "Bot của bạn",
  listHint: "Chọn một bot để xem trạng thái và cài đặt",
  newBot: "Tạo bot mới",
  listEmpty: "Chưa có bot nào. Bấm Tạo bot mới để bắt đầu.",
  created: (n) => `Đã tạo ${n}`,
  qrFailed: "Không tạo được bot bằng mã QR",
  appCreated: (n) => `Đã tạo bot${n ? `: ${n}` : ""}. Còn một bước cuối.`,
  agent: "AI nào sẽ làm việc?",
  name: "Tên hiển thị ở trang này",
  nameTaken: "Đã có bot tên này. Hãy chọn tên khác.",
  create: "Hoàn tất",
  creating: "Đang hoàn tất…",
  whichLark: "Bạn đang dùng bản nào?",
  lark: "Lark (quốc tế)",
  feishu: "Feishu (Trung Quốc)",
  qrLoading: "Đang tạo mã QR…",
  qrError: "Chưa có mã QR",
  qrRetry: "Kiểm tra mạng rồi tạo mã mới",
  scanLark: "Mở Lark trên điện thoại, quét mã rồi bấm đồng ý",
  scanFeishu: "Mở Feishu trên điện thoại, quét mã rồi bấm đồng ý",
  qrValid: (n) => `Có hiệu lực khoảng ${n} phút`,
  openInBrowser: "Mở bằng trình duyệt",
  regenerate: "Tạo mã mới",
  noAgent: "Máy này chưa có Claude Code hoặc Codex. Hãy cài một trong hai trước.",
  ownerNote: "Người quét mã là chủ của bot và luôn dùng được bot.",
  savedLive: "Đã lưu. Có hiệu lực từ tin nhắn tiếp theo.",
  savedLater: "Đã lưu. Có hiệu lực khi bạn bật bot.",
  appliesLive: "Có hiệu lực ngay",
  appliesLater: "Có hiệu lực khi bật bot",
  reload: "Bỏ thay đổi",
  save: "Lưu",
  saving: "Đang lưu…",
  modeTitle: "Bot dành cho ai",
  mode: "Cá nhân hay nhóm",
  modeHint: "Nhóm: ai @ bot cũng dùng được, và bot không dùng quyền Lark cá nhân của bạn. Chỉ bạn và quản trị viên đổi được cài đặt.",
  personal: "Cá nhân (mặc định)",
  team: "Nhóm",
  botLang: "Ngôn ngữ bot dùng trong Lark",
  replyTitle: "Cách trả lời",
  model: "Model",
  reply: "Kiểu trả lời",
  replyCard: "Thẻ tin nhắn (mặc định)",
  replyText: "Văn bản thuần",
  tools: "Hiện các bước bot làm",
  toolsHint: "Bạn thấy bot chạy lệnh gì, đọc file nào",
  cot: "Tin nhắn tiến trình",
  off: "Tắt",
  brief: "Ngắn gọn",
  detailed: "Chi tiết",
  concurrency: "Số việc chạy cùng lúc (1–50)",
  idle: "Tự dừng khi treo, số phút (0 = tắt)",
  mention: "Trong nhóm, chỉ trả lời khi được @",
  mentionHint: "Khi tắt, bot phản hồi mọi tin nhắn trong nhóm (cần quyền im:message.group_msg). Có thể đặt riêng cho từng nhóm ở bên dưới.",
  identityTitle: "Quyền với dữ liệu Lark của bạn",
  identityBot: "Chỉ dùng quyền của bot",
  identityUser: "Dùng cả quyền của tôi",
  identityHint: "Chỉ dùng quyền của bot: không đụng tới dữ liệu cá nhân. Dùng cả quyền của tôi: đọc được Lịch, Mail, Drive… sau khi bạn đồng ý.",
  identityTeam: "⚠️ Ở chế độ Nhóm, mục này luôn là Chỉ dùng quyền của bot. Lựa chọn của bạn sẽ trở lại khi chuyển về Cá nhân.",
  accessTitle: "Ai được dùng bot",
  accessNote: "Thay đổi ở đây được lưu ngay. Bạn là chủ nên luôn dùng được bot.",
  accessTeam: "Các danh sách này không có tác dụng ở chế độ Nhóm vì ai cũng dùng được bot. Chuyển về Cá nhân thì có hiệu lực lại.",
  users: "Người được nhắn riêng cho bot",
  admins: "Quản trị viên",
  idHint: (cmd) => `Cách dễ hơn: nhắn ${cmd} cho bot trong Lark. Ở đây cần open_id của người đó.`,
  inviteUser: "/invite user @tên",
  inviteAdmin: "/invite admin @tên",
  groups: "Nhóm bot được trả lời",
  none: "Chưa có",
  remove: "Xoá",
  add: "Thêm",
  added: "Đã thêm",
  addOk: "Đã thêm",
  groupDefault: (need) => `Mặc định (${need ? "cần @" : "mọi tin"})`,
  groupNeed: "Chỉ khi được @",
  groupAll: "Mọi tin nhắn",
  pickGroup: "Chọn nhóm",
  orGroupId: "hoặc dán mã nhóm (oc_...)",
  pickHint: "Chọn trong các nhóm bot đang ở, hoặc chọn từ nhóm của bạn rồi thêm bot vào.",
  tabBot: "Nhóm có bot",
  tabMine: "Nhóm của tôi",
  botGroupsHint: "Chỉ hiện nhóm bot đang ở. Bot cần đang bật.",
  botGroupsEmpty: "Không thấy nhóm nào. Kiểm tra bot đã bật và đã được thêm vào nhóm.",
  authOk: "Đã cấp quyền",
  needAddScope: "Để thêm bot vào nhóm cần thêm một quyền",
  addBotFailed: "Không thêm được bot vào nhóm",
  addBotPending: "Đã gửi yêu cầu, chờ quản trị viên nhóm duyệt",
  addBotOk: "Đã thêm bot vào nhóm và cho phép trả lời ở đó",
  authAddScope: "Để thêm bot vào nhóm, bạn cần đồng ý quyền \"thêm thành viên nhóm\".",
  authListScope: "Để hiện nhóm của bạn, bạn cần đồng ý quyền \"xem nhóm\".",
  authOpen: "Mở trang cấp quyền",
  authCode: "Mã xác nhận: ",
  authHow: "Bấm đồng ý ở đó, rồi quay lại đây bấm nút bên dưới.",
  authDone: "Tôi đã đồng ý",
  authChecking: "Đang kiểm tra…",
  authIntro: "Để hiện nhóm của bạn, hãy cấp quyền một lần bằng tài khoản Lark. Quyền này chỉ xem được nhóm.",
  authGo: "Cấp quyền",
  wait: "Chờ một chút…",
  authAs: (n) => `Đã cấp quyền: ${n}`,
  searchHint: "Tìm theo tên nhóm…",
  search: "Tìm",
  searchEmpty: "Không có nhóm nào khớp.",
  mineEmpty: "Bạn chưa ở trong nhóm nào.",
  addBot: "Thêm bot vào nhóm",
  more: "Xem thêm",
  mineHint: "Nếu bot chưa ở trong nhóm, hãy thêm bot vào nhóm trước. Nút Thêm chỉ cho phép bot trả lời.",
};

const PACKS: Record<Lang, Messages> = { vi, en, zh };
const STORE_KEY = "lark-bridge-ui-lang";

const isLang = (v: unknown): v is Lang => v === "vi" || v === "en" || v === "zh";

// What the reader picked here wins, then the bot's own language (known once the
// server answers, see offerLang), then the browser's.
const picked = localStorage.getItem(STORE_KEY);
const browser = navigator.language.slice(0, 2);
let current: Lang = isLang(picked) ? picked : isLang(browser) ? browser : "en";
let chosen = isLang(picked);
const listeners = new Set<() => void>();

function apply(lang: Lang) {
  current = lang;
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}
document.documentElement.lang = current;

export const getLang = () => current;

/** The reader picked a language. */
export function pickLang(lang: Lang) {
  chosen = true;
  localStorage.setItem(STORE_KEY, lang);
  apply(lang);
}

/** The server's suggestion, used only while the reader has not picked one. */
export function offerLang(lang: unknown) {
  if (!chosen && isLang(lang) && lang !== current) apply(lang);
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getLang,
  );
}

export const useMessages = (): Messages => PACKS[useLang()];

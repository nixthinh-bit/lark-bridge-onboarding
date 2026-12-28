# Nhắn tin cho Claude ngay trong Lark

[English](./README.md) | **Tiếng Việt** | [中文](./README.zh.md)

> Nhắn một câu trong Lark, kể cả từ điện thoại, Claude làm việc trên máy tính của bạn rồi trả lời. Không cần biết lập trình.

![status](https://img.shields.io/badge/status-active-brightgreen)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows%20(WSL)-blue)
![license](https://img.shields.io/badge/license-MIT-yellow)

**Mục lục:** [Vì sao nên dùng](#vi-sao) · [Làm được gì](#lam-duoc-gi) · [Cần chuẩn bị](#chuan-bi) · [Cách cài](#cach-cai) · [Gặp trục trặc](#truc-trac) · [Phần kỹ thuật](#ky-thuat)

---

<a id="vi-sao"></a>
## 1. Vì sao nên dùng?

Bình thường, bạn phải ngồi trước máy tính mới dùng được Claude Code. Có bridge, bạn nhắn cho một con bot trong Lark ở bất cứ đâu, và Claude trên máy tính của bạn sẽ nhận việc.

```mermaid
flowchart LR
    A["Bạn<br/>nhắn trong Lark"] --> B["Lark Bridge<br/>trên máy tính của bạn"]
    B --> C["Claude Code<br/>làm việc"]
    C -. "trả lời trong Lark" .-> A
```

**Có giống lark-cli không?** Không, hai thứ ngược chiều nhau. [lark-cli](https://github.com/nixthinh-bit/lark-cli-onboarding) để Claude làm việc *trên* Lark khi bạn ngồi trước máy. Bridge để bạn ra việc cho Claude *từ* Lark. Bạn không phải cài lark-cli trước: lệnh cài bên dưới tự thêm những gì bot cần.

> ⚠️ **Bot chỉ trả lời khi máy tính của bạn đang bật và không ngủ.** Đây không phải dịch vụ đám mây. Tin gửi lúc máy tắt sẽ không được xử lý sau, bạn cần nhắn lại.

---

<a id="lam-duoc-gi"></a>
## 2. Làm được gì?

| Mảng | Bạn có thể nhắn |
|------|-----------------|
| 📁 File trên máy tính | *"Đọc các file trong Downloads/bao-cao rồi tóm tắt giúp tôi."* |
| 🖼️ Ảnh và file bạn gửi | Gửi ảnh hoặc file, rồi nhắn *"Chuyển cái này thành bảng."* |
| 📄 Tài liệu, Base, lịch trên Lark | *"Hôm nay tôi có lịch gì?"* Lần đầu, bot gửi một đường link để bạn cho phép |
| 💬 Bình luận trong tài liệu Lark | Nhắc tên bot trong bình luận, bot trả lời ngay tại đó |
| 💻 Code | *"Sửa lỗi trong dự án này và giải thích bạn đã đổi gì."* |

Vài lệnh hay dùng, nhắn thẳng cho bot: `/help` (xem tất cả), `/new` (bắt đầu lại từ đầu), `/stop` (dừng việc đang làm), `/config` (đổi ngôn ngữ, model, quyền).

---

<a id="chuan-bi"></a>
## 3. Cần chuẩn bị gì?

- [ ] **Tài khoản Claude trả phí** (Pro trở lên)
- [ ] **Tài khoản Lark**, đã đăng nhập trên điện thoại để quét mã QR
- [ ] **Máy Mac, Linux hoặc Windows** (Windows cần cài thêm Ubuntu một lần, [xem Bước 1](#cach-cai))

Bạn không phải cài gì trước, cũng không cần App ID.

---

<a id="cach-cai"></a>
## 4. Cách cài

Một cửa sổ, một lệnh. Bạn chỉ tự làm hai việc: đăng nhập Claude và quét mã QR.

```mermaid
flowchart LR
    S1["1. Mở Terminal"] --> S2["2. Dán một lệnh<br/>nhấn Enter"]
    S2 --> S3["3. Đăng nhập<br/>Claude"]
    S3 --> S4["4. Quét mã QR<br/>bằng Lark"]
    S4 --> S5["5. Nhắn tin<br/>cho bot"]
```

### Bước 1. Mở Terminal

Terminal là cửa sổ để gõ lệnh. Mac có sẵn, còn Windows cần cài thêm Ubuntu một lần.

| | 🍎 Mac | 🪟 Windows |
|---|--------|------------|
| **Mở** | Nhấn `Cmd ⌘` + `Space`, gõ `Terminal`, nhấn `Enter` | Nhấn phím `Windows`, gõ `Ubuntu`, nhấn `Enter` |
| **Dán lệnh** | `Cmd ⌘` + `V` | `Ctrl` + `Shift` + `V`, hoặc bấm chuột phải |
| **Chạy lệnh** | `Enter` | `Enter` |

<details>
<summary>🪟 Windows chưa có Ubuntu? Cài một lần như sau</summary>

1. Nhấn phím `Windows`, gõ `PowerShell`. Bấm chuột phải vào **Windows PowerShell**, chọn **Run as administrator**.
2. Dán lệnh này rồi nhấn `Enter`:
   ```powershell
   wsl --install
   ```
3. Khởi động lại máy.
4. Nhấn phím `Windows`, gõ `Ubuntu`, nhấn `Enter`. Đặt tên và mật khẩu khi được hỏi.

Cần Windows 11, hoặc Windows 10 bản 2004 trở lên. Lệnh ở Bước 2 dán vào cửa sổ **Ubuntu**, không phải PowerShell.

</details>

### Bước 2. Dán lệnh này

```bash
LARK_CHANNEL_LANG=vi bash -c "$(curl -fsSL https://raw.githubusercontent.com/nixthinh-bit/lark-bridge-onboarding/main/install.sh)"
```

Nhấn `Enter` và cứ để cửa sổ mở. Lệnh này tự cài Node.js, Claude Code, lark-cli và bridge nếu máy chưa có, thứ nào có rồi thì bỏ qua. Lệnh không hỏi mật khẩu máy tính.

### Bước 3. Đăng nhập Claude

Trình duyệt tự mở ra. Đăng nhập, bấm đồng ý, rồi quay lại đúng cửa sổ cũ. Nếu trang web hiện một mã, hãy copy, dán vào cửa sổ đó và nhấn `Enter`.

Đã đăng nhập từ trước thì bước này được bỏ qua.

### Bước 4. Quét mã QR

Mã QR hiện ngay trong cửa sổ đó. Mở **Lark trên điện thoại**, quét mã và bấm đồng ý. Không có điện thoại thì mở đường link in ngay dưới mã.

Lark tự tạo bot cho bạn. Nếu được hỏi chọn Lark hay Feishu, chọn bên bạn đang dùng; Feishu là bản dành cho Trung Quốc.

### Bước 5. Nhắn tin cho bot

Cài xong, cửa sổ hiện **tên bot** và một đường link. Mở link đó để vào thẳng khung chat (trên Mac link tự mở), rồi nhắn *"xin chào"*. Trên điện thoại, gõ tên bot vào ô tìm kiếm của Lark. Bot không tự nhắn cho bạn trước.

Trên Mac, bạn đóng cửa sổ được rồi: bot chạy nền và tự bật lại khi bạn đăng nhập vào máy. Trên Windows, hãy để mở một cửa sổ Ubuntu (thu nhỏ cũng được).

<a id="trang-cai-dat"></a>
### Đổi cài đặt bằng trang web

Mở một cửa sổ Terminal mới (trên Windows là Ubuntu), dán lệnh này rồi nhấn `Enter`:

```bash
lark-channel-bridge ui
```

Trình duyệt mở ra trang cài đặt bằng tiếng Việt. Nếu trang không tự mở, copy địa chỉ in trong cửa sổ và dán vào trình duyệt. Ở đó bạn bật, tắt bot, tạo thêm bot bằng mã QR, chọn ai được nhắn cho bot và đổi mức quyền mà không cần gõ lệnh.

Trang này chỉ mở được trên chính máy đang chạy bot. Địa chỉ trang có kèm mã truy cập, đừng gửi cho ai.

### 🔒 Trước khi cho người khác dùng bot

- Ban đầu **chỉ mình bạn** dùng được. Muốn thêm một người: `/invite user @tên`.
- **Đừng nhắn `/invite group`** nếu chưa chắc. Khi đó mọi người trong nhóm đều có thể bảo Claude đọc, sửa, xoá file trên máy bạn.
- Bot làm được mọi thứ bạn làm được trên máy này. Muốn giới hạn, xem [các mức quyền](#muc-quyen).
- Mỗi tin nhắn đều tính vào gói Claude của bạn, giống như khi gõ trong Claude Code. Việc nhẹ thì chọn model nhẹ hơn trong `/config`.

<a id="app-id"></a>
### Khi nào cần App ID?

**Thường là không bao giờ.** Chỉ cần khi công ty chặn tạo app bằng mã QR. Khi đó:

1. Nhờ admin Lark cấp một app có bot, kèm **App ID** (bắt đầu bằng `cli_`) và **App Secret**. App phải được publish, và mục **Event Subscription** phải chọn **long connection**, nếu không bot sẽ không nhận được tin nào.
2. Mở một cửa sổ Terminal mới, dán lệnh này với App ID của bạn rồi nhấn `Enter`:
   ```bash
   lark-channel-bridge --lang vi start --app-id cli_xxx
   ```
3. Dán App Secret khi được hỏi rồi nhấn `Enter`. Lúc dán màn hình không hiện gì, đó là bình thường. App Secret là mật khẩu, đừng gửi cho ai.

---

<a id="truc-trac"></a>
## 5. Gặp trục trặc?

**Thử cách này trước:** dán lại lệnh ở [Bước 2](#cach-cai). Lệnh bỏ qua bước đã xong, sửa phần còn thiếu và bật lại bot.

| Bạn thấy | Hãy làm |
|----------|---------|
| Không thấy bot trong Lark | Dán lại lệnh cài, cuối cùng sẽ hiện tên bot và link mở chat. Nếu máy báo đã có bot từ trước mà bot đó thuộc tài khoản Lark khác, gõ `m` để tạo bot mới |
| Bot không trả lời | Kiểm tra máy tính đang bật, không ngủ và có mạng. Sau đó dán lại lệnh cài |
| Bot ngừng khi máy Mac ngủ | System Settings → Battery → Options → bật *Prevent automatic sleeping on power adapter when the display is off*. Gập nắp thì máy vẫn ngủ |
| Bot ngừng sau khi đóng Ubuntu trên Windows | Để mở một cửa sổ Ubuntu |
| Mã QR hết hạn | Dán lại lệnh cài để lấy mã mới |
| Lark không quét được mã | Có thể bạn đang dùng Feishu. Thêm `LARK_BRIDGE_TENANT=feishu ` vào trước lệnh cài |
| Lark báo không được tạo app | Hỏi admin, hoặc xem [App ID](#app-id) |
| Không đăng nhập được Claude | Kiểm tra tài khoản Claude có đang ở gói trả phí không |
| `lark-channel-bridge` báo `command not found` | Mở một cửa sổ Terminal mới |
| Có dòng chữ tiếng Trung | Bot vẫn chạy bình thường. Nhìn dấu `✓` (tốt) hoặc `✗` (có lỗi) |

**Bật, tắt bot:** dùng [trang cài đặt](#trang-cai-dat), hoặc gõ lệnh trong một cửa sổ Terminal mới:

```bash
lark-channel-bridge stop        # tắt
lark-channel-bridge start       # bật
lark-channel-bridge status      # xem có đang chạy không
lark-channel-bridge unregister  # tắt hẳn, không tự bật cùng máy nữa
```

---

<a id="ky-thuat"></a>
## 6. Phần kỹ thuật

Không cần đọc phần này để sử dụng.

Đây là bản fork của **[zarazhangrui/lark-coding-agent-bridge](https://github.com/zarazhangrui/lark-coding-agent-bridge)**. Bridge là công sức của dự án gốc; bản fork này thêm bộ cài, bản dịch và hướng dẫn. Nếu quen dùng terminal, bạn có thể dùng thẳng bản gốc.

### Lệnh cài làm những gì

| Bước | Chi tiết |
|------|----------|
| Node.js | Nếu thiếu hoặc cũ hơn 20.12: tải bản v24 chính thức từ nodejs.org, kiểm tra SHA-256, giải nén vào `~/.local/share/lark-bridge/node` |
| Claude Code, lark-cli | Cài nếu thiếu |
| Bridge | `npm i -g lark-bridge-onboarding`. Thay gói gốc `lark-channel-bridge` nếu đang có. Dùng `~/.local` khi thư mục của npm không ghi được |
| PATH | Thêm các thư mục trên vào `~/.zshrc`, `~/.bash_profile` hoặc `~/.bashrc` |
| Đăng nhập và bật bot | `claude auth login`, rồi `lark-channel-bridge start` để hiện mã QR và cài dịch vụ chạy nền |

| Biến môi trường | Tác dụng |
|-----------------|----------|
| `LARK_CHANNEL_LANG=vi` hoặc `en` | Ngôn ngữ (mặc định theo máy) |
| `LARK_BRIDGE_TENANT=feishu` | Tạo app trên Feishu (Trung Quốc) |
| `LARK_BRIDGE_INSTALL_ONLY=1` | Chỉ cài, không đăng nhập hay kết nối |
| `LARK_BRIDGE_NPM_PREFIX=<thư mục>` | Cài các gói npm vào thư mục này |

<a id="muc-quyen"></a>
### Các mức quyền

| Mức | Claude được làm gì trên máy bạn |
|-----|---------------------------------|
| `full` (mặc định) | Mọi thứ: đọc, sửa, xoá, chạy lệnh |
| `workspace` | Tự sửa file trong thư mục làm việc, các việc khác bị hạn chế |
| `read-only` | Chỉ đọc và lên kế hoạch |

Đổi mức quyền trong [trang cài đặt](#trang-cai-dat), hoặc trong `~/.lark-channel/config.json`, mục `permissions`. Cách sửa và tài liệu đầy đủ về lệnh, hồ sơ, phân quyền nằm ở [README tiếng Anh](./README.md#permission-modes).

### Báo lỗi

Lỗi của bộ cài, bản dịch hoặc hướng dẫn: mở issue ở repo này. Lỗi của bản thân bridge: báo về [dự án gốc](https://github.com/zarazhangrui/lark-coding-agent-bridge/issues).

## Giấy phép

[MIT](./LICENSE), giống bản gốc. Dòng bản quyền gốc được giữ nguyên.

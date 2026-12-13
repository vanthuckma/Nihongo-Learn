# Nihongo Pro 1.0 — Học tiếng Nhật mỗi ngày

Ứng dụng web cài được (PWA) chạy trên **máy tính, iPhone, iPad, Android**, dùng được khi không có mạng. Không cần máy chủ hay tài khoản; tiến độ lưu trên từng thiết bị.

<!-- stats:start -->
> **Bản dựng 25** (1.0.0) · 11.216 thẻ (gồm 2.215 kanji) · 431 mẫu ngữ pháp · 70 bài hội thoại (56 có ảnh riêng) · 222 mẫu câu · 50 bài hát
<!-- stats:end -->

## Tính năng (v1.0.0)
- **Home**: mục tiêu XP, chuỗi ngày học 🔥, nhiệm vụ trong ngày (ôn thẻ, từ mới, ngữ pháp, hội thoại, shadowing), **tiến độ JLPT N5→N1** (từ vựng & ngữ pháp), biểu đồ 7 ngày.
- **Lần đầu mở app**: chọn trình độ, thời gian học mỗi ngày, lĩnh vực công việc → app tự chọn bộ thẻ trọng tâm.
- **Flashcard lặp lại ngắt quãng** (kiểu Anki): 4 mức Quên/Khó/Nhớ/Dễ, vuốt trái/phải, **hoàn tác thẻ vừa chấm** (nút ↶ hoặc phím Z), bộ **“Từ hay quên”** tự gom thẻ khó, 3 chiều thẻ, furigana, ⭐.
- **Thẻ học**: từ vựng JLPT N5→N2 đầy đủ (+ N1 chọn lọc), IT & tự động hóa, Điện & PLC, Cơ khí, Công trường (現場), Văn phòng, Đời sống, katakana, 222 mẫu câu kaiwa, kana, kanji, từ qua bài hát.
- **Ngữ pháp** có giải thích, cấu trúc, 2 ví dụ có giọng đọc; **luyện thi kiểu JLPT** (điền vào chỗ trống).
- **Hội thoại** (công việc & đời sống): ảnh riêng, bối cảnh, từ trọng tâm, mẫu câu, câu hỏi hiểu bài, furigana, lọc theo cấp độ; nghe, nhập vai A/B, shadowing.
- **Shadowing**: từng câu — nghe, lặp ×3, chậm 0.6×, ẩn chữ, **ghi âm giọng mình để so sánh**, **chấm điểm phát âm**, tự chạy cả bài, **mẹo phát âm tự động** từng câu.
- **Phát âm**: bảng kana có tiếng, quy tắc, trọng âm cao độ, luyện nói.
- **Nhạc tiếng Nhật 50 bài**: 16 đồng dao có lời; bài phổ biến có từ vựng + YouTube; **tự thêm mp3 và lời bài hát của bạn** (lưu trên máy).
- **Kiểm tra**: nghĩa, chiều ngược, cách đọc, nghe hiểu, ngữ pháp, luyện thi ngữ pháp.
- **Cập nhật dữ liệu**: gói JSON (từ vựng, ngữ pháp, kaiwa, mẫu câu), Từ của tôi (CSV/JSON), xuất CSV, sao lưu/khôi phục.
- **Tự báo bản mới**: khi có cập nhật, app hiện “🎉 Có bản cập nhật mới” với nút *Cập nhật ngay*.
- Giao diện xanh lá + cam nhẹ, sáng/tối, **chỉnh cỡ chữ**, nút tra từ nhanh 🔍, chạy offline.

## Cập nhật app lên GitHub (dành cho bạn — người phát triển)
1. Cài **Git for Windows** (https://git-scm.com/download/win) — một lần. Nên cài **Node.js** để tự kiểm tra dữ liệu trước khi đưa lên (không bắt buộc).
2. Sửa nội dung/code trong thư mục này.
3. Nhấp đúp **`update.bat`** → gõ nội dung cập nhật (nhiều ý cách nhau bằng `;`) → Enter. Script sẽ:
   - tăng số phiên bản (1.0.0 → 1.0.1; `update.bat minor` → 1.1.0; `update.bat major` → 2.0.0) trong `www/version.json`, `www/js/main.js`, `www/sw.js`, `package.json`, ghi `CHANGELOG.md`;
   - kiểm tra dữ liệu (nếu có Node.js);
   - commit và push lên https://github.com/vanthuckma/Nihongo-Learn (lần đầu Git sẽ mở trình duyệt để đăng nhập GitHub).
4. Sau 1–2 phút GitHub Pages cập nhật; người dùng mở app sẽ thấy thông báo **Có bản cập nhật mới** → bấm *Cập nhật ngay*.

Các thư mục `資料/`, `_backup_v5.2/`, tệp nhạc `*.mp3` và tệp bản cũ không được đưa lên GitHub (xem `.gitignore`).

Tiến độ của bản cũ (localStorage `nihongo-v1`) được tự động chuyển sang.

## Chạy thử trên máy tính (Windows)
Cần Python 3 (hoặc Node.js). Mở terminal trong thư mục này:
```sh
python -m http.server 8080 --directory www
```
Mở http://localhost:8080 bằng Chrome hoặc Edge → bấm biểu tượng **Cài đặt ứng dụng** trên thanh địa chỉ để có cửa sổ riêng như phần mềm.

## Dùng trên iPhone qua GitHub Pages
1. Đưa toàn bộ thư mục này lên GitHub (repo công khai).
2. Trên GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Sau 1–2 phút, mở `https://<tên-tài-khoản>.github.io/<tên-repo>/` bằng **Safari** → nút Chia sẻ → **Thêm vào MH chính**.
4. Mỗi lần cập nhật: chạy `update.bat` (xem bên dưới).

## Dùng trên iPhone (hosting khác)
PWA trên iPhone cần địa chỉ **HTTPS**. Cách đơn giản nhất (miễn phí):
1. Đưa thư mục `www` lên GitHub Pages, Netlify (kéo‑thả thư mục `www` vào app.netlify.com/drop) hoặc Cloudflare Pages.
2. Mở địa chỉ đó bằng **Safari** → nút Chia sẻ → **Thêm vào MH chính**.
3. Cài giọng Nhật chất lượng cao: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Nhật → **Kyoko/Otoya (Nâng cao)**.

## Cập nhật nội dung
**Cách 1 — trong app, không cần sửa code (khuyên dùng):** Học → *Cập nhật dữ liệu* → “Tải tệp mẫu” để xem định dạng, soạn tệp `.json` rồi chọn tệp (hoặc dán link “Raw” của GitHub). Gói gồm các phần không bắt buộc:
```json
{ "name": "Tên gói", "version": "1.0",
  "words":   [{ "cat": "Điện & PLC", "jp": "漏電", "kana": "ろうでん", "vi": "Rò điện", "ex": "…", "tr": "…" }, "感電|かんでん|Điện giật"],
  "grammar": [{ "lv": "N3", "p": "〜ないように", "m": "Để không ~", "f": "V-ない + ように", "ex": [["câu Nhật", "dịch"]] }],
  "dialogs": [{ "title": "…", "cat": "Đời sống", "level": "N4", "roles": { "A": "…", "B": "…" }, "lines": [["A", "câu Nhật", "dịch"]] }],
  "phrases": [{ "name": "Tình huống", "icon": "⚡", "items": [["câu Nhật", "nghĩa", "ghi chú"]] }] }
```
Cài lại gói cùng tên sẽ thay bản cũ. Gói được lưu trên từng thiết bị và có trong tệp sao lưu. Từ lẻ thì dùng *Từ của tôi* (CSV/JSON).

**Cách 2 — sửa dữ liệu gốc (cho người phát triển):**
- Dữ liệu nằm trong `www/data/`: `vocab-v6*.js`, `vocab-jlpt.js` (từ vựng), `grammar-v6.js`, `kaiwa-v6*.js`, `phrases-v6.js`, `songs.js`. Mỗi dòng phân cách bằng `|`.
- `www/data/content.js` là dữ liệu bản 5.x — giữ nguyên để không đổi ID (tiến độ cũ). Không đổi chữ `jp`/`kana` của từ đã có, vì ID thẻ tính từ đó.
- Sau khi sửa: chạy `update.bat` — tự tăng phiên bản, kiểm tra và đưa lên GitHub.

## Android / iOS native (tùy chọn)
Project vẫn có cấu hình Capacitor 7 (`npx cap add android|ios`, `npx cap sync`). Bản PWA là cách khuyên dùng vì không cần Xcode/tài khoản Apple Developer.

## Ghi chú
- Từ vựng JLPT N5–N2 bổ sung (`www/data/vocab-jlpt.js`) dựa trên *JLPT vocabulary lists* của Jonathan Waller — https://www.tanos.co.uk/jlpt/ (CC BY) qua dự án https://github.com/jamsinclair/open-anki-jlpt-decks; nghĩa tiếng Việt do app biên soạn, có thể còn chỗ chưa sát — sửa được bằng gói cập nhật.
- Lời bài hát: chỉ chép các bài đồng dao/唱歌 có tác giả mất trước 1968 (đã hết bảo hộ tại Nhật). Bài phổ biến có bản quyền: app chỉ dẫn link YouTube; mp3/lời bạn tự thêm chỉ lưu trên thiết bị của bạn, không đưa lên GitHub.
- Nội dung tự biên soạn để tự học, tham khảo danh mục JLPT phổ biến và thực tế công việc; không phải danh sách chính thức của JLPT. Tài liệu trong `資料` chỉ dùng tham khảo, không sao chép vào app.
- Giọng đọc và nhận diện giọng nói do trình duyệt/hệ điều hành cung cấp (Web Speech API); chất lượng phụ thuộc thiết bị.
- Ảnh minh họa chủ đề trong `www/images` là ảnh từ bản trước (ảnh tham khảo của người dùng) — thay bằng ảnh có quyền phân phối trước khi phát hành công khai.

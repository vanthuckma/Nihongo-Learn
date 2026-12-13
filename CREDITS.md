# Nguồn dữ liệu, tài nguyên và giấy phép (manifest)

Mỗi tài nguyên phân phối trong `www/` phải có một dòng ở đây. **Trạng thái**: ✅ đã xác minh điều kiện · ⚠️ cần chủ dự án xác nhận · ❌ không được phân phối.
Khi thêm dữ liệu/ảnh/nhạc mới: thêm dòng trước khi chạy `update.bat`.

| Tài nguyên | Tệp | Nguồn / tác giả | Giấy phép | Điều kiện | Trạng thái |
|---|---|---|---|---|---|
| Danh sách từ vựng JLPT N5–N2 | www/data/vocab-jlpt.js | Jonathan Waller, tanos.co.uk, qua github.com/jamsinclair/open-anki-jlpt-decks | CC BY | Ghi nguồn (có trong app: Cài đặt → Nguồn dữ liệu, và đầu tệp) | ✅ |
| Danh sách & cấp độ kanji | www/data/kanji-jlpt.js | github.com/davidluzgouveia/kanji-data | MIT | Giữ thông báo bản quyền | ✅ |
| Âm On/Kun, nghĩa gốc kanji | www/data/kanji-jlpt.js | KANJIDIC2 — EDRDG (www.edrdg.org) | CC BY-SA 4.0 | Ghi nguồn; phần dữ liệu dẫn xuất phải chia sẻ cùng giấy phép CC BY-SA | ✅ (đã ghi trong app) |
| Âm Hán Việt | www/data/kanji-jlpt.js | github.com/trungnt2910/KanjiDictVN (tham khảo) | MIT | Giữ thông báo bản quyền | ✅ |
| Nghĩa tiếng Việt, ví dụ, ngữ pháp, mẫu câu | www/data/*.js | Biên soạn cho Nihongo Pro | Của dự án | Cần người có năng lực Nhật ngữ duyệt mẫu | ⚠️ nội dung chưa thẩm định |
| Hội thoại (66 bài) | www/data/kaiwa-*.js | Biên soạn cho Nihongo Pro | Của dự án | Chỉ để học; y tế/hành chính không phải tư vấn | ⚠️ chưa thẩm định bản xứ |
| Bài hát thiếu nhi/xưa (童謡・唱歌) | www/data/songs.js | Tác giả mất trước 1968 | Phạm vi công cộng tại Nhật | Kiểm tra từng bài trước khi thêm | ✅ |
| Nhạc phổ biến | www/data/songs.js | — | Có bản quyền | **Không** chép lời, không kèm MP3; chỉ giới thiệu + liên kết tìm kiếm | ✅ (tests/content.cjs chặn) |
| Ảnh hội thoại | www/images/kaiwa/*.webp | Chủ dự án cung cấp (img\kaiwa, Nihongo_Kaiwa_Grid_Images) | — | Chủ dự án xác nhận quyền sử dụng/phân phối công khai (nếu là ảnh AI: điều khoản của công cụ tạo ảnh) | ⚠️ |
| Ảnh nhóm chủ đề, logo, icon | www/images/*.jpg, www/icons/* | Chủ dự án cung cấp | — | Như trên | ⚠️ |
| Phông Be Vietnam Pro | www/fonts/bvp-*.woff2 | Be Vietnam Pro Project Authors | SIL OFL 1.1 | Không bán riêng phông | ✅ |
| Giọng đọc | — | Giọng TTS có sẵn trên thiết bị người dùng | — | App không phân phối giọng đọc | ✅ |

- `www/audio/practice-original.mp3`: giai điệu luyện tập ngắn tổng hợp riêng cho Build 18, không phải bản thu thương mại. Không kèm lời.

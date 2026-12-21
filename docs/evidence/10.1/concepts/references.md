# Nguồn và quyền sử dụng

## Astra ngoại tuyến

Đọc [skill](../../../../.agents/skills/gpt-6-3-astra-cases/SKILL.md) và đối chiếu [tổng hợp trước](../../10.0/visual-audit.md). Từ gốc chạy `node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --group ui --limit 5`, rồi `--query "<từ khóa>" --limit 3`. Các cụm cozy game interface, farming simulator UI, first-person game HUD, game inventory, game settings, radial action menu, interactive game interface, mobile controls, typography, microinteraction, responsive design và inventory không khớp đầy đủ. Thu hẹp còn game UI, animation, first person, cozy và menu.

Chỉ đọc mô tả offline. Chưa xem demo, kiểm mã tác giả hoặc đo hiệu năng tác phẩm. Các thời lượng và kỹ thuật trong cột lời giới thiệu là thông tin được thuật lại trong bộ tham khảo. Không cập nhật bộ dữ liệu, không lấy nội dung hình, nhân vật hay mã nguồn.

|ID và bài gốc|Quan sát từ mô tả|Lời giới thiệu|Ứng dụng và giới hạn kiểm chứng|
|---|---|---|---|
|kureakurea01-000928 · [@kureakurea01](https://x.com/kureakurea01/status/2131538314843000928)|Slot, HUD, hội thoại và Pause được xem như một hệ|20 giây, HTML và CSS animation|Chung dấu chọn, nhịp, viền focus từ HUD tới kho. Đã đo rect. Loại bỏ chỉ số chiến đấu và bản đồ.|
|matteodotsui-561556 · [@matteodotsui](https://x.com/matteodotsui/status/2131776178218561556)|Một công tắc có hai đầu rõ|Clip chuyển chế độ kính 10 giây|Công tắc nhóm có núm đổi bên và aria-checked. Đã thử độc lập với giảm chung. Không dùng kính hoặc lấy cấu trúc visual.|
|hamerti015-352275 · [@Hamerti015](https://x.com/Hamerti015/status/2131943395677352275)|Sự kiện UI theo nhịp cảnh 3D|Tác giả mô tả đoạn chuyển động 20 giây|Chờ phản hồi mô phỏng trước khi báo cất thành công. Đã thử click lặp, chưa nối tay 3D.|
|0x-vetra-995250 · [@0X_Vetra](https://x.com/0X_Vetra/status/2132130748630995250)|Tay và dây nằm trong góc nhìn thứ nhất|Cảnh Blender 4K|Dành giữa màn cho đích. Đã kiểm tâm tĩnh, chưa đo quỹ đạo tay và dây khi chơi.|
|vib3coded-261602 · [@vib3coded](https://x.com/vib3coded/status/2132091411948261602)|Ánh chiều đổi sắc phản chiếu|Cảnh làng 3D, chi phí do tác giả nêu chưa kiểm|Nền đỡ chữ độc lập màu nước, so cùng góc ngày, đêm, mưa. Chỉ dùng cảnh thật của dự án.|

## Vật liệu của bộ mẫu

- SVG phong cảnh, cành hoa, cá, vật phẩm và ba bảng ký hiệu được vẽ cho vòng này. Từng tệp index chứa 26 ký hiệu riêng cùng 5 tiện ích có chung hình học. [art.js](shared/art.js) dùng chung để tránh đổi nhận dạng vật phẩm. Không dùng emoji hoặc thư viện icon.
- [Cabin ngày](../../09.8B/refinement/path.webp), [đêm](../../09.8B/refinement/night.webp), [mưa](../../09.8B/refinement/wet.webp) từ Refinement 09.8B, tham chiếu trực tiếp. Góc cabin giữa các thời điểm có khác nhau. Trong cùng điều kiện ba mẫu luôn trùng nền.
- Vườn V2 và hồ V4 lấy từ build game không đổi, fixture [VA-00](../../09.0/farm.json), [studio C](../../09.9/studio.mjs) High 1366×768. Đặt mức lớn dâu luống 05 là 15 phút trước kiểm hợp lệ. Đi tới đích J03 bằng WASD. Bấm H, ẩn DOM ngoài canvas kể cả nút bật HUD. [Log góc, tick và giờ](measurements/scenes.json). Ẩn UI cũ trong lúc chụp. Không xử lý lại thế giới. Mốc đầu ở z −4,1 chưa có aim, đã bỏ và chụp lại theo J03 ở −3,53. V4 là góc hồ sau khi thu cần, không có phao động.
- Fontsource Variable từ gói npm, chỉ chép WOFF2 Latin và Vietnamese trục wght normal, nguyên tệp và giấy phép SIL Open Font License 1.1. [Nunito 5.3.1](https://www.npmjs.com/package/@fontsource-variable/nunito/v/5.3.1) · [OFL](shared/fonts/nunito-OFL.txt), [Fraunces 5.3.2](https://www.npmjs.com/package/@fontsource-variable/fraunces/v/5.3.2) · [OFL](shared/fonts/fraunces-OFL.txt), [Lora 5.3.1](https://www.npmjs.com/package/@fontsource-variable/lora/v/5.3.1) · [OFL](shared/fonts/lora-OFL.txt). Có thể nhúng và phân phối kèm thông báo, giữ tên dành riêng nếu áp dụng theo OFL, không bán riêng font. Không tải mạng lúc chạy.

- [Cận cảnh](measurements/targets.json) theo J04 tại 08:00 và J09 tại 10:00. Studio kiểm fixture có gà đang ăn và khay hoa, ảnh High đã ẩn toàn bộ HUD. Đích thật lần lượt là hen-3 (Mè) và flowers. Hai tình huống này chỉ có một mốc trời.

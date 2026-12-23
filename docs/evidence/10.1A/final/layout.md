# Lời nhắc và Cài đặt

[Hồ sơ](README.md) · [Tọa độ](layout.json) · [Ảnh Settings](../settings.webp)

**Cách kiểm.** Chromium trên build production 4ef29b4 và bản tinh chỉnh, DPR 1. Mở Cài đặt từ menu chính thật, chọn Điều khiển rồi chọn Nhìn tự do trên máy có con trỏ chính xác. Đo khung dialog, scrollWidth của dialog, nhóm và hàng, cuộn đến Đổi phím. Không có tràn ngang hoặc nút cuối nằm ngoài khung sau cuộn. Ở chiều cao nhỏ, nội dung được cuộn bên trong như trước. Hai khung chỉ có touch ẩn cả bộ chọn và lời nhắc.

**Phép đo HUD riêng.** Trên cùng trang, tạo một main tách biệt với các phần tử đại diện, dùng nguyên CSS build. Dựng lần lượt thẻ câu cá, thẻ luống actions và inspect, inspector, dừng dụng cụ với vị trí, nav mở thêm và ba trạng thái unlocked, locked, denied có Thử lại. Đếm từng cặp lời nhắc và phần tử chồng cả hai trục trên 0,1 CSS px theo getBoundingClientRect. Tọa độ JSON làm tròn đến px theo thứ tự trái, trên, phải, dưới. Các hộp mô phỏng kiểm bố cục, không thay thế E2E hoặc thiết bị lai thật.

| Khung | Đầu vào mô phỏng | Cuộn nội dung (px) | Giao nhau trước | Sau |
|---|---|---:|---:|---:|
| 1366 × 768 | Chuột | 0 | 3 | 0 |
| 1024 × 600 | Chuột | 0 | 4 | 0 |
| 856 × 532 | Chuột | 0 | 13 | 0 |
| 740 × 416 | Chuột compact | 46 | 12 | 0 |
| 667 × 375 | Chuột compact | 46 | 14 | 0 |
| 568 × 320 | Chuột compact | 244 | 15 | 0 |
| 768 × 540 | Chuột | 0 | 15 | 0 |
| 980 × 550 | Chuột | 0 | 9 | 0 |
| 981 × 560 | Chuột | 0 | 6 | 0 |
| 390 × 844 | Touch | 0 | 0 | 0 |
| 844 × 390 | Touch | 0 | 0 | 0 |

**Sửa đúng vùng ảnh hưởng.** Khi có card hoặc inspector, giới hạn bề rộng lời nhắc. Trong compact có chuột, dịch lời nhắc theo vị trí thẻ luống và thẻ câu. Tạm ẩn lời nhắc thông thường khi hiện nút dừng hoặc dải hạt, giữ thông báo từ chối và nút thử lại. Chỉ áp dụng khi có any-pointer:fine. Không sửa bố cục hay hit target của Mobile V3.3. Ví dụ ở 740 × 416, khung lời nhắc khi khóa có mép trái tại 295 px, mép phải thẻ câu ở 244 px.

**Giới hạn.** Không kết luận cho tất cả chiều dài bản dịch, cỡ chữ hệ thống, vùng an toàn, mọi tổ hợp thẻ cùng lúc hay màn hình lai thật. Kiểm quyền và ba ngón trên thiết bị đích. Các clip C cũ thể hiện trình tự input. Vị trí và cách xuống dòng lời nhắc ở khung nhỏ đã thay đổi.

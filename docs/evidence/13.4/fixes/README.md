# PR #52 · Bốn điều chỉnh đèn và cửa sổ

So với `a7aced8` trên cùng nhánh. [Mở thư viện so sánh ngoại tuyến](review.html) · [Xem từng mẫu đo](cost.json). Tải cả thư mục nếu dùng thanh kéo so sánh.

## Góc ngồi mặc định

| Cấu hình | Trước | Sau |
|---|---|---|
| Desktop High 1366 × 768 | [![Trước trên High](before/desktop-seat.webp)](before/desktop-seat.webp) | [![Sau trên High](after/desktop-seat.webp)](after/desktop-seat.webp) |
| Mobile Low 844 × 390 | [![Trước trên Low](before/mobile-seat.webp)](before/mobile-seat.webp) | [![Sau trên Low](after/mobile-seat.webp)](after/mobile-seat.webp) |

Kích hoạt ghế qua `window-seat`, giữ tư thế nghỉ hoàn toàn, không xoay hoặc ngước nhìn. Cùng vị trí mắt (−2,222, 1,84, 2,438) m, hướng −39,5°, độ nghiêng −0,155 rad, FOV dọc 70° và zoom 1. Kiểm tra bằng giá trị camera khi kết xuất. Hai nhánh cuối được chỉnh để một nhánh rủ vào góc trên trái và nhánh bên cạnh ngắn hơn. Hồ và radio vẫn nằm ngoài vùng lá ở cả hai ảnh. Đường bao qua năm ngọn chiếm khoảng 14,8% khung cửa, gồm cả khoảng hở. [Đối chiếu khi đứng](after/mobile-inside.webp).

## Tương tác, va chạm và ánh sáng

| Cấu hình | Trước | Sau |
|---|---|---|
| Chuột | [![Trước trên High](before/desktop-bowl.webp)](before/desktop-bowl.webp) | [![Sau trên High](after/desktop-bowl.webp)](after/desktop-bowl.webp) |
| Cảm ứng | [![Trước trên Low](before/mobile-bowl.webp)](before/mobile-bowl.webp) | [![Sau trên Low](after/mobile-bowl.webp)](after/mobile-bowl.webp) |

| Chế độ | 10h · Sau sửa | 21h · Sau sửa |
|---|---|---|
| Creative trên Low | [![Ban ngày](after/creative-day.webp)](after/creative-day.webp) | [![Buổi tối](after/creative-night.webp)](after/creative-night.webp) |

- Hướng tâm ngắm vào bầu kính từ (1,255, −9,05) m. Trước sửa không có mục tiêu. Sau sửa chọn được `trail-light`, dùng cùng công tắc với cột. Đã nhấp chuột giữa cảnh và chạm nút tương tác trên màn hình giả lập, kiểm trạng thái tắt và trả về Auto. Vùng chọn nằm cao 0,80–1,26 m, có khoảng đệm cho độ đung đưa, không đưa vào va chạm.
- [Chậu sát cửa](after/mobile-pot.webp) dùng bán kính thực 0,207 m cộng bán kính người chơi 0,32 m. Kiểm hướng đi xuyên tâm, cần ảo, lối sát bàn trà và đường ra cửa bằng kiểm thử di chuyển. Không chỉnh điều khiển, thuật toán di chuyển của NPC hoặc dữ liệu lưu.
- Trong cùng bản nháp Creative, đẩy nhanh chuyển trời bằng mẫu môi trường 10h và 21h. Đo 9 khung mỗi trạng thái. Mức sáng tự động của đèn lối mòn đi từ 0,00095 tới 0,99883 trên thang 0–1. Đồng hồ tương tác dừng tại 1,367 s, đèn đường đổi theo trời trong khi đèn hiên giữ tắt, đèn bến giữ bật thủ công. Kiểm thử đơn vị xác nhận mức sáng giữ nguyên khi tạm dừng và giảm về 0 khi trời sáng trở lại.

## Chi phí kết xuất

Mỗi ô ghi trước → sau và mức chênh nếu có. Lấy trung vị 5 khung sau 8 khung làm nóng, cả lượt phản chiếu nếu phát sinh. Đo thời gian từ đầu bước mô phỏng qua lần đọc đồng bộ một pixel, gồm cả chờ trình dựng hình. Heap JS dùng `performance.memory.usedJSHeapSize`, không ép gom rác.

| Cấu hình · Góc | Draw calls | Tam giác | ms/khung | Heap JS (MiB) |
|---|---:|---:|---:|---:|
| Desktop High · Ghế | 57 → 57 | 710 979 → 711 227 (+248) | 3388,7 → 3979,5 (+590,8) | 43,92 → 43,63 (−0,29) |
| Desktop High · Đèn | 34 → 35 (+1) | 620 853 → 620 903 (+50) | 1626,3 → 1894,9 (+268,6) | 43,790 → 43,793 (+0,003) |
| Mobile Low · Ghế | 65 → 65 | 673 315 → 673 395 (+80) | 1579,0 → 1352,8 (−226,2) | 40,24 → 40,41 (+0,17) |
| Mobile Low · Đèn | 33 → 34 (+1) | 552 675 → 552 725 (+50) | 1190,6 → 716,6 (−474,0) | 40,85 → 41,14 (+0,29) |

- Tại ghế, số lệnh vẽ giữ nguyên. Phần thường xuân tăng 248 tam giác trên High và 80 trên Low, gồm bốn lá và các đoạn thân bổ sung.
- Khi ngắm vào bầu đèn, khung chọn sẵn có hiện lên, thêm một lượt vẽ với 48 tam giác. Tổng số tam giác trung vị tăng 50 ở cả hai cấu hình. Các khung trong mẫu có biến động nhỏ về số tam giác và thời điểm phản chiếu.
- Mỗi cặp giữ nguyên số geometry, texture và chương trình shader. Mỗi lượt đo có một khung phản chiếu trong năm khung. Thời gian trung vị tăng ở hai góc High và giảm ở hai góc Low. Trên máy này riêng góc ghế High sau sửa đã dao động từ 2 651,6 đến 9 755,0 ms. Không thể quy thay đổi thời gian cho shader hoặc suy ra hiệu năng trên GPU thật từ các mẫu này.

Tách mã kính và phần đặc khi biên dịch shader. Kính Low dùng màu trời, viền phản chiếu và quầng sáng cục bộ, bỏ vòng lặp chiếu sáng trực tiếp trên từng điểm ảnh kính. Các phần cố định bỏ qua tính toán đung đưa và lửa. Giữ nguyên lớp kính một mặt với kiểm tra độ sâu, không thêm nguồn sáng hoặc bóng đổ. Không đo trực tiếp số lần tô chồng điểm ảnh.

## Phạm vi kiểm tra

Chromium headless 156.0.8078.79 trên Linux, ANGLE Mesa llvmpipe, DPR 1. Mobile mô phỏng màn hình ngang và cảm ứng. Dùng cùng công cụ quan sát tạm trên hai bản Vite, thời tiết cố định, seed môi trường 808, seed sự kiện 53, bước mô phỏng 1/30 s trong các cặp đo và tắt rung máy. Không đưa công cụ QA vào game.

T1/P0, một worker, bộ lọc `13.4`. Đã xem `--plan` cho từng tệp trước khi chạy.

```sh
npm run test:targeted -- --session pr52fix --workers 1 --suite tests/unit/graphics.test.ts --name "13.4"
npm run test:targeted -- --session pr52fix --workers 1 --suite tests/unit/fixtures.test.ts --name "13.4"
npm run test:targeted -- --session pr52fix --workers 1 --suite tests/unit/world.test.ts --name "13.4"
```

13 ca riêng biệt đạt, gồm 9 ca đồ họa và ánh sáng, 2 ca tương tác, 2 ca di chuyển. TypeScript và ESLint đạt trên 13 tệp mã thay đổi. Đã kiểm trực tiếp các góc trên bằng bản dựng Vite có công cụ quan sát tạm. Chỉ kiểm bốn thay đổi theo yêu cầu. Không chạy full suite, QA diện rộng hay benchmark toàn game.

Development Acceptance PARTIAL, Release Acceptance PARTIAL. Chờ duyệt hình ảnh trước khi cân nhắc merge. Khi kiểm tra trên thiết bị thật, cần đối chiếu độ rõ của kính Low và thử chạm khi đèn đung đưa. Hiệu năng GPU, VRAM, tải kéo dài và Android/iOS thật vẫn UNVERIFIED. Mẫu ngắn trên máy kết xuất phần mềm không dự báo FPS trên thiết bị.

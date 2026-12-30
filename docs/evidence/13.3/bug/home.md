# Bug về hiên từ đồng cỏ

[Bug vờn bướm](README.md) · CAT-01–03, NAT-03 · Gốc `80a7843` sau PR #50.

| Cấu hình | Qua cổng khi mưa | Trở về hiên |
|---|---|---|
| Desktop High | ![Bug qua cổng ở giây 4,23](desktop-gate.webp) | ![Bug cuộn mình nghỉ trên hiên](desktop-porch.webp) |
| Mobile Low giả lập | ![Qua cổng ở cùng vị trí](mobile-gate.webp) | ![Bug ngủ trên hiên sau khi trời tối](mobile-night.webp) |

## Tái hiện và sửa

Ở (−20,89 m, 16,29 m), Bug phải đi xa hiên trước khi có thể ra khỏi bãi. Trước khi sửa, A* ưu tiên các điểm sát hàng rào gần hiên và hết lượt tìm. Lượt `run-OVQBBo` ghi nhận 2 FAIL sau 45 giây, một khi mưa và một khi trời tối. Chỉ tính thêm cổng vẫn còn 4 FAIL ở `run-BV1hej`, kể cả khi bắt đầu ngay ngoài bãi. Khi tính cả hai khúc rẽ cạnh kho và trước hiên, các ca trên đạt 4/4 ở `run-ocio89`.

Ca gọi từ hiên vào bãi trước khi mưa cho thấy chiều đi cũng có thể bị chặn. Đã giữ FAIL `run-s7aZD1` và kiểm lại thành công ở `run-VYwW4N` sau khi tính đường qua cổng theo cả hai chiều. Tất cả mốc đều chỉ dùng để ước tính. Giữ nguyên kích thước hàng rào, giới hạn 640 lượt lấy nút, vận tốc và kiểm tra va chạm của Bug. Không thêm bước kết xuất.

## Quan sát trong game

Dùng bản dựng Vite riêng trên Chromium, Mesa llvmpipe. Ban đầu Bug ở trong bãi cùng ba con vật, người chơi ở (−20,3 m, 18,7 m). Mưa lúc 10 giờ 50, gió 2,8 m/s, seed 53. Đổi điểm quan sát để chụp cổng và hiên. Chỉ đặt vị trí ban đầu của Bug. CatAgent tự chọn và đi hết đường. Sau khi Bug nghỉ, đổi sang 21 giờ để kiểm tra chuyển sang ngủ. Ca ban đêm từ trong bãi được kiểm riêng bằng mô phỏng.

Hai cấu hình High 1024 × 576 và Low cảm ứng 844 × 390 ghi nhận cùng quỹ đạo ở 60 Hz. Bug qua cổng một lần tại (−28,18 m, 14 m) sau 4,22 giây. Sau 23,82 giây, Bug đã đi 45,62 m và nằm nghỉ đúng trên hiên tại (−1,65 m, 0,77 m). Mỗi bước dài tối đa 4,2 cm. Từng đoạn đều hợp lệ, khoảng cách nhỏ nhất đến người chơi là 1,40 m. Không có lỗi WebGL hay lỗi trang.

Tiếp tục từ lúc Bug ngủ trên hiên, chuyển sang ngày khô và gọi Bug từ trong bãi. Sau 24,35 giây Bug [đến chào](mobile-called.webp) cách người chơi 1,08 m. Khi mưa trở lại, Bug quay về đúng chỗ cũ. Hai lượt qua cổng theo hai chiều, không đổi trạng thái cửa nhà. Trên hai cấu hình, hành trình đầu khớp từng bước trong 2.486 bước và hành trình khứ hồi khớp trong 3.096 bước.

## Kiểm tra có lọc

27 ca riêng biệt đạt trong phiên `bughome`. Dùng từng bộ lọc dưới đây với cùng tệp, một worker. Các lượt trước được lưu riêng. TypeScript và ESLint đạt trên 13 tệp mã và kiểm thử thay đổi.

```bash
npm run test:targeted -- --session bughome --workers 1 --suite tests/unit/cat-navigation.test.ts --name "$filter" --reason "$reason"
```

| Bộ lọc | Lượt | Kết quả |
|---|---|---|
| Bug meadow | run-gM0dbs | 7/7 · Mưa, đêm, 12 điểm trên tuyến, đổi chỗ nằm, cổng có người hoặc bị chặn, gọi về và gọi đi rồi trú mưa |
| 13.1 porch | run-u3GTPY | 7/7 · Gọi, tránh đèn và tìm lại đường ở hiên |
| Bug butterfly | run-hlFDYg | 11/11 · Ưu tiên hoạt động, mất mục tiêu và Giảm chuyển động |
| 13.1 cat routes every outing | run-pibvYU | 1/1 · Lối đi cũ và địa hình cấm |
| 13.1 cat runs to greet | run-AD09tK | 1/1 · Đón chủ, nghỉ và ngủ |

Theo phạm vi chủ dự án yêu cầu, chỉ chạy targeted và QA liên quan. Không chạy full suite, full QA, changed, final, delta hay benchmark toàn game. Development Acceptance và Release Acceptance giữ PARTIAL. Hiệu năng thiết bị thật **UNVERIFIED**.

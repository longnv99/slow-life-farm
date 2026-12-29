# 11.7D · Bỏ viền focus trong game

29/12/2026 · `focus117d` · từ `3d7ba33` · T1/P0

Khi mở radio bằng E, nút × vẫn nhận lệnh bàn phím đầu tiên. Ở chế độ thường, nút giữ nguyên bóng và không có viền đậm bao quanh. Quy tắc chung áp dụng cho các điều khiển trong game, kể cả khi di chuyển bằng Tab. Các trạng thái rê chuột, nhấn và chọn giữ phản hồi riêng.

| [Trước ở 1366 × 768](desktop-fma-001.webp) | [Sau ở 1366 × 768](focus-desktop-radio.webp) |
|---|---|
| ![Nút đóng có viền đậm](desktop-fma-001.webp) | ![Nút đóng giữ bề mặt bình thường](focus-desktop-radio.webp) |

[Ảnh sau ở 844 × 390](focus-compact-radio.webp) dùng cùng phiên Chromium trên máy tính, thu hẹp khung nhìn. Ảnh trước lấy từ [lần kiểm bìa](covers.md). Chỉ so nút × vì vị trí con trỏ và cảnh nền giữa hai lần chụp khác nhau.

## Kiểm tra theo thay đổi

Dùng `npm run test:targeted -- --session focus117d --workers 1 --suite tests/browser/<tệp> --name "<bộ lọc>"`. Chromium 156 trên Cloud, Mesa llvmpipe. Các lượt đều qua kiểm tra tĩnh. Lượt đầu dựng bản production, các lượt sau dùng lại bản dựng đó.

| Lượt | Tệp | Bộ lọc | Kết quả | Thời gian |
|---|---|---|---|---|
| N5TgGn | lakeside.spec.ts | 11.7D action rings | 1 PASS, playlist thật, kịch bản tạm | 67,76 s |
| 5BzVdU | weather.spec.ts | 11.6A settings label and switch track | 1 PASS, công tắc tại ba kích thước | 31,70 s |
| BpD4x4 | lakeside.spec.ts | 11.7 first radio focus | 1 PASS, giả lập playlist rỗng | 56,05 s |
| I6aWcT | cozy-select.spec.ts | picker, dismissal, focus and committed quality | 3 DEFERRED_HARDWARE, chưa chạy trình duyệt | 3,41 s |
| VUn8mr | cozy-select.spec.ts | CozySelect 1366 | 1 PASS, bàn phím | 13,38 s |
| YIukA6 | cozy-select.spec.ts | CozySelect mobile | 2 PASS, cảm ứng mô phỏng dọc và ngang | 11,82 s |

- Với playlist thật, đi đến ghế cửa sổ, ngắm radio rồi nhấn E. Kiểm tra focus và bóng của nút × trước và sau khi dùng Tab. Kiểm tra nút ngẫu nhiên, bài đầu, âm lượng và hẹn tắt, rồi Tab từ hẹn tắt về nút ×. Lặp lại ở khung hẹp. Bật mô phỏng `forced-colors` thì viền bàn phím hiện, tắt thì viền biến mất. Dùng Enter đóng radio, kiểm tra nút trên thanh điều hướng và thanh công cụ.
- Hai ca hồi quy trong kho kiểm tra nút × khi mở bằng E và công tắc khi rê chuột, chuyển focus và nhấn Space. Công tắc giữ vùng bấm cao ít nhất 44 px và phần hiển thị cao 28 px.
- Bộ lọc gộp ba ca chọn chất lượng đồ họa vượt giới hạn hai ca trực tiếp trên Cloud. Hai lượt sau kiểm riêng bàn phím và cảm ứng, gồm Esc trả focus, giữ lựa chọn cũ khi hủy và xác nhận lựa chọn mới.

Cả 6 ca chạy riêng đều đạt. Khi dùng Tab trong chế độ thường, người chơi không còn viền báo nút đang nhận lệnh. Chưa kiểm trên thiết bị thật. Lượt kiểm gộp trên phần cứng vẫn hoãn. Chỉ kiểm các luồng liên quan theo yêu cầu, không chạy full test, changed, final, delta hoặc benchmark. Development và Release vẫn PARTIAL.

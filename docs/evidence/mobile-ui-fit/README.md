# D180 · Nhật ký cá và Cài đặt trên điện thoại

[So ảnh trên máy](review.html) · [Quyết định](../../DECISIONS.md#d180)

Ảnh Chromium từ build, mô phỏng iPhone khi trình duyệt chừa 844×290 cho game. Dữ liệu thử có bốn loài đã biết. Ảnh trước lấy trong Phase 16 trước khi sửa UI, cùng cách bố trí với main `d238097`. Hàng cuối đối chiếu chiều cao sau sửa.

| Trước | Sau |
|---|---|
| ![Tên chạm hàng kế](before-book.webp) | ![Hình bên trái và tên bên phải](after-book.webp) |
| ![Nhãn nút xuống ba dòng](before-graphics.webp) | ![Nhãn một dòng và ô chọn gọn](after-graphics.webp) |
| ![Liên kết xuống dòng](before-general.webp) | ![Liên kết vừa chữ](after-general.webp) |

| 568×268 | 844×390 |
|---|---|
| ![Thẻ hẹp](compact.webp) | ![Thẻ cao](tall.webp) |

## Kết quả

- Tên bốn cá tràn 11,5 px dưới thẻ cao 54 px. Thử thu nhỏ minh họa làm khó thấy chi tiết. Chuyển sang bố cục ngang trên màn hình thấp cho khoảng trống 18,6 px dưới nhãn một dòng ở 844×290. Khi đủ chỗ vẫn giữ ảnh trên tên. Không đổi danh sách, thứ tự, cuộn hoặc dữ liệu cá.
- Hai nút **Chơi từ Màn hình chính** và **Liên kết nông trại** co theo chữ. Nền ô chọn từ 44 xuống 32 px, vùng chạm 44 px gồm hai mép. Giữ select HTML và dùng dấu lên/xuống cố định cho cả bảng chọn hệ thống và danh sách nổi.
- Phiên `mobileFit` một worker, bảy ca Chromium liên quan đạt. `Fish journal` kiểm 29 tên, một thẻ chưa biết, xem chi tiết và quay lại. `UI-01 compact` kiểm 844×290, 568×268 và thay đổi kích thước. Bốn ca `cozy-select.spec.ts` kiểm cảm ứng, chọn, đóng, focus, bàn phím desktop, tiếng Đức và điều khiển sát cạnh. Xem thêm ảnh tiếng Việt, Đức và Pháp ở 568×268.
- Giữ FAIL đầu `run-vNrpyF` khi đợi ảnh Album 10 giây trong lúc chụp cảnh 3D song song. Chạy riêng `run-v8eo8h` với cùng timeout và điều kiện kiểm tra đạt. Lượt chọn rộng bốn ca select bị hoãn trước khi mở trình duyệt, đã kiểm từng nhóm đích. Typecheck, lint phần sửa, build và kiểm tra diff đạt. Chỉ QA phần ảnh hưởng. Chưa kiểm iOS thật, P1 porch DEFERRED_HARDWARE do SwiftShader.
- Máy chủ tĩnh, menu 1.717.984 → 1.721.241 B tài nguyên, toàn dist 74.007.393 → 74.010.650 B. Cả hai tăng 3.257 B. So pixel desktop 1366×768 ở menu và Cài đặt chung, mobile 844×390 ở menu và Game Mode đều có 0 pixel khác. Không suy diễn tốc độ trên phần cứng.

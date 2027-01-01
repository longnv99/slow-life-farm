# Phase 16 · Cloud Save

[So ảnh](review.html) · [Clip liên kết và xác nhận](link.mp4) · [Cách dùng và giới hạn](../../../phases/16-cloud-save.md)

| Trước · fde35e0 | Sau · D179 |
|---|---|
| ![Chuyển bằng tệp](before.webp) | ![Có thêm liên kết](after.webp) |
| ![Tạo mã](code.webp) | ![Nhập mã](input.webp) |
| ![Hai tiến trình khác nhau](conflict.webp) | ![Trước khi thay thế](confirm.webp) |
| ![Đồng bộ](sync.webp) | ![Trạng thái sau khi quay lại](home.webp) |

Chromium trên build, hai hồ sơ độc lập mô phỏng Safari và ứng dụng iPhone. Game Mode 844×390, luồng liên kết 844×290. Mã trong ảnh chỉ hoạt động một lần với dữ liệu thử cục bộ, đã dùng. Clip lấy từ phía nhận. So pixel menu khi chưa liên kết ở 844×390 và 1366×768 đều có 0 pixel khác.

## Kiểm tra theo phạm vi

- CLOUD-01–03 · Bốn ca Chromium trong `tests/browser/cloud.spec.ts` dùng API thật và kho nhớ thay Blob. Hai chiều 781 → 622 xu sau mất mạng, hai kho có sẵn 305/781 xu, phân nhánh 260/438 xu, từ chối ghi 409 khi đã có bản dự phòng 511 xu và ngắt liên kết. Cả hai hướng lựa chọn đều xác nhận trước khi thay thế. Thử riêng trong cảnh 3D với **Lưu ngay** rồi mở Nhật ký, phiên bản máy, đám mây và lần ghi đã nhận đều từ 1 lên 2.
- CLOUD-04 · Năm ca Chromium liên quan qua `PWA SAVE-04`, `REL-01 SAVE-04 export` và `PWA UI-04` đạt. Kiểm tra mở lại khi ngoại tuyến, quyền toàn màn hình, cài đặt, desktop và chuyển JSON. Đạt kiểm tra 11 ngôn ngữ, typecheck, lint phần sửa, build và ca chọn suite Phase 16.
- `node --test tests/cloud-api.test.mjs` đạt 6/6, gồm mã hết hạn, đua nhận mã, ghi cạnh tranh, thu hồi, giới hạn, kiểm tra đầu vào và ETag. Trên Vercel Preview đầu tiên, nhận mã bị 409 do tải Brotli trả ETag yếu. Đã yêu cầu identity, từ chối ETag yếu và kiểm lại trên Preview 3849c71 với private Blob. Tạo và nhận 200, dùng lại 404, ghi mới 438 xu thành công, ghi theo bản cũ nhận lại 438, ngắt cả hai 200, token cũ 401. Đã gỡ dữ liệu thử.
- Rà ảnh phát hiện nút trạng thái bị ép thành hình tròn ở menu thấp. Đã sửa độ ưu tiên CSS và chụp lại. Tách lỗi thẻ cá và Cài đặt theo yêu cầu UI tiếp theo.

| Build trên máy chủ tĩnh cục bộ | fde35e0 | D179 | Chênh lệch |
|---|---:|---:|---:|
| Toàn bộ dist, B | 73.950.349 | 74.007.393 | +57.044 |
| Tài nguyên menu, B | 1.698.445 | 1.717.984 | +19.539 |
| Yêu cầu Cloud trước liên kết | 0 | 0 | 0 |

Tổng encodedBodySize tài nguyên ở menu trước khi nhấn nút, không nén HTTP. Phiên `phase16` chạy từng bộ lọc với một worker, 0 lỗi runner. Chỉ QA phần thay đổi theo yêu cầu, không chạy T3 toàn dự án. P1 porch DEFERRED_HARDWARE trên SwiftShader. Không suy ra RAM hoặc FPS thiết bị thật. Development đạt trong phạm vi, Release PARTIAL cho vòng đời ứng dụng trên iOS thật.

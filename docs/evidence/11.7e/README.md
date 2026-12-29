# 11.7E · A little world for Zuly

[Clip viết tay và mở thư trên điện thoại ngang, 6,4 giây](signature.mp4) · [Quyết định D160](../../DECISIONS.md#d160) · [Nguồn phông chữ và hình](../../ASSET_MANIFEST.md)

| Thiết bị | Đóng thư | Mở thư |
|---|---|---|
| Desktop 1366 × 768 | ![Chữ ký ở góc phải](desktop-closed.webp) | ![Thư gửi Zuly trên desktop](desktop-open.webp) |
| Điện thoại ngang 844 × 390 | ![Chữ ký trên điện thoại](mobile-closed.webp) | ![Thư gửi Zuly trên điện thoại](mobile-open.webp) |

Ảnh từ bản production, Chromium 156.0.8078.79 trên Cloud, DPR 1, giao diện tiếng Việt, dữ liệu thử có bản lưu. Bốn tệp WebP giữ nguyên từng pixel của ảnh chụp PNG. Clip dùng phiên chưa có bản lưu. Điện thoại được mô phỏng bằng Playwright 1.66.0.

## Kết quả trong phạm vi Main Menu

- **UI-02 · U01**. So với bản dựng từ `c9ff83b`, vị trí và kích thước tiêu đề, bảng menu, bốn nút và nút ngôn ngữ giữ nguyên ở cả hai kích thước chụp. So với HTML đã duyệt, khung chữ ký và thư trùng nhau. Khác biệt ảnh đóng thư nằm trong biểu tượng ngôn ngữ hiện có. Ảnh mở còn chênh lệch nhỏ ở nét dấu bưu điện và phần nền mờ.
- Đối chiếu 16 nét SVG trên hai chữ ký, kể cả nhánh lá và tim. Đường vẽ, độ dày, độ trễ, thời lượng và đường cong chuyển động khớp mẫu. Đã sửa tỷ lệ hoa do kiểu biểu tượng dùng chung ép ảnh thành hình vuông, sau đó giữ bóng nhẹ của giao diện cảm ứng như mẫu.
- Nhấn chữ ký hoặc dùng Tab và Enter để mở. Đóng bằng X, Esc hoặc nhấn ngoài. Bấm trong thư không đóng. Tab đi được từ Giới thiệu đến ngôn ngữ và chữ ký, ở trong thư khi mở và trả focus về chữ ký khi đóng bằng bàn phím. Nhấn nền trên nút Tiếp tục không vào game. So sánh bản lưu trước và sau không thấy thay đổi.
- **UI-04 · UX-06 · U07**. Thử cảm ứng 844 × 390, 667 × 375, 568 × 320, giảm chuyển động và xoay dọc rồi về ngang khi mở thư. Kiểm thêm bố cục ở 27 kích thước, không tràn ngang hay đè nút menu. Với khung rất thấp như 568 × 245 có thể cuộn thư, mở lại từ đầu. Mô phỏng vùng an toàn hai bên 47 px và dưới 21 px với giao diện Nhật, thư giữ nguyên nội dung. Vào Giới thiệu rồi quay lại không còn hộp thư mở.

## Kiểm thử targeted T1/P0

29/12/2026 · Base `c9ff83b` · Chromium SwiftShader · 1 worker. Lệnh cho từng bộ lọc trong bảng, thêm `--reason` ở các lượt sau để ghi lý do chạy lại.

```sh
npm run test:targeted -- --session zuly117e --workers 1 --suite tests/browser/scene.spec.ts --name "11.7E"
npm run test:report -- --session zuly117e
```

| Lượt | Bộ lọc | Kết quả | Thời gian |
|---|---|---|---|
| byPeZj | 11.7E | 2 PASS trước khi chỉnh ảnh hoa và cửa sổ hẹp | 23,60 s |
| jBodAc | 11.7E | FAIL khi khởi động Vite. Chưa vào ca trình duyệt do khóa cũ của PID 3439. | 12,27 s |
| vFLQWr | 11.7E | 2 PASS sau khi xác minh tiến trình đã dừng, cổng 4173 trống và lưu riêng tệp khóa. Có thêm kiểm tra nhịp viết và nhấn trên Tiếp tục. | 16,99 s |
| VeJ6lC | 11.7E mobile landscape | 1 PASS sau khi chỉnh riêng bóng hoa trên mobile. Chụp lại cả hai kích thước từ bản này. | 18,63 s |

ESLint và chẩn đoán TypeScript đạt trên bốn tệp TS/TSX đã đổi. Bản production cuối dùng `index-BdbKdX-O.js` và `index-CU3Aqzt8.css`. Chỉ kiểm phần thay đổi theo yêu cầu, không chạy changed, final, delta, full suite hoặc benchmark.

| Chi phí trên cùng máy | Trước | Sau |
|---|---:|---:|
| Tổng dung lượng tệp trong dist | 68.723.235 B | 68.755.097 B |
| Caveat WOFF | 0 B | 13.312 B |
| Thư viện bổ sung | 0 | 0 |

Không có vòng lặp JavaScript cho hiệu ứng. Hộp thoại chỉ có mặt khi menu chính hoạt động. Không đưa ảnh QA, clip hay HTML mẫu vào dist.

**Development Acceptance** · Đủ điều kiện review cho 11.7E. **Release Acceptance** · PARTIAL. Chrome Android và Safari iOS thật còn UNVERIFIED theo [hồ sơ thiết bị](../../KNOWN_ISSUES.md).

# PR #38 · Góc ngồi mặc định trên điện thoại dọc

Khi ngồi ở ghế cửa sổ, màn hình dọc cắt gần hết radio và một phần tách trà vì camera dùng chung hướng với màn hình ngang. D157 xoay góc nhìn về phía khay và mở trường nhìn dọc tới tối đa 90°. Vị trí mắt giữ ở x = −0,65 m và z = 2,84 m, cao 1,32 m so với sàn. Cả hai ảnh sau đều chụp khi nút **Ngắm hồ** đang tắt.

[Thanh so sánh ảnh](review.html#portrait) · [Tư thế trên ghế](seat.md)

| 390 × 844 · Trước | 390 × 844 · Sau |
|---|---|
| ![Radio bị cắt, chỉ thấy mép bên trái](portrait-390-before.webp) | ![Thấy cả vỏ máy, núm vặn, tách và đĩa lót](portrait-390-after.webp) |

| 360 × 800 · Trước | 360 × 800 · Sau |
|---|---|
| ![Radio và tách khuất bên phải](portrait-360-before.webp) | ![Cả radio và tách nằm trong khung dọc](portrait-360-after.webp) |

Ảnh trước từ `044aa05`. Cùng bản đồ, góc ban đầu, V5 Low, Chromium mô phỏng cảm ứng trên WebGL 2 phần mềm. Dùng bản dựng Vite production, đặt vị trí đứng tại x = −0,84 m, z = 4,15 m, chọn ghế bằng phím E rồi chờ ngồi hẳn. Không kéo chỉnh góc. Chụp khung đầy đủ có HUD ở cả hai kích thước.

## Kiểm tra riêng camera

- `iDuwUk` · 9 ca đạt. Chiếu các góc vỏ radio, viền núm vặn, miệng tách, quai và đĩa lót vào khung dọc ở FOV đầu vào 65°, 70° và 90°. Kiểm cả hướng đang nhìn khi xoay liên tục, khung hình kéo dài, góc ngang, desktop và ống kính Ngắm hồ.
- `Tn0dPm` · 1 ca Chromium đạt. Đi từ giường tới cửa sổ, chạm ngồi ở 720 × 400 rồi xoay qua 390 × 844, 360 × 800 và về 720 × 400. Đọc ma trận camera thực tế để đối chiếu tọa độ, hướng ngang và dọc sau khi xoay về.
- Khi xem lại chuyển động, góc mặc định trở về đúng hướng ban đầu sau khi xoay. Chỉ nội suy phần bù góc theo tỷ lệ màn hình, không cộng dồn vào thao tác kéo của người chơi. Không phát sinh lượt vẽ, tài nguyên hay bộ lắng nghe sự kiện xoay mới. Chưa đo độ mượt trên điện thoại thật.

```sh
npm run test:targeted -- --session portrait117 --workers 1 --suite tests/unit/lakeside.test.ts --name "11.7 window lens" --reason "Verify default portrait case and tea bounds, rotation continuity, landscape and lake lens isolation"
npm run test:targeted -- --session portrait117 --workers 1 --suite tests/browser/lakeside.spec.ts --name "11.7 portrait seat" --reason "Check real default seat matrices and the return to landscape through both phone sizes"
```

Chỉ kiểm camera theo phạm vi chủ dự án giao cho cả nghiệm thu. Giữ nguyên ngưỡng và các mục PARTIAL. Không chạy toàn bộ unit, E2E, D108 diện rộng hoặc benchmark.

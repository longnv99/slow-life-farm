# Ba mẫu cá Blender trong Slow Life

[So sánh từng cặp ảnh](review.html) · [Tạo lại lưới và hai atlas](../../../ASSET_MANIFEST.md#d172--bể-thủy-sinh-c-và-cá) · [Dữ liệu từng khung](frames.json) · [Lần chỉnh bể trước](../reef/README.md)

So với [4e1d184](https://github.com/longnv99/slow-life-farm/commit/4e1d184332821bbf3cde5944ec5131bc5ab371b4) của PR #56. Ba dáng, năm biến thể đã chuyển sang lưới Blender. 85 biến thể còn lại giữ lưới cũ. Không thay bảng câu, số đo cá thể, sức chứa, save hoặc UI.

## Trong game

Ảnh từ hai bản production của Vite trên Chromium 156, DPR 1, môi trường V2 giờ 10:00. Dùng thế giới kiểm thử có cá thể và lượt bắt hợp lệ. Hai bản dùng chung số đo, camera và cỡ dễ ngắm. Cá trong bể tự bơi. Cột cuối thay đèn bể và giữ nguyên giờ trong game.

| Khung hình | Trước | Sau | Sau với đèn đêm |
|---|---|---|---|
| Betta đuôi tưa ngọc 6,4 cm | [Trên tay](before-17.8.webp) | [Trên tay](after-17.8.webp) | |
| Shubunkin đốm 11,8 cm | [Trên tay](before-10.5.webp) | [Trên tay](after-10.5.webp) | |
| Neon thường 3,5 cm | [Trên tay](before-07.1.webp) | [Trên tay](after-07.1.webp) | |
| Desktop High 1280 × 720, 1 Shubunkin và 6 neon | [56 điểm](before-display.webp) | [56 điểm](after-display.webp) | [7 con](night-display.webp) |
| Mobile Low 844 × 390, 20 neon | [98 điểm](before-low-twenty.webp) | [98 điểm](after-low-twenty.webp) | [20 con](night-low-twenty.webp) |

## Cận cảnh

Dùng bộ dựng đàn cá của từng bản, đặt riêng một cá thể trên nền trong suốt. Giữ cố định camera, ánh sáng, nhịp bơi và kích thước ảnh 780 × 490. Các ảnh này giúp quan sát dáng và màu. Trong game ở khung nhìn xa, tia vây và vảy nhỏ hơn một điểm ảnh sẽ khó thấy.

| Mẫu | Trước | Sau |
|---|---|---|
| 17.8 · Vây tách tia, viền đỏ trên vây bụng | ![Betta trước](before-17.8-detail.webp) | ![Betta sau](after-17.8-detail.webp) |
| 10.5 · Thân thuôn, đuôi đơn chẻ và mảng màu bất quy tắc | ![Shubunkin trước](before-10.5-detail.webp) | ![Shubunkin sau](after-10.5-detail.webp) |
| 07.1 · Sọc xanh cong theo thân, đỏ nửa sau và vây mỡ | ![Neon trước](before-07.1-detail.webp) | ![Neon sau](after-07.1-detail.webp) |
| 07.2 · Vàng | ![Vàng trước](before-07.2-detail.webp) | ![Vàng sau](after-07.2-detail.webp) |
| 07.3 · Đầu kim cương | ![Kim cương trước](before-07.3-detail.webp) | ![Kim cương sau](after-07.3-detail.webp) |

| Dáng | Tam giác High | Tam giác Low | Đỉnh Low | Ảnh Low |
|---|---:|---:|---:|---|
| Betta 17.8 | 2.518 → 2.244 | 406 → 363 | 301 → 354 | [Trước](before-17.8-low.webp) · [Sau](after-17.8-low.webp) |
| Shubunkin 10.5 | 2.530 → 2.242 | 386 → 370 | 292 → 263 | [Trước](before-10.5-low.webp) · [Sau](after-10.5-low.webp) |
| Neon 07.1–07.3 | 2.098 → 1.984 | 354 → 346 | 265 → 267 | [Trước](before-07.1-low.webp) · [Sau](after-07.1-low.webp) |

## Bể đủ 20 con

Save 20 neon 07.1 và 07.2. Cùng cảnh, preset Low, cảm ứng giả lập 844 × 390. Đo WebGL 2 bằng SwiftShader trên CPU Linux. Mỗi ô là **FPS trung bình / p95 thời gian khung hình (ms) / trung vị lượt vẽ WebGL toàn cảnh**. Bỏ 4 khung đầu rồi ghi 12 khoảng liên tiếp cho mỗi góc, nên p95 theo hạng gần nhất là mẫu chậm nhất. Mỗi góc chỉ đo một lượt trên mỗi bản. Chênh lệch thời gian nhỏ có thể do tải Cloud.

| Góc | Trước | Sau |
|---|---:|---:|
| Đứng gần | 0,83 / 1.509 / 56 | 0,86 / 1.360 / 56 |
| Đi ngang | 0,75 / 1.538 / 100 | 0,79 / 1.410 / 100 |
| Quay lưng | 0,74 / 1.752 / 66 | 0,75 / 1.566 / 66 |
| Ngắm | 1,00 / 1.066 / 50 | 1,00 / 1.032 / 50 |

- Riêng đàn Low có 7.080 → 6.920 tam giác, 5.300 → 5.340 đỉnh. Bộ đệm thuộc tính và chỉ mục tăng từ 323.380 lên 324.540 byte. Tính theo 13 float32 và một byte mã cá mỗi đỉnh, hai byte mỗi chỉ mục. Chưa tính phần quản lý của trình điều khiển.
- Tách riêng bể bằng `aquariumView` và `renderer.info` khi ngắm. Low 17.539 → 17.379 tam giác và High 73.011 → 70.731. Ba lượt vẽ gồm cảnh bể, kính và đàn cá. Hai texture. Dừng cập nhật khi bể bị che và khi tab ẩn. Lưới chỉ được giải mã lúc cần mức chi tiết đó cho một dạng trong đàn.
- Thêm một tệp tải cùng cảnh, 138.868 byte. Hai atlas cùng kích thước cũ, tổng tăng 772 byte. Đã kiểm tệp mới trong danh sách cache offline của bản production. Bản .blend và các công cụ tạo hình nằm ngoài gói chạy.
- Chưa xác nhận FPS, nhiệt, thời lượng pin, mạng di động hoặc cảm ứng trên máy thật. Thử trên Android và iOS trước khi phát hành, cùng save, Low và tự động, qua bốn góc trên. Kiểm thêm lúc chuyển gần/xa, chạm trúng từng cá thể và độ rõ của vây. Chi phí của bể 20 neon không đại diện cho mọi tổ hợp cá.

## Kiểm tra có lọc

Phiên `finblend`, T1/P0, 6 ca đạt qua 2 lượt trong 11,8 giây theo báo cáo. Phạm vi gồm lưới, UV, chuyển mức chi tiết, chọn cá theo UID, dừng khi khuất, giải phóng bộ đệm, chuyển động và chuẩn bị cá trên tay. Đã kiểm bản production riêng bằng Playwright. Khi rà ảnh thấy thay save trực tiếp trong hộp thoại đứng hình làm thẻ đổi trước mô hình. Đã bỏ cặp ảnh sai, chụp Shubunkin trong lượt mới và thả cá trước khi chụp neon. Kiểm lại mô hình trên tay, thẻ và ảnh đại diện khớp nhau.

```sh
npm run build -- --outDir /workspace/scratch/sculpt-after
npm run typecheck
node_modules/.bin/eslint src/render/{Lake.tsx,hands.ts,landingRig.ts,aquatics/{sculpt,shoal,aquarium}.ts} tests/unit/graphics.test.ts tools/aquatics/{scales,portraits,studio/markings}.mjs --max-warnings 0
npm run test:targeted -- --session finblend --workers 1 --suite tests/unit/graphics.test.ts --name "Fishing Overhaul meshes"
npm run test:targeted -- --session finblend --workers 1 --suite tests/unit/graphics.test.ts --name "prepares a single hidden specimen"
npm run test:report -- --session finblend
```

Chỉ kiểm thay đổi trực tiếp theo yêu cầu. Không chạy hồi quy đầy đủ hoặc benchmark diện rộng. Development Acceptance và Release Acceptance giữ PARTIAL. GPU thật UNVERIFIED.

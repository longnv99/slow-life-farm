# 85 biến thể cá chuyển sang Blender

[Chọn biến thể để so sánh](review.html) · [Dữ liệu từng khung](frames.json) · [Chi phí từng dạng và save đối chứng](geometry.json) · [Dựng và xuất lại](../../../ASSET_MANIFEST.md#d172--bể-thủy-sinh-c-và-cá)

Mốc trước là [0e8c9b2](https://github.com/longnv99/slow-life-farm/commit/0e8c9b2455a6f81945b2f56cde42f64435e409f7) trên PR #56, đã có ba mẫu Blender dùng cho năm biến thể. Giữ các mẫu đó. Chuyển 85 dạng khác sang Blender và bỏ đường dựng lưới cá cũ. Cả 30 loài và 90 dạng dùng cùng nguồn cho bể, cá trên tay và ảnh trong nhật ký, túi đồ, kho và màn hình quản lý. Giữ các giới hạn loài và sức chứa. Không sửa dữ liệu lưu, cơ chế câu, giao dịch hoặc giao diện game.

## Ảnh từ game

Ảnh chụp trực tiếp từ bản production trước và sau trong Chromium 156. Mỗi cặp dùng cùng save kiểm thử, góc nhìn, giờ 10:00 trong V2 và Cỡ dễ ngắm. Đèn đêm là tùy chọn đèn của bể. Vị trí từng con có thể khác do cá vẫn bơi. Save được tạo bằng các hàm khởi tạo, ghi sổ, chuyển cá và kiểm tra dữ liệu của game.

| Cảnh | Trước | Sau |
|---|---|---|
| Mobile Low 844 × 390, 20 con, 89,1 điểm | [Ngày](before-low-twenty.webp) · [Đèn đêm](before-night-twenty.webp) | [Ngày](after-low-twenty.webp) · [Đèn đêm](after-night-twenty.webp) |
| Desktop High 1280 × 720, 8 con, 78 điểm | [Ngày](before-display.webp) · [Đèn đêm](before-night-display.webp) | [Ngày](after-display.webp) · [Đèn đêm](after-night-display.webp) |
| Cá thần tiên 18.2, 9 cm, 14,7 g | [Khi bắt được](before-18.2.webp) | [Khi bắt được](after-18.2.webp) |

### Cận cảnh

Hai cột lần lượt là trước và sau. Hàng trên là High, hàng dưới là Low. Dùng chính bộ dựng đàn của mỗi phiên bản, đặt riêng một cá thể trên nền trong suốt. Giữ cùng góc máy, ánh sáng, nhịp bơi và khung 780 × 490 cho từng cặp. Ảnh cận cảnh cho thấy cả các chi tiết nhỏ hơn một điểm ảnh trong bể ở xa.

| Koi Showa | Bảy màu da rắn vàng |
|---|---|
| ![Koi](09.4.webp) | ![Bảy màu](01.3.webp) |
| **Cá vàng Oranda** | **Cá đĩa đỏ vân trắng** |
| ![Oranda](10.3.webp) | ![Cá đĩa](24.4.webp) |
| **Cá đuối mắt công** | **Cá rồng Huyết long** |
| ![Đuối](28.1.webp) | ![Rồng](29.3.webp) |

## Mobile Low với 20 biến thể mới

Khác với bể toàn neon trong [bản thử](../blender/README.md), ở đây so sánh cùng một nhóm 20 cá thuộc 10 loài, gồm cả cá thủy tinh, cá có râu, vây dài và các dạng dùng chung hình học. [Danh sách có chiều dài và cân nặng](geometry.json). Một lượt vẽ cho cả đàn. Ba lượt cho tủ và thủy cảnh, mặt kính và đàn cá khi ngắm. Hai texture. Thử riêng bằng `aquariumView` và `renderer.info` ở cả hai mức. Đàn dừng cập nhật khi khuất hoặc khi ẩn tab.

| Chi phí khi ngắm | Trước | Sau |
|---|---:|---:|
| Tam giác của đàn Low | 7.344 | 5.719 |
| Đỉnh của đàn Low | 5.486 | 4.427 |
| Bộ đệm đỉnh và chỉ mục Low | 334.822 B | 268.945 B |
| Tam giác toàn bể Low | 17.803 | 16.178 |
| Tam giác của đàn High | 43.352 | 33.469 |
| Tam giác toàn bể High | 74.403 | 64.520 |

Giảm 22,1% tam giác và 19,7% dung lượng bộ đệm của đàn Low. Số byte tính từ 13 float32 và 1 byte mã cá mỗi đỉnh, cộng 2 byte mỗi chỉ mục, chưa tính quản lý của trình điều khiển. Cả 85 dạng mới dùng ít tam giác hơn bản trước ở cả hai mức. Mỗi dạng mới dùng 268–338 tam giác trên Low và 1.502–2.150 trên High.

### Khung hình toàn cảnh

Mỗi ô ghi **FPS trung bình / p95 thời gian khung hình (ms) / trung vị lượt vẽ WebGL của cả cảnh**. Chromium 156 trên Linux, WebGL 2 qua SwiftShader trên CPU, DPR 1, cảm ứng giả lập 844 × 390. Bỏ bốn khung làm nóng, lấy 12 khoảng khung hình liên tiếp ở mỗi góc. Với cỡ mẫu này p95 là mẫu chậm nhất. Không có phép đo nhiệt độ, pin hoặc FPS GPU di động thật.

| Góc | Trước | Sau |
|---|---:|---:|
| Đứng gần | 0,84 / 1.488 / 56 | 0,83 / 1.423 / 56 |
| Đi ngang | 0,72 / 1.471 / 100 | 0,77 / 1.380 / 100 |
| Quay lưng | 0,74 / 1.564 / 66 | 0,74 / 1.567 / 66 |
| Ngắm | 0,95 / 1.183 / 50 | 1,00 / 1.061 / 50 |

Lượt vẽ trung vị giữ nguyên cả bốn góc. Ở gần, FPS mẫu giảm 0,01. Khi quay lưng, p95 tăng 3 ms. Khác biệt giữa hai lần đo ngắn có thể do tải Cloud. Chưa thể suy ra thay đổi FPS trên điện thoại.

### Dung lượng và thời gian tải

Bản nguồn Blender có ảnh màu nhúng và 180 đối tượng riêng. Mở lại, xuất lại và so khớp từng byte với tệp trong bản dựng. 47 dáng dùng 94 khối dữ liệu sau khi gộp bản ghi giống nhau. Một yêu cầu tải lưới như trước. Cả tệp được tải lúc vào cảnh. Chỉ giải nén mức đang cần và mỗi dáng một lần khi ghép đàn. Không giải nén từng khung hình. Không thêm gói npm.

| Tệp trong bản dựng | Trước (byte) | Sau (byte) |
|---|---:|---:|
| sculpt.bin | 138.868 | 519.153 |
| scales.webp | 453.638 | 353.248 |
| portraits.webp | 307.446 | 292.424 |
| cove.bin | 637.612 | 637.612 |
| Tổng tài nguyên cá và bể | 1.537.564 | 1.802.437 |

Tăng 264.873 byte trước nén HTTP. Mã JS của cảnh Lake giảm từ 1.001.876 xuống 999.205 byte. Vite vẫn cảnh báo kích thước một số gói trên 500 kB. Chưa đo tải lạnh qua mạng di động.

## QA có lọc

Phiên `finallod` T1/P0, ba lượt, 10 ca đạt trong 14,07 giây theo báo cáo. Gồm lưới và UV của cả 90 dạng, bể hỗn hợp 20 cá, tái dùng lưới, đổi mức chi tiết, chọn cá, ẩn bể, giải phóng bộ đệm và luồng bắt, thả, giữ, ghi thất bại. Thực hiện riêng việc đối chiếu hình và chẩn đoán ở trên bằng Playwright. Không chạy full regression hoặc benchmark diện rộng theo yêu cầu.

```sh
npm run build -- --outDir /workspace/scratch/school-after
npm run typecheck
node_modules/.bin/eslint src/render/{Lake.tsx,aquatics/{sculpt,shoal,aquarium}.ts} tests/unit/{graphics,fishing}.test.ts tools/aquatics/{scales,portraits,studio/*}.mjs --max-warnings 0
npm run test:targeted -- --session finallod --workers 1 --suite tests/unit/graphics.test.ts --name "Fishing Overhaul meshes"
npm run test:targeted -- --session finallod --workers 1 --suite tests/unit/graphics.test.ts --name "prepares a single hidden specimen"
npm run test:targeted -- --session finallod --workers 1 --suite tests/unit/fishing.test.ts --name "PB-05B C11–13 same seed"
npm run test:report -- --session finallod
```

Khi tự rà đã khép mặt cắt ở gốc đuôi, gộp đỉnh trùng ở mắt và đầu, chỉnh phần đầu cá vàng tránh che mắt, làm mềm râu và giảm số cạnh trên đĩa cá đuối. Đã kiểm lại hai mức chi tiết. Sửa hai biến thừa mà ESLint phát hiện, kiểm lại đạt. Lần chụp đèn đêm đầu tiên lỗi biến ngoài phạm vi sau khi ghi đủ bốn góc. Đã sửa công cụ và chụp riêng ảnh còn thiếu. Trình chụp cận cảnh thiếu import khi khởi tạo, đã bổ sung và kiểm lại cả danh mục.

Development Acceptance và Release Acceptance giữ PARTIAL. GPU thật UNVERIFIED. Trước khi phát hành cần kiểm trên Android và iOS cùng bể 20 con, chú ý khi đổi mức chi tiết, chọn cá chồng nhau, nhiệt, pin và mạng di động. Râu và tia vây được giản lược trên Low. Chi phí của bể này không đại diện mọi tổ hợp.

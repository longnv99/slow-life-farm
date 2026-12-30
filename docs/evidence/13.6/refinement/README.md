# PR #54 · So lại bốn ảnh mẫu gỗ và biển hiệu

[Thư viện trước và sau](review.html) · [Góc máy, bộ đếm và SHA-256](cost.json) · [Phạm vi](../../../../phases/13.6-rustic-wood-signage.md) · [Lượt đầu](../README.md)

Dùng `main` tại `3fb9e9a` sau PR #53 cho cột trước. Cột sau là mã `d97825c` đã tinh chỉnh theo ZIP của chủ dự án. Để dùng thanh so sánh, tải thư mục `docs/evidence/13.6` gồm cả ảnh ở thư mục mẹ rồi mở `refinement/review.html`.

## Đối chiếu trực quan

Bốn góc dưới dùng ánh sáng V4 lúc 18h05 để gần ảnh mẫu. Đã giữ thời gian, camera, preset và FOV của mỗi cặp. Khác biệt dễ thấy nhất còn lại là ánh sáng của game tối hơn mẫu, đặc biệt mặt biển bên bờ. Không thay đèn, hoa, vị trí biển, vật nuôi hoặc góc chơi mặc định để dựng lại bố cục.

| Main sau PR #53 | Bản sau rà soát |
|---|---|
| ![01 nhìn về nhà trước](before/desktop-dusk-home.webp) | ![01 đầu cột vát và hai vòng dây](after/desktop-dusk-home.webp) |
| ![02 biển xanh trước](before/desktop-dusk-landing.webp) | ![02 biển bến và cá nhảy](after/desktop-dusk-landing.webp) |
| ![03 tay vịn trước](before/desktop-dusk-steps.webp) | ![03 lan can sáng, đinh đồng và mũ cột](after/desktop-dusk-steps.webp) |
| ![04 sân gà trước](before/desktop-dusk-corner.webp) | ![04 đầu cột, đai sắt và chốt](after/desktop-dusk-corner.webp) |

- **01 · WOOD-02**. Bản đầu có nắp phẳng, ba vòng thừng sẫm, đinh hình thoi và đường đổi màu thẳng. Đã vát 36 mm trên cùng, hạ đai sắt, đổi đầu đinh tròn, thu còn hai vòng so le, làm sáng dây và siết bước xoắn. Giữ 25 ván, sáu chân cột và điểm đặt đèn. [Cận nút](after/mobile-day-knot.webp) và [chân cột sát nước](after/mobile-day-waterline.webp) trên Low. Góc thứ hai dùng camera kỹ thuật Y = 0,22 m. Vết ẩm dựa theo vân và mực hồ trung bình, không dao động theo sóng. Thấy chuyển màu sẫm dần trên một thân liền.
- **02 · WOOD-01**. Đã thay biển gần chữ nhật, bốn đinh nhỏ và nét cá rỗng bằng hai đinh tán ở giữa hai đầu, cá nhảy trên hai làn sóng và chữ kem có rãnh hẹp hơn. Biển đứng có cạnh lượn, biển nhỏ trên tường bo gọn hơn. Bảng chữ [tiếng Việt](atlas-vi.webp) có 15 biểu tượng. Giữ các khóa dịch, riêng bảng trên chuồng dùng tên “Chuồng gà” đã có sẵn ở 11 ngôn ngữ. Giữ chữ hai mặt, không đổi prompt. Biển nhận sáng và bóng của cảnh, không tự phát sáng và không đổ bóng riêng.
- **03 · WOOD-03/04**. Đã tách màu tay vịn mật ong khỏi trụ sẫm và bổ sung vòng đệm dưới đầu đinh đồng phía trước. Tay vịn giữ nguyên cao độ đậu cũ. Mặt bào có vân dịu hơn gỗ mộc. Giữ cột chính, bậc, chậu hoa và nội thất. Đã xem lại mặt tiền cabin, kho, nhà kính và các chuồng ở cảnh ngày.
- **04 · WOOD-03/04**. Đầu cột hàng rào cố định vát bốn phía trong chiều cao cũ. Dùng đai sắt, chốt tròn ở lối vào sân gia cầm và đầu vuông đơn giản ở hàng rào dài. Cánh cổng giữ bản lề và đường chéo cũ.

Ở 21h, chữ kem trên biển bến và quầy sẫm đi nhưng vẫn đọc được ở góc cận. Trên Low, mặt sau biển Vườn rau đúng chiều. Đã xem 22 góc trên bản mới, chọn 15 cặp và hai góc cận cho hồ sơ trong kho. Bảng chi phí dưới đây tính trên các cặp đã lưu.

## Kết quả có lọc

T1/P0, một worker, cùng phiên `wood136`. Theo chỉ đạo của chủ dự án, C và D chỉ dùng test:targeted và QA hình phần thay đổi. Lệnh mẫu cho từng bộ lọc trong bảng dưới đây.

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers
npm run test:targeted -- --session wood136 --workers 1 --suite tests/unit/graphics.test.ts --name "13.6 " --reason "Recheck only affected exterior wood, cap, atlas and rope paths after matching the four supplied prototypes."
```

| Giá trị của --name | Lượt | Thời gian | Kết quả |
|---|---|---:|---|
| `13.6 ` | run-d6B2cA | 4,37 s | 5 PASS gồm cả giới hạn tam giác biển, chiều cao nắp cột, hướng UV và hai mức chi tiết dây |
| `PF-02 retains all four rope spans` | run-DM1OGd | 3,94 s | 1 PASS |
| `VA-08 weather batches` | run-QaITQg | 3,71 s | 2 PASS |
| `PF-03 ignores a late timber` | run-CIAJbo | 3,55 s | 1 PASS |

Chín ca chạy lại trên diff từ `9be7cec`. [Nhật ký trước](../README.md) giữ nguyên lần lỗi kiểm đầu vào, lượt kiểm lại và các ca tương tác P11/H01 trên mã trước. Không cộng dồn các lần chạy, không chạy lại sáu ca về tay và tương tác chưa đổi. Không chạy full suite, changed, delta, benchmark, typecheck hoặc lint riêng.

Kiểm atlas Canvas tách riêng qua `choose()` trong Chromium ở 11 ngôn ngữ. Đo khung mực từng dòng sau khi nạp font, không thấy tràn ô. Dùng tiếng Việt trong cảnh 3D. Chưa kiểm toàn cảnh 3D ở 10 ngôn ngữ còn lại. Ở khung nhà kính trên Low, mép biển trên sát biên ảnh nhưng cả hai dòng chữ vẫn đọc được.

## Chi phí

Dùng hai bản production Vite với mã quan sát tạm ngoài kho theo [điều kiện gốc](../README.md). Chromium 156.0.8078.79, Linux, ANGLE SwiftShader. Desktop High 1366 × 768 và Mobile Low mô phỏng cảm ứng ngang 844 × 390, DPR 1. Y thế giới 1,65 m, FOV 70°, trừ góc sát nước. Môi trường V2, V4 và V6. Seed thời tiết 808 và sự kiện tự nhiên 53. Sau thức dậy dùng bước 1/30 giây. Lấy WebP từ canvas 3D ở khung thứ năm sau khi chọn góc và nạp font. Hoạt ảnh có thể lệch. Không đưa mã chụp hoặc ảnh mẫu vào bản game.

- Biển dùng một atlas RGBA8 1024², khoảng 5,33 MiB tính cả mipmap khi lên GPU, trước đây khoảng 6 MiB nếu nạp đủ 18 mặt. Sáu lưới theo nhóm hiển thị. Tối đa 2.424 tam giác khi tất cả biển hiện, so với 316 ban đầu. Cạnh biển đứng dùng 37 đoạn, biển gắn cố định dùng 16.
- Một lưới dây, 2.360 tam giác trên Low và 3.968 trên Medium/High. Tile vân 64² khoảng 21,3 KiB gồm mipmap. Nắp vát biến đổi đỉnh ngay trên tiết diện ván, dùng dữ liệu ba byte mỗi instance ở nhóm có nhiều kiểu gỗ. Bóng dùng hình bao vuông đơn giản. Thấm nước dùng lại mẫu màu thông. Không thêm lượt lấy mẫu texture gỗ hay cấp phát mỗi khung hình.
- Chunk Lake của hai bản QA có mã quan sát tăng từ 314,16 lên 320,06 kB gzip. Vite cảnh báo chunk vượt 500 kB ở cả hai bản. Các số trong bảng lấy từ `renderer.info` của khung chụp, chỉ gồm lượt vẽ lên màn hình. Hình học, texture và chương trình đếm tài nguyên trên renderer, phụ thuộc các góc đã mở. Chưa đo bộ nhớ thực, thời gian GPU hay FPS.

**Mobile Low** · 5/7 góc giảm 1–6 lệnh vẽ, 2 góc tăng 1. Tăng 5.492–6.548 tam giác (cao nhất 1,28%) và giảm 3–13 texture.

**Desktop High** · 7/8 góc giảm 1–12 lệnh vẽ, 1 góc tăng 1. Tăng 5.408–8.276 tam giác (cao nhất 1,53%) và giảm 4–13 texture.

| Góc | Lệnh vẽ | Tam giác | Hình học | Texture | Chương trình GPU |
|---|---:|---:|---:|---:|---:|
| High · 18h05 · 02 · Bến câu nhìn ra hồ [trước](before/desktop-dusk-landing.webp) / [sau](after/desktop-dusk-landing.webp) | 33 → 32 | 604 683 → 612 839 | 95 → 90 | 23 → 19 | 78 → 77 |
| High · 18h05 · 01 · Từ cầu về phía cabin [trước](before/desktop-dusk-home.webp) / [sau](after/desktop-dusk-home.webp) | 86 → 74 | 705 553 → 713 829 | 115 → 103 | 37 → 24 | 82 → 81 |
| High · 18h05 · 03 · Lan can hiên nhà [trước](before/desktop-dusk-steps.webp) / [sau](after/desktop-dusk-steps.webp) | 94 → 88 | 809 699 → 815 377 | 116 → 104 | 37 → 24 | 84 → 83 |
| High · 18h05 · 04 · Góc hàng rào chuồng gà [trước](before/desktop-dusk-corner.webp) / [sau](after/desktop-dusk-corner.webp) | 45 → 43 | 625 463 → 631 023 | 116 → 104 | 37 → 24 | 84 → 83 |
| High · 10h00 · Vườn rau · Chữ khắc và đinh tán [trước](../before/desktop-day-garden.webp) / [sau](after/desktop-day-garden.webp) | 73 → 67 | 731 523 → 737 195 | 111 → 105 | 35 → 25 | 82 → 83 |
| High · 10h00 · Cầu câu · Mắt gỗ và nút buộc [trước](../before/desktop-day-dock.webp) / [sau](after/desktop-day-dock.webp) | 27 → 28 | 533 163 → 541 325 | 114 → 106 | 37 → 25 | 82 → 83 |
| High · 10h00 · Hiên · Tay vịn và đinh đồng [trước](../before/desktop-day-rail.webp) / [sau](after/desktop-day-rail.webp) | 60 → 57 | 790 199 → 795 607 | 114 → 106 | 37 → 25 | 82 → 83 |
| High · 21h00 · Bến câu · Biển dưới trăng [trước](../before/desktop-night-lake.webp) / [sau](after/desktop-night-lake.webp) | 31 → 30 | 603 883 → 612 039 | 95 → 90 | 23 → 19 | 78 → 77 |
| Low · 10h00 · Cầu câu · Toàn cảnh [trước](../before/mobile-day-pier.webp) / [sau](after/mobile-day-pier.webp) | 25 → 26 | 512 541 → 519 089 | 89 → 88 | 22 → 19 | 57 → 58 |
| Low · 10h00 · Chuồng gà · Cổng và hàng rào [trước](../before/mobile-day-coop.webp) / [sau](after/mobile-day-coop.webp) | 40 → 37 | 543 563 → 549 121 | 104 → 98 | 34 → 24 | 60 → 61 |
| Low · 10h00 · Chuồng vịt · Mái và cột [trước](../before/mobile-day-duck.webp) / [sau](after/mobile-day-duck.webp) | 26 → 27 | 429 627 → 435 143 | 109 → 103 | 34 → 24 | 62 → 63 |
| Low · 10h00 · Nhà kính · Biển và cửa [trước](../before/mobile-day-glass.webp) / [sau](after/mobile-day-glass.webp) | 33 → 32 | 519 801 → 525 293 | 93 → 90 | 25 → 19 | 57 → 58 |
| Low · 21h00 · Vườn rau · Ánh đèn dầu [trước](../before/mobile-night-garden.webp) / [sau](after/mobile-night-garden.webp) | 71 → 65 | 690 657 → 696 335 | 113 → 103 | 35 → 24 | 58 → 57 |
| Low · 21h00 · Lan can · Ánh đèn hiên [trước](../before/mobile-night-porch.webp) / [sau](after/mobile-night-porch.webp) | 80 → 74 | 778 277 → 783 955 | 114 → 104 | 35 → 24 | 59 → 58 |
| Low · 21h00 · Nông sản · Biển dưới mái quầy [trước](../before/mobile-night-market.webp) / [sau](after/mobile-night-market.webp) | 81 → 77 | 653 061 → 658 573 | 116 → 104 | 37 → 24 | 59 → 58 |

## Mức sẵn sàng

Development Acceptance PARTIAL, chờ chủ dự án duyệt ảnh. Release Acceptance PARTIAL, chờ kiểm Iris Xe, Android và iOS thật. Chưa kiểm cảnh mưa trong game, toàn bộ trạng thái mở khóa, độ rung của vân khi di chuyển, pin, nhiệt và lưu/tải. Không đổi dữ liệu thế giới, va chạm, gameplay, tương tác, nội thất hay save v6. Dừng ở PR #54 Ready for Review.

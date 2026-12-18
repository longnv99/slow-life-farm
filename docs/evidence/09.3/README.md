# 09.3 · Nhà và nội thất · VA-03 PARTIAL

[Kéo so bốn góc](review.html) · [Chuyển động cửa nhà](motion.webm) · [Bản dựng và ảnh](images.json) · [Số đo](cost.json) · [Mẫu đã duyệt](../09.3-store/review.html)

## Phạm vi nghiệm thu

- **Development Acceptance** · D102 cho phép nhân rộng trong 09.3 sau D101. Dừng chờ chủ dự án duyệt mỹ thuật bản Lake-2oFcpU3W. Không mở 09.3A hoặc 09.4.
- **Release Acceptance** · VA-03 PARTIAL. Giữ VA03-01/02, các lỗi trước, 06A–08, VA-00A, VA-01 và VA-02 PARTIAL, PA02-01 FAIL. Android/iOS thật, WebKit, máy High đích, playtest độc lập, stress và soak UNVERIFIED. Không đổi ngưỡng.
- Phiên arch093-xe, main, HEAD và base 726f8d197324be602452a494cdccc1856b9c5250. Cây đầu phiên có bảy hồ sơ Markdown, fixtures.ts, storeDoor.ts, storePine.webp và docs/evidence/09.3-store từ D100–101 chưa commit. Tính toàn bộ diff cho D. Mẫu, mã nguồn và atlas riêng của cửa kho giữ nguyên.

## Thay đổi và giới hạn

Màu gỗ cũ nhân đôi sắc nâu và UV bị kéo theo hộp. Tường hở 3 mm giữa các hàng, ngăn kéo đi vào lõi tủ đặc, đầu dụng cụ thiếu giá đỡ. Thay canvas gỗ bằng một ô thông sRGB, cắt dọc trục dài theo mét, dịch vùng lấy mẫu từng tấm. Tiết diện tám cạnh bắt sáng ở vai ván. Bề mặt tĩnh lấy độ nhám theo vân. Vật chuyển động dùng cùng ảnh cho độ nổi, mòn quanh tay nắm và sát chân cửa. Sau lần chụp đầu giảm từ 20 xuống 9 mắt trên ô, giảm tương phản vân, tách sắc độ trên kính và thêm cạnh sáng cho lưỡi cuốc.

- Nhà và hiên có chân cột, nẹp mái, chớp, đai và vít. Cửa nhà dùng ô màu có lưng kín để giữ che khuất như cũ. Ray cửa sổ, lõi tủ khoét theo hành trình, giường, ghế, bàn bếp và kệ giữ mặt đỡ. Cấu kiện mới dùng cùng nhóm vẽ tĩnh và không rút thêm số từ bộ sinh ngẫu nhiên cảnh.
- Kho có giá và vòng giữ dụng cụ. Chuồng có đai chân cột, nóc, máng, cổng và chổi cùng khớp. Nhà kính giữ luống và giọt mưa, thêm chân kính, nẹp góc và sắc trời ở mái. Bến có đà dưới, chốt, vòng đai và đầu cọc. Vị trí đèn đã có cọc riêng. Không đổi mặt nước, tay, pose, solver, ID, vị trí va chạm, socket, snap, thời lượng, dữ liệu hoặc phần thưởng.
- Dùng lại ô 2,38 × 1,19 m và tiết diện cho cấu kiện khác. Ván dài có thể thấy vân tuần hoàn. Dùng ô hiện có cho pha gần, chỉ dành atlas có bóng tiếp xúc riêng cho vật thường xuyên đưa sát mắt. Tránh thêm mesh cho từng vít. Nếu cần giảm tải, ưu tiên giảm mặt vát và bu lông xa, khảo sát chia cụm ván theo vùng ở 11. Mọi thay đổi phải kiểm lại bóng và phản chiếu. Không suy ra chi phí tuyến tính theo số nhà vì vật liệu dùng chung nhưng nhiều instance vẫn được vẽ cùng lúc.

## Kiểm tại bản production

Ảnh Chromium 160.0.8195.19, Intel Iris Xe D3D11, Medium 1366×768 DPR 1 FOV 70°, giảm rung. Lịch giả lập 15/06/2026 UTC+7, seed môi trường 808, đi bằng input, khóa đồng hồ QA theo tick. D91 giữ tám WebP lossless, giải mã so RGB với PNG. So D101 và bản nhân rộng cùng farm, sky, trạng thái, tick, view và projection. Ảnh thử, log và khung trung gian chỉ ở test-results/arch093. Clip 124 khung, 20 hình/s, lấy mỗi 3 tick, nối bốn đoạn. Không đo FPS bằng clip.

| Góc | Kết quả quan sát |
|---|---|
| Hiên 10 giờ, tick 283 và 478 | Nẹp và cạnh đọc được dưới mái. So chân cột, vùng sáng tối trên cửa, núm đồng và biến thiên giữa các tấm. |
| Tủ 10 giờ, tick 796 | Thấy đáy và hông ngăn mở, đế quai sát mặt. Khung vàng là tương tác. Cửa sổ trượt hết sang phải theo trục X trên ray. |
| V3 08 giờ, tick 1565 | Ba gà, Bơ ở máng, dip 0,998. Mép máng, hạt và cột đọc tách nhau, không thấy khe sáng sai ở vách trong góc này. |
| V5 14 giờ, tick 846 | Mưa, gió 3 m/s, 12 ô. Thấy nẹp, van, mép mái và luống qua kính, không thấy mưa xuyên mái trong góc kiểm. |
| V6 21 giờ, tick 195 | Đèn và lò bật. Thấy cạnh bàn, ấm và lọ, không có dải sáng xuyên các hàng ván. V6 chỉ kiểm định tính. View, FOV, trạng thái và tick khớp, hai hệ số chiều sâu của ma trận projection tải cuối khác nhau, giữ cả hai trong cost.json. |
| Kho và bến | Đi từ hiên qua cánh kho đến bàn dụng cụ Z 7,508. Nhìn bến từ Z −15,988, đai dây nằm trên cọc, cạnh ván và chốt đọc được. |

### H01–H06 và VA-03A

Đối chiếu [mẫu VA-00](../09.0/README.md), [tay trong nhà](../09.0/V6-one-hand.png) và [cửa kho](../09.3-store/motion.webm). Mở ngoài Z 0,839, đóng và mở trong Z 4,417, đóng ngoài Z 0,927. Low, Medium, High trên cùng Iris Xe đều ghi tiến độ 0→1→0→1→0, không dừng giữa lượt. Đợt thử gần Z 4,107 với hướng ngắm khác không đóng được. Sau đó vẫn đi ra được. Thử chặn cung và nhả hai phía bằng unit. Bản lề tại X −0,92 Z 2,15, núm hai mặt ở X cục bộ 0,68 Y 1,17 Z ±0,104. Điểm nắm cửa sổ X −0,67 Y 0,65 Z ±0,099 và quai kéo Y 0,16 Z −0,103 theo khớp tủ. Không thấy núm hoặc đai rời cánh ở các khung đã xem.

Tay vươn theo hình chiếu, ngón chưa ôm kín núm và chuyển động rút tay còn cứng khi cánh đi xa. Chưa chứng minh tiếp xúc 3D liên tục. Chọn tách 09.3A theo [điều kiện](../../../phases/09.3A-hands.md) vì giới hạn lặp ở cửa nhà, tay kéo kho và mẫu cầm dụng cụ VA-00. VA-03A chỉ mới đối chiếu tiếp xúc cục bộ, chưa nghiệm thu sáu slot, phối hợp hai tay, chuyển và nhả dụng cụ. Cần giao riêng và đạt VA-03A trước 09.4.

## Chi phí

So hình và GL với D101, cùng bản đồ đã mở nhà kính. Đếm draw chính, kể cả draw bật BLEND. Bóng lấy lượt cập nhật 1024² gần nhất trên đường vào, không cộng lượt phản chiếu. Buffer là dung lượng WebGL cấp phát qua bufferData tại mốc. Texture ước từ texStorage2D và mip, gồm cả render target ghi nhận được. Không phải VRAM toàn máy.

| Góc | Draw chính | Alpha | Tam giác chính | Draw bóng | Tam giác bóng | Buffer byte | Chương trình |
|---|---:|---:|---:|---:|---:|---:|---:|
| Hiên | 62 → 65 | 2 → 2 | 634.377 → 691.893 | — | — | 4.997.806 → 5.495.206 | 61 → 64 |
| Cận cửa | 57 → 60 | 3 → 3 | 656.681 → 714.197 | — | — | 7.201.318 → 7.698.718 | 61 → 64 |
| Cửa kho | 35 → 35 | 0 → 0 | 459.155 → 509.427 | 29 → 29 | 419.907 → 472.075 | 5.316.294 → 5.459.878 | 62 → 63 |
| Trong kho | 27 → 27 | 0 → 0 | 418.889 → 469.161 | 29 → 29 | 419.907 → 472.075 | 5.475.682 → 5.619.266 | 62 → 63 |
| V5 kính | 37 → 37 | 4 → 4 | 678.109 → 728.345 | 32 → 32 | 547.345 → 599.513 | 5.215.374 → 5.425.318 | 61 → 63 |

Texture ghi nhận trong kho 27.461.720 byte, V5 21.869.316 byte, mỗi cặp không đổi. Gỗ sRGB 1024×512 RGBA8 và mip khoảng 2,67 MiB thay cùng kích thước cũ. Dist 1.834.531 → 1.967.387 byte. Tới lúc điều khiển được, truyền lạnh 752.334 → 879.260 byte, 3.598 → 2.927 ms. Tải ấm 2.081 → 1.615 ms. Một mẫu mỗi điều kiện, tái dùng số D101. Không kết luận cải thiện tốc độ tải hay hết khựng. Không khóa nhiệt hoặc tải hệ thống.

### P2 · Cửa nhà trên Iris Xe

Mốc hiệu năng là 726f8d1 sạch, gồm toàn bộ chênh lệch D100–102. Không dùng D101 làm mốc FPS. Chromium cùng phiên bản, GPU, 1366×768, DPR 1, Medium, một worker. Khởi động ổn định 3 s, bấm E đầu phép đo. Ba lượt 60 s mỗi bản.

| Chỉ số | 726f8d1 | Lake-2oFcpU3W |
|---|---:|---:|
| FPS trung bình từng lượt | 30,06 / 28,88 / 28,27 | 27,85 / 28,03 / 28,20 |
| Trung vị của FPS trung bình | 28,88 | 28,03 (−2,94%) |
| FPS trung vị / mục tiêu | 30,03 / 45 | 30,03 / 45 |
| p95 / p99 ms | 50 / 50,1 | 50 / 50,1 |
| Khung >50 ms từng lượt | 27 / 28 / 51 | 35 / 42 / 31 |
| Tổng >100 ms / dài nhất | 4 / 683,3 ms | 0 / 66,7 ms |
| Draw giữa / đỉnh | 49 / 80 | 52 / 83 |

Giữ **UNVERIFIED** của phép ghép tự động. browserKey chứa đường dẫn tuyệt đối và băm byte đầu vào, bản sạch ở thư mục khác có CRLF. Kiểm riêng cả chín tệp giao thức trùng sau chuẩn hóa LF, cùng chữ ký đo. Cả sáu mẫu qua validateSamples. Dùng [assess](../../../scripts/test-performance.mjs) trên hai bộ gốc, không sửa cache. [Dữ liệu đối chiếu](cost.json) tách manualComparison khỏi kết quả CLI. Không có cờ vượt sai số hồi quy của assess, có cảnh báo tăng khung dài. Tổng >50 ms 106 → 108, trung vị 28 → 35. Bốn khung >100 ms đều ở mốc sạch, lượt 1 tại giây 35,02 / 36,00 / 36,37 dài 266,6 / 333,4 / 316,6 ms, lượt 3 tại giây 47,75 dài 683,3 ms. Ngoài lúc mở. Không suy ra đã sửa khựng. Chưa đo input p95 hoặc tick bỏ độc lập. Hai đầu heap mỗi lượt trong cost.json không đủ loại trừ rò rỉ. Giữ điều tra tại 11.0/11.2, đặc biệt chi phí ván và bóng khi xoay camera dưới tải.

## Nhật ký

- A · test:plan với tham số D. Đối chứng 726f8d1 sạch trong bản sao cục bộ, cùng máy, cùng session và điều kiện. test:changed --session arch093-xe --baseline --perf P2 --route cabin --conditions arch093-xe-med --workers 1, P2 ba lượt 60 s, run-YDjnJl, 222,66 s.
- C · test:targeted --session arch093-xe --workers 1 với --suite tests/unit/fixtures.test.ts --name H0, 23 qua, 8 ngoài bộ lọc, run-94dVhZ, 7,27 s. decor.test.ts --name 07D, 24 qua, run-taWuhc, 7,31 s. Kiểm 12 món, xoay, mặt đỡ, giới hạn mesh, lối đi, cung cửa, nhấc lại và lưu tải v6. Typecheck đầu phát hiện tuple và kiểu CanvasTexture, đã sửa kiểu và kiểm lại. Không đổi test.
- D · npm run test:plan, test:final --list và test:changed với --session arch093-xe --task phase --scope scene,decor --base 726f8d1 --perf P2 --route cabin --conditions arch093-xe-med --workers 1. T2 Extended/P2. PB05A ước 1.458 s cho 79 ca khớp, discovery 106 mới gồm 9 độc quyền. run-5VSMcc qua kiểm tĩnh, 46 strategy, typecheck, lint, 289 unit trên 20 tệp và build.


- D đầu 2.163,87 s, 93/97 Chromium thường qua, chưa chạy chín ca độc quyền. Giữ bốn FAIL. fishing.spec.ts:324 G06 không thấy nút Bàn tay trong 10 s sau reload. fixtures.spec.ts:79 chuột H01–06 hết 60 s ở screenshot. surroundings.spec.ts:69 W01–07 bàn phím và cần ảo nghe 170 ms thiếu 230 ms. Mẫu thiếu âm bùn đã gặp ở H07D-02. Có lúc RAM trống khoảng 32 MiB. Chưa xác định nguyên nhân.
- C chẩn đoán trên cùng build, test:targeted một worker, bộ lọc PB-06 W01 trong surroundings.spec.ts qua 2/2, run-THXQR4 55,98 s. Trong fixtures.spec.ts, mouse PB-03 H01 qua 1/1, run-jN3ybU 59,21 s. Trong fishing.spec.ts, G06 switch qua 1/1, run-FGZhfH 58,38 s. Kết quả cục bộ không dùng để đóng gate.
- D tiếp theo lập lại plan và discovery vì thiếu snapshot. Cùng cờ và --reason ghi bốn lỗi, thử hẹp đã qua, còn chín ca độc quyền và P2. run-ix4lOO dùng lại 93 từ run-5VSMcc, bốn ca thường qua trong 140,4 s và chín ca riêng qua trong 409,8 s. Tổng cộng 106 ID khác nhau qua, gồm chuột và cảm ứng giả lập, H01–H06, F11, H12–16, bếp, chuồng, nhà kính, đồng cỏ, SAVE-01, FISH-05, farm clock và W01–07. Không thay timeout hay assertion. Dữ liệu gốc trong test-results theo run.
- D lượt hai 770,34 s gồm P2. Giữ trạng thái review-open. E chỉ tài liệu, dùng test:plan --mode delta, test:delta và test:report cùng session. Không gia hạn PASS.
- Kiểm trang duyệt bằng Chromium cục bộ, bốn cặp giải mã đủ 1366×768, đổi chế độ cạnh nhau, dùng phím kéo và nhảy clip tới giây 3,10. Bề rộng nội dung 390 px trên viewport 390 px.

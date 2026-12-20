# 09.8B Refinement · Hiên nhà bên hồ

[So bảy góc cùng điều kiện](review.html) · [D123](../../../DECISIONS.md#d123) · [Bản B gốc](../README.md) · [Neo D120](../../09.8A/refinement/LAYOUT.md) · [PR #13](https://github.com/longnv99/slow-life-farm/pull/13)

**VA-08B PARTIAL** · Chủ dự án giữ quyền duyệt ngoại thất. VA-08 và VA-08A vẫn PARTIAL. Development Acceptance giới hạn ở lượt Refinement trên nhánh hiện tại. Dừng trước 09.8C. Release Acceptance chưa đạt.

## Phạm vi và đối chiếu

- [Concept ngoài](../../../art-references/lakeside-cozy-cabin/exterior.png) có đường đá ngắt bằng rêu, chân đá xây so le và ánh đèn hắt dưới khung. Bản B ban đầu có một khoảng đất trống cắt ngang lối, các hàng đá và chiều rộng ván lặp rõ. Đã nối lối đến bậc, thay góc và kích thước, dùng khe đất cho cỏ và sỏi. Giảm hai bụi ở bờ, giữ lối ngang, biển và bến.
- Bổ sung diềm, nóc, lớp ngói nhô, đầu kèo và nẹp. Đá có sắc độ, lệch mạch và chân tối. Tách ván sàn, bậc và dốc, thêm thảm dệt, chi tiết đệm, bàn, lan can và hoa treo. Tay nắm, khay trà, vùng va chạm và khoảng quét cửa giữ nguyên. Đèn H04 và lò H08 cấp hệ số cho ánh hắt dưới kính. Không thêm nguồn sáng, bóng động, pass kính hay texture.
- [Concept trong](../../../art-references/lakeside-cozy-cabin/interior.png) thấy hồ rộng. Bản dựng từ phòng chính và H05 thấy bến, hai phía mặt nước và khoảng hở giữa hoa. Từ gối chỉ có một dải hẹp sau đồ đạc và bờ. Giữ mắt H06 (2,23 / 1,14 / 9,30) trên sàn, yaw 0,281 và pitch 0,016. Không nâng mắt, đổi địa hình hay dời bố cục D120 để mô phỏng khung tranh. Bề mặt đá và tán hoa vẫn giản lược so với tranh, đặc biệt khi nhìn sát.

## A–C · Bằng chứng và sửa lỗi

Session `porchrefine`, base sạch `72a8f0b86ea0a00afb9922e616c3804eca17399a`, runtime và test `663f2731dafaad6f81a202c61b0e72b1b95fe229`. Base tích lũy 09 vẫn `aca5bf1`. A dự tính 97 ID, 4 mới, 10 tái dùng, 87 cần máy thật có 4 giao nhau, 533 s theo D107. Tái dùng mốc B vì phần runtime không đổi từ ba6ddd1 tới 72a8f0b. Không chạy lại baseline.

- [FAIL T1/P0](unit-failures.json) · run-UhOu38 chưa bật lượng mưa trong fixture dùng đồng hồ tự đặt. Bật mưa, run-wdCqIB tái hiện đỉnh vệt tại (−0,6404 / 0,0404 / −2,2900) thấp hơn bậc 0,15 m gần 11 cm. Lỗi cũ lấy tuổi theo Y=0, lệch 0,075/v hoặc 0,15/v giây với tốc độ rơi v. Độ trôi cũng sai vì vị trí đầu vệt và điểm tua ngược không chung đường.
- Hiện cắt đường xiên tại điểm chạm đầu tiên với hai mặt bậc, cạnh đứng hoặc dốc 9,07°. Tính lại XZ và tuổi nước bắn từ chính độ cao đó. Bỏ tia bắn ở cạnh đứng, ngoài mặt đỡ hoặc dưới mái. Chiếu ngược tới mặt nghiêng mái nên giọt đã bị mái chặn không hiện lại khi trôi ra ngoài. Bậc sát mái nhận độ ướt theo vị trí trên ván. Hệ số âm dưới mái, gió và đồng hồ ướt/khô giữ nguyên.
- run-4bZM6b còn hai lỗi ở phép thử mới. Gió từ trong thổi ra bị mái chặn toàn bộ phần bậc trên đang xét. Tia từ phía bậc cao chạm mặt trên trước cạnh đứng. Bổ sung gió ngược, kiểm đủ cả hai mặt và tách riêng trường hợp va cạnh. run-RrHIep đạt 33/33. Sau chỉnh lối và bổ sung phép thử giọt đầu ngay trước/sau va chạm 10 ms, run-zKtv7A đạt 188/188 trong 7,50 s, gồm surroundings, movement, hands, fixtures, graphics, audio. Giữ mọi ngưỡng và kiểm thử cũ.
- [Hai hành trình chẩn đoán](motion.json) · Bàn phím và E trong mưa Medium 1366 × 768, cần chạm và nút hành động ban đêm Low 844 × 390 giả lập. Mỗi lượt có 35 mốc, không gán vị trí, ngắm qua API input, tiến mô phỏng theo tick. Bến Z −17 → qua bậc và H01 → H06 tick 1428 → rời giường phía trái (1,369 / 8,392) tick 1488 → ra bến → P07 (0,0) tick 2362. Không dùng thay PASS thời gian thực hoặc thiết bị thật.

## D91 · Cách tái hiện

Dùng [hai bước patch của B](../README.md) để tạo replay.mjs rồi chạy trên runtime 663f273.

```sh
npm run build
node test-results/b/replay.mjs refined day,night,flue,wet,low,high,main,walk,touch
```

Chromium 156.0.8078.79, ANGLE SwiftShader, seed 808, DPR 1, FOV 70°, ảnh 1366 × 768. Đối chiếu 13 khung thô với cùng fixture, preset, hướng và vị trí mắt, ma trận chiếu, thời tiết, tick, steady và kích thước. Không lỗi console ở các ảnh. Giữ 11 ảnh WebP chất lượng 91, hai khung tắt chỉ giữ số đo. Ảnh trước và [clip H01 ba giây](../threshold.webm) dùng trực tiếp bản gốc, có ghi rõ phiên bản. [SHA256](SHA256SUMS) cho tệp bàn giao. Hash PNG thô trong số đo đứng trước chuyển WebP.

Chrome Cloud chặn file://. Kiểm review ngoại tuyến qua route phục vụ đúng các tệp tương đối. 390 và 1280 px đều không tràn, đổi bảy cặp, các trạng thái sáng, dùng phím đổi 35 → 36, chế độ cạnh nhau, phóng to và phát WebM 854 × 480 thành công. Khi xem cần giữ cấu trúc thư mục cha.

## Chi phí production

[Trước, khóa sealed](../cost.json) → [Sau](cost.json). Tổng mọi lượt vẽ trong khung, kể cả bóng và gương nếu cập nhật. MB thập phân. Bộ đệm là byte WebGL ghi nhận, texture tính theo định dạng và mip. Khác thứ tự làm nóng giữa các nhóm ảnh nên chỉ so cùng một hàng.

| Góc | Draw | Tam giác | Buffer MB | Texture MB hai bản | Program hai bản |
|---|---:|---:|---:|---:|---:|
| Bến Medium | 208 → 208 | 1.977.419 → 2.010.311 | 9,921 → 9,959 | 27,57 | 66 |
| Lối đá | 119 → 119 | 1.280.920 → 1.290.368 | 10,010 → 10,049 | 27,92 | 66 |
| Hiên | 101 → 101 | 1.312.462 → 1.341.230 | 10,010 → 10,049 | 27,92 | 66 |
| Gối H06 | 115 → 115 | 1.210.966 → 1.227.938 | 10,020 → 10,058 | 27,92 | 66 |
| Ghế H05 | 117 → 117 | 1.663.725 → 1.696.617 | 10,020 → 10,058 | 27,92 | 66 |
| Phòng chính | 140 → 141 | 1.733.597 → 1.774.913 | 6,878 → 6,916 | 19,14 | 48 |
| Hiên Low 17:49 | 100 → 101 | 1.246.976 → 1.293.028 | 6,966 → 7,041 | 15,64 | 48 |
| Hiên High 12:00 | 101 → 101 | 1.312.468 → 1.341.236 | 7,119 → 7,157 | 48,15 | 51 |
| Mưa Medium | 187 → 187 | 1.995.691 → 2.014.783 | 7,816 → 7,854 | 25,78 | 64 |

- Mẫu đầu ở bến thêm 51.908 tam giác. Sau giảm cụm hoa trùng tán và bớt nhánh trong giỏ còn +32.892. Bến 30 draw bóng, 87 gương, 91 màn hình. Phần lớn góc thêm 38.168 byte buffer, Low thêm 74.816. Low và phòng chính tăng một draw. Không tăng program hoặc dung lượng texture trong 13 cặp. Giữ trần draw 120/220/350, số đo điểm không chứng minh đỉnh cả tuyến.
- Kính chính chiếu 2,078% khung từ (3,84 / −8,98). Tổng diện tích quad khói 1,187% khi bật, 0% khi tắt, 1,195% khi mưa. Đây là diện tích chiếu có thể chồng lấp, chưa đo fragment overdraw GPU. H08 giữ pool và culling cũ, không thêm reflection.
- Dist 2.059.114 → 2.067.914 byte. JS thô 1.621.433 → 1.630.233 byte, gzip Vite 499,41 → 502,90 kB. Transfer ở bến 916.962 → 920.374 byte. Còn cảnh báo chunk lớn. Thời gian khởi động, chi phí fragment, compile, heap và VRAM trên thiết bị chưa xác minh. Không dùng FPS SwiftShader.

## D · Nghiệm thu theo diff

```sh
npm run test:plan -- --session porchrefine --workers 1 --task sub-phase --base 72a8f0b --scope scene,world,hands,movement --perf P2 --route porch --conditions porchrefine
# Hàm thu hồi tiến trình trong CLOUD_DEVELOPMENT.md
slow_life_cloud_run npm run test:changed -- --session porchrefine --workers 1 --task sub-phase --base 72a8f0b --scope scene,world,hands,movement --perf P2 --route porch --conditions porchrefine
```

- [Plan và kết quả](results.json) · Thay đổi ground, shelter, traces, cảnh quan, hình học và shader làm mất hiệu lực kết quả trình duyệt trên mã cũ. T2 Extended, P2 porch, 1 worker. 93 ID Chromium, tối đa 23 trên Cloud, 0 tái dùng, 74 phần cứng gồm 4 probe giao nhau. Ước lượng D107 873 s, PB05A 928 s cho 66 ID khớp. Một lượt theo diff. Không chạy full E2E, T3 hay P3.
- run-vUhWSE · 588,37 s, exit 1. D108 T2 Extended, 81 kiểm thử công cụ, typecheck, lint và build đạt. 516 ca unit mới đạt và 13 ca tái dùng. Chromium có 11 PASS, 0 CACHED_PASS, 11 FAIL, 33 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED. 11/11 lỗi trùng ID và dòng lỗi đầu với bản B gốc. Giữ FAIL và 83 ID cần máy thật, chưa đủ điều kiện phát hành. Hai tệp unit loop (5) và save (8) từ run-5Fe1Tc. 516 ca mới trong 25 tệp. Hash dist đối chiếu [build D91](cost.json). P2 chưa có mẫu.
- [FAIL theo ID](failures.json) · Hai ca PB-02 và P08 hết 12 s khi chờ đi bộ tại support.ts dòng 104, trước thao tác đích. [Đối chứng](control.json) HUD 5.900 ms, phím W lúc ready tick 0, tick 50 đạt Z −1,885, không lỗi console. Các timeout click túi đồ giữ riêng với chặn theo môi trường. Không tự chạy lại hoặc chỉnh timeout. Giữ [lịch sử D122](../results.json) kể cả các ca ngoài diff.
- WORLD-01–04, VA-03/07/08, LIFE-05, P05–07/09 và H01–08 có đối chiếu qua unit, tuyến production, hai hướng nhìn, H04/H08 bật và tắt. ENV-06, W05–08/13 có unit, ảnh mưa, pool mười chu kỳ, bóng, âm và khô dần. Chưa đủ bằng chứng nghiệm thu chuyển LOD hai chiều, âm thực nghe dưới mái, thao tác đầu và lặp chuột/chạm, nhấp nháy ở góc xiên, pacing và overdraw GPU thật.

## E · Bàn giao theo D122

[Queue Refinement](hardware.json) có 83 ID, 17 ưu tiên. Đối chiếu [lịch Phase 11](../../../../phases/11-qa.md#va08b). Không gộp với queue cũ khác hash. Chromium GPU thật, ưu tiên Iris Xe, cùng máy, nguồn, Hz, viewport, DPR, fixture, preset và warm-up. P2 porch 3 × 60 s mỗi bản. Kiểm tay đường đi, đứng sát và bước ngang hai bậc trong mưa, giọt tại mép mái, tiếng chân và mưa, thao tác bàn trà và ghế, hai phía xuống giường, Android/iOS thật. Giữ remaining.json nếu bù một phần.

```powershell
# Base sạch 72a8f0b
npm run test:plan -- --session porchrefinebase --workers 1 --baseline --perf P2 --route porch --conditions porchrefine
npm run test:changed -- --session porchrefinebase --workers 1 --baseline --perf P2 --route porch --conditions porchrefine
# Trên runtime 663f273 cùng hash nguồn
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/09.8B/refinement/hardware.json test-results/hardware-porchrefine.json
npm run test:hardware -- --queue test-results/hardware-porchrefine.json --workers 1
```

Đã chạy 22 ID, không có CACHED_PASS trình duyệt. Hai lỗi walk và chín lỗi locator.click 15 s đều đã có tại D122. Qua khởi tạo HUD, bảo toàn farm hỏng, FISH-05, LIFE-02, SAVE-01 cất và tải lại một cá, WebGL2 1366 × 768 và 667 × 375, fallback WebGL2, settings, W01 và W10. Không xác nhận hồi quy chức năng mới từ các lỗi này. Giữ checkpoint mở.

```sh
npm run test:plan -- --mode delta --session porchrefine --workers 1
npm run test:delta -- --session porchrefine --workers 1 --reason 'D91 evidence, living records and Phase 11 handoff only. Preserve open D checkpoint.'
npm run test:report -- --session porchrefine
```

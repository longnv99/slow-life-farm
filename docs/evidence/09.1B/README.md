# 09.1B · Địa hình toàn bản đồ

**VA-01 PARTIAL** · [Kéo so ảnh](review.html) · [Nguồn và thông số ảnh](images.json) · [Số đo](cost.json) · [D93](../../DECISIONS.md)

Đối chiếu production `9cc1107` Lake-Celrr1oB với cây làm việc từ cùng HEAD, Lake-FlWyyV08. Đánh giá theo [09.1](../../../phases/09.1-terrain.md) và [mẫu D92](../09.1A/README.md). Phần giao cho người duyệt là địa hình và đá trang trí. Mở review.html trực tiếp, chọn góc, kéo vạch hoặc dùng phím mũi tên. Bấm **Cạnh nhau** để xem toàn cảnh và liên kết **Gốc** để soi 1:1.

## Bản đồ bề mặt

| Vùng | Cách thể hiện | Giới hạn |
|---|---|---|
| Hiên, sân, quầy, kho, đường nhánh và vòng hồ | Vẽ toàn bộ [paths và trail](../../../src/world/layout.ts) một lần từ mép vào tim lối. Cùng một trường trọng số giữ ngã rẽ liền mạch. Hạt sỏi và sợi cỏ xen theo độ nén, lối ẩm về phía bến. | Sỏi nổi dày nhất tại mẫu. Sỏi nhỏ trên các lối xa chủ yếu thể hiện bằng vật liệu. |
| Luống ngoài, lối vào và nhà kính | Nén đất trong footprint kính, viền đất hữu cơ ở luống. Năm phiến đá lấy đúng [paving](../../../src/world/ground.ts), tính khe và gờ sáng theo mét vì khe nhỏ hơn một texel. | Không đổi vật liệu cây, luống, sàn ván hoặc tín hiệu ẩm của gameplay. |
| Sân gà, máng, ao vịt và đồng cỏ | Vệt sẫm, rơm và vùng cỏ thưa quanh máng, lan không đều theo hạt nhỏ. Dùng vị trí ao và máng theo layout. | Dấu bề mặt tĩnh, không ghi lịch sử bước chân. |
| Rìa thông và đồi xa | Tán màu nâu quanh gốc theo chiều cao cây và các mảng màu mềm gieo hạt riêng. Phối đất theo độ dốc. | Không thêm hoặc đổi cây, shader lá, mật độ cỏ hay công trình. |
| Bờ và vùng nước | Đá mòn có vân và rêu cùng lớp sỏi nhỏ, dải cát sẫm theo khoảng cách đến bờ và cao độ. Đá lớn dùng kích thước, tâm của 136 proxy có sẵn. | Tô bóng tiếp xúc gần đúng, không thêm bóng động riêng cho đá. Còn thấy cạnh đa giác ở vài viên sát máy và viền nước. |

[Renderer](../../../src/render/terrain.ts) giữ các vành cao độ cũ theo radius, 384 đoạn. Không displacement. [Bản đồ tuyến tính](../../../src/render/terrainDetail.ts) bao trùm XZ ±80 m, thế giới đi được ±75 m. R là độ nén, G là ánh sáng tiếp xúc, B là độ phủ hữu cơ. Hạt RGBA 512² dùng lại trạng thái RNG của mẫu cho kênh R, nhiễu nhiều tỉ lệ ở G, sợi ở B và sỏi ở A. Trộn các lần lấy mẫu khác góc và tần số, biến thiên rộng theo thế giới, độ nhám và pháp tuyến theo bề mặt. Wetness, vùng mái và mép nước chi phối độ sẫm và phản sáng. Không thêm đèn, sampler hoặc render pass.

Đá bờ chung mesh nền thay cho phần đá hồ còn lại trong [nature](../../../src/render/nature.ts). Giữ hai bước RNG mỗi đá để các cụm cảnh sau đó không đổi. Đá trang trí không thành collider. Nền tảng di chuyển, chọn đích, câu, camera, thế giới, input và save không đổi. [Chi phí và quyền tài nguyên](../../ASSET_MANIFEST.md).

## Góc duyệt và cách đối chiếu

- Dùng [fixture](../09.0/farm.json) và cách điều khiển theo [replay VA-00](../09.0/replay.mjs). Windows, Iris Xe D3D11 30.0.101.3111, 59 Hz, Chromium headless 160.0.8195.19. Medium 1366×768, DPR 1, FOV dọc 70°, mắt Y 2,13 m, Giảm rung. Seed cảnh 900 và trời 808, 15/06/2026 UTC+7, mặt trời 05:30–18:15, gió +X. Khóa thời gian và bước mô phỏng ở tick ảnh, không chỉnh phơi sáng.
- Tập trung ba góc thay đổi rõ nhất. **Bờ đông** ở (20,626, −20,648), yaw 0,24 và pitch −0,57 rad. Từ hiên đi tới z −8,2, theo vòng hồ phía đông đến góc 0,88 rad, hướng về nước và đi thêm 64 tick. **V3** lúc Bơ mổ thóc ở máng, tick 1565. **V5** ở cửa nhà kính lúc mưa, tick 846. Ảnh bờ ẩn HUD bằng H, các góc chuẩn giữ HUD trừ V1.
- Giữ thêm **V1/V2/V4** bắt buộc ở tick 100/750/653, tương ứng sương, nắng và hoàng hôn. Không thấy khe hở nền trong ba góc. Đường từ hiên giữ sắc nâu ấm, chuyển sang cỏ dưới cụm hoa. Độ ẩm ô 05 và 04 vẫn là 60 và 10 sau làm tròn. Phao chờ đúng 20 m, bờ bên kia đổi hình đá. V4 dùng cùng fixture đặt khoảng ném giữa hai nấc như 09.1A.
- [D91](../../VISUAL_QUALITY.md) · Tám WebP lossless mới. Dẫn lại V1 và V2 sau của 09.1A vì SHA-256 dist, browser, fixture và tham số trùng. V4 dùng PNG 09.0A đã xác minh ở 09.1A. V5 trước trùng SHA-256 với PNG 09.0A. V3 trước khác hash nên giữ riêng. Đối chiếu pose, view, projection, tick, trời, trạng thái game, HUD và hash farm theo từng cặp. So RGBA sau giải mã WebP với ảnh chụp. Không nhân ma trận thời tiết và preset. Không lưu clip hoặc ảnh chẩn đoán trong bộ giao.

## Rủi ro đã đối chiếu

- **Vòng hồ** · Ở trời V2, fixture VA-00 từ hiên đi đến z −8,2, nhìn yaw −1,1, pitch −0,2. Giữ Shift và W 57,5 s, mỗi khung hướng đến điểm kế tiếp trên trail cách góc hiện tại 0,085 rad rồi nhả. Đi khoảng một vòng rưỡi, hướng đông trước. Log mốc góc tăng của vòng đầu và điểm kết thúc gần ghế bắc. Có một khung trên 100 ms mỗi lượt ở cả hai bản khi về gần bến, giây 38,5. Cảnh báo bỏ bước 7/11/8 → 1/6/6. Trace riêng trên bản mới ghi 232,8 ms ở (0,75, −7,98), tick 2628, trùng CommandBuffer::Flush trên CrGpuMain 258,8 ms. Không có lời gọi WebGL được bọc nào chặn JS trên 30 ms trong trace này. Chưa cô lập nguồn gây đợi. Hai chiều bằng điều khiển mô phỏng kiểm riêng trong world.test.ts.
- **Mưa VA01A-01** · Cùng tuyến [09.1A](../09.1A/README.md) V5, hai lần đi hiên–bến–vườn, nhấn 6 và 1 tại bến. Ba điểm khựng >100 ms ở giây 1,1 / 13 / 45 còn 3/3 lượt. Bỏ bước 4/3/3 → 3/3/6. Lượt mới thứ ba đạt 56,40 FPS trung bình, p95 33,3 ms, có thêm ba khung 50,1–66,6 ms ở giây 46–49 khi lùi về ngã rẽ và sang vườn. Không dùng trung vị để bỏ qua lượt này.
- **Điều tra p99 mưa** · Đếm khoảng rAF trên 22 và dưới 50 ms trong giây 45–55 được 9/1/14 → 14/4/105. Probe riêng trên hai dist đi từ z −17,8 lùi ra đường, sang vườn rồi về. Truy vấn GPU theo pass, cộng các pass có kết quả mỗi khung. p95 GPU của ba chặng lần lượt 15,90/16,11/12,85 → 12,64/13,51/16,73 ms. Không thấy khoảng giữa hai lần bắt đầu nộp main trên 50 ms trong probe. Biến động không cố định ở cùng một chặng. Probe ngắn, khác lịch làm nóng, không thay P2 hoặc loại trừ regression. Theo dõi khi quay về và tải driver ở 11.
- **V2 VA00-01** · Từ tick 750 trả đồng hồ thật. Đỉnh khoảng callback trong giây 13,2–14,1 khi đứng / nhấn 6 là 21,0/19,8 → 27,3/28,2 ms. Hai ghi IndexedDB ở 1560 và 1561, nhận cần. Có trace nên không suy FPS. Lệnh 4/2/6 rồi lặp sau reload có đỉnh 16,8 ms mỗi lần ở probe riêng.
- **VA00A-02** · Ba cặp trình duyệt mới xen kẽ trước–sau, sau–trước, trước–sau. Mở V2 và reload, nhấn 6 ngay khi có HUD, sau đó 1/6/1/6 cách 350 ms sau khi nhận. Tất cả nhận lệnh. HUD lạnh tăng 5,02%, reload giảm 6,21%. Trung vị texStorage2D đầu đến sớm hơn (1.891 → 1.737 ms từ lúc mở), nhưng drawElements đầu muộn hơn (2.129 → 2.183 ms). Số shader tạo và chương trình link khi mở không tăng. Đỉnh chọn cần lặp khi mở lạnh 16,7 → khoảng 35 ms, lần đầu dao động lớn. Trong probe riêng, từ hết getImageData tới texStorage2D đầu 296,6 ms khi mở và 88,2–89,4 ms khi reload, gồm packGrain và chuẩn bị khác. Lệnh upload 1.048.576 byte chiếm 1,0–1,4 ms CPU, chưa xác minh thời điểm GPU hoàn tất. Một cặp Shift trên bản mới nộp xong main đầu 2.361,5 / 1.553,5 ms lạnh / reload. Không quy toàn bộ chênh lệch cho shader hoặc mạng.
- **VA00A-01** · Đàn 16 con, góc khuất không vẽ gương trong 837/837/838 khung Low/Medium/High. Quay về hồ đạt đỉnh 106/175/185 draw, dưới 120/220/350 ở phép thử này. Đã xem thêm ở đồng cỏ Low 844×390 giả lập, nhìn rõ lối và rìa cỏ. Chỉ lưu số đo cục bộ, không dùng làm bằng chứng máy thật. Chưa chứng nhận High đạt 60 FPS.
- **E08-01** · Probe riêng V5, expanded, seed 900, z −18,2, chọn cần, giữ chuột 640 ms, giật sau Bite, nhả sau 1,8 s. Vào Reeling, có khung 149,9 ms sát giật và 83,3 ms sau nhả, quay về Idle qua Failed khi thả dây. Giữ issue, không dùng phép này để chứng nhận bắt cá thành công.
- **Bộ nhớ** · V2 giảm một texture 512×384 có mip, tăng 408.000 B buffer. Không suy VRAM từ tổng tài nguyên hoặc hai mốc heap. Chunk Lake vẫn có cảnh báo Vite trên 500 kB. Không có decoder, tải ngoài hay video trong dist.

## So chi phí

Ba lượt 60 s độc lập mỗi bên mỗi tuyến, chờ 3 s, không profiler hay video trong cửa sổ đo. [Sample](../../../tests/performance/sample.ts) ghi khoảng rAF, draw mọi pass, GPU và heap CDP hai đầu. Số báo là trung vị ba lượt trừ tổng, đỉnh và các dòng ghi khác. GPU theo ảnh là trung vị truy vấn main tĩnh có kết quả, không đại diện cả tuyến. Tam giác là lượng nộp trước clipping. Không khóa nguồn, nhiệt, cache shader hoặc tải nền.

| Medium trên Iris Xe trừ dòng ghi riêng | 09.1A | 09.1B |
|---|---:|---:|
| Vòng hồ · FPS trung bình / trung vị | 59,30 / 59,88 | 59,65 / 59,88 |
| Vòng hồ · p95 / p99 / đỉnh ms | 16,8 / 16,8 / 266,5 | 16,8 / 16,8 / 183,4 |
| Vòng hồ · tổng >50 / >100 ms · draw trung vị / đỉnh | 6 / 3 · 31 / 169 | 6 / 3 · 29 / 169 |
| Mưa · FPS trung bình / trung vị | 59,17 / 59,88 | 58,62 / 59,88 |
| Mưa · p95 / p99 / đỉnh ms | 16,8 / 16,8 / 200,1 | 16,8 / 33,3 / 199,9 |
| Mưa · tổng >50 / >100 ms · draw trung vị / đỉnh | 9 / 9 · 58 / 98 | 12 / 9 · 57 / 98 |
| Hiên · FPS trung bình / trung vị | 59,84 / 59,88 | 59,94 / 59,88 |
| Hiên · p95 / p99 / đỉnh ms | 16,8 / 16,8 / 50,1 | 16,7 / 16,8 / 33,4 |
| Hiên · tổng >50 / >100 ms · draw trung vị / đỉnh | 1 / 0 · 38 / 78 | 0 / 0 · 38 / 78 |
| V1 · draw / tam giác / GPU ms | 38 / 371.033 / 6,41 | 38 / 379.017 / 6,28 |
| V2 | 51 / 692.295 / 10,65 | 51 / 700.279 / 9,52 |
| V3 | 58 / 497.075 / 7,45 | 58 / 505.059 / 6,71 |
| V4 | 68 / 348.018 / 4,56 | 67 / 299.806 / 4,52 |
| V5 | 29 / 521.077 / 8,05 | 29 / 529.061 / 8,17 |
| Bờ đông | 20 / 325.202 / 5,37 | 19 / 276.990 / 4,22 |
| Low V2 | 51 / 639.883 / 10,05 | 51 / 647.867 / 9,64 |
| High V4 | Chưa có đối chứng tương đương | 67 / 299.806 / 4,65 |
| V2 · buffer B / texture / chương trình | 8.549.806 / 26 / 57 | 8.957.806 / 25 / 57 |
| Sampler nền / MiB gồm mip Low và Medium / High | 3 / 7,67 / 23,67 | 2 / 6,67 / 22,67 |
| Đỉnh draw đàn → hồ Low / Medium / High | 106 / 175 / — | 106 / 175 / 185 |
| Transfer lạnh / reload B tới Shift | 450.783 / 1.200 | 450.727 / 1.200 |
| Đến HUD lạnh / reload ms, ba cặp mới | 2.295,3 / 1.769,4 | 2.410,5 / 1.659,5 |
| Đến khi nhận cần lạnh / reload ms | 2.689,2 / 1.853,1 | 2.553,4 / 1.735,7 |
| Lần đầu nhấn 6 lạnh → nhận lệnh, trung vị / đỉnh ms | 354,4 / 390,1 | 110,1 / 403,2 |

## Nhật ký kiểm tra

Session `terrain091b-xe`, một worker, SIDE=after trong môi trường CLI, điều kiện xe09a1217. Mốc tích lũy 09.1 là 82705f6, mốc so hiệu năng riêng 09.1B là 9cc1107. Code chỉ đổi renderer và hai suite unit đã đăng ký. Không chạy T3/P3.

- **A** · main sạch. Xem test:plan cả baseline và phase. test:changed với `--baseline --perf P2 --route porch --conditions xe09a1217`, run-epMizH T0/P2 0,85 s dùng lại build và ba mẫu run-xuyTOz. Xác minh SHA-256 mọi file, fixture, cờ và browser khớp [ảnh 09.1A](../09.1A/images.json). Dùng lại số đo đi mưa, V2 và đàn tương đương, lấy riêng ba lượt quanh hồ. Không gia hạn PASS.
- **B/C** · T1/P0. test:dev run-0HINos qua typecheck, lint. test:targeted với `--suite tests/unit/graphics.test.ts --name VA-01` run-1vayKu qua 3 ca. `--suite tests/unit/world.test.ts --name "each marked path"` run-iWguQm qua 1. `--suite tests/browser/loading.spec.ts --name spawn` run-3UGKod qua 1 trên production. Tách ảnh, probe lệnh, tải, trace và lượt P2 thủ công. Không dùng kết quả chẩn đoán thay nghiệm thu.
- **D** · test:plan, test:final --list, test:changed trên toàn diff với cờ sau và --reason khi chạy tiếp. T2 Extended/P2 do shader chung và movement. PB05A dự báo 1.171 s cho 63 tên khớp. run-C4esPR dừng tĩnh sau 1,40 s vì chưa xuất cost.json, chưa chạy browser. Đã xuất log, kiểm liên kết, lập lại plan và list. run-dLixu8 1.884,55 s qua 46 kiểm tra chiến lược, 242 unit trong 15 file, dùng lại typecheck, lint và build. 73 thường và 7/8 độc quyền qua. G05 chuột trượt trước P2.
- **C sau lỗi** · Lọc “mouse.*G05” run-IyUTFy không chọn ca nào vì CLI nhận chuỗi literal. test:targeted với `--suite tests/browser/fishing.spec.ts --name "mouse G05"` run-wnojWe qua 1 ca, cá rô phi, 61,31 s cả CLI. Giữ log lỗi ban đầu, không có snapshot để dùng delta. Không đổi đầu vào game. Lập lại plan và discovery trước khi chạy D tiếp.

```text
--session terrain091b-xe --workers 1 --task phase --base 82705f6 --scope scene,movement --perf P2 --route porch --conditions xe09a1217
```

**G05 chuột** · Lượt đầu tại D đã trượt ở [fishing.spec.ts](../../../tests/browser/fishing.spec.ts) dòng 133. Hết vòng điều khiển 60 s, không thấy nút Giữ cá trong 10 s chờ, HUD đã về Idle. Ảnh fight lần nhả đầu còn 23,8 m và căng 68%. Từ ảnh bite tới báo lỗi khoảng 72 s. Bài kiểm giữ chuột 640 ms rồi còn chờ ảnh charge trước khi nhả. Thời gian chụp có thể làm đổi khoảng ném. Không có log loài hoặc thời điểm rời Reeling ở ca trượt.

Đối chiếu [Fishing.step](../../../src/fishing/fishing.ts) nguyên trạng với ném 25 m, daylight, 60 Hz, điều chỉnh mỗi 4 tick, nhả trên 67 và giữ lại dưới 40. Với hồi vân, các lần rút RNG sau chọn loài là 0,4, e, e, 0,45. Khi e = 0,85 và 0,999, tại 60 s còn 1,33 và 3,31 m, bắt được ở 62,93 và 68,43 s mô phỏng. Đây là khả năng tái hiện giới hạn của bộ điều khiển. Chưa chứng minh là nguyên nhân của lượt trượt. Không sửa luật, test câu hay ngưỡng. Giữ VA01B-02 để ghi thêm trạng thái khi timeout ở lượt QA tiếp theo.

**D sau đối chiếu** · run-dcCMtH 278,51 s. G05 chuột qua với cá chép, 1 mới và 80 ca Chromium dùng lại. Dùng lại 15 file unit, strategy, typecheck, lint và build. P2 hiên 3 mẫu mới, 0 cảnh báo, review-open. CLI so tự động UNVERIFIED vì thiếu baseline tương thích ở base tích lũy 82705f6. Đối chiếu tay riêng 09.1B bằng ba mẫu hiên run-xuyTOz đã được CLI dùng lại tại A cho 9cc1107 và ba mẫu mới, cùng GPU, điều kiện, Chromium, viewport và fixture. Log trước về đi mưa, V2, tải Shift và góc đàn ở [cost 09.1A](../09.1A/cost.json), phần after. Log mới và ba cặp mở V2 ở [cost 09.1B](cost.json). Thời gian thủ công tách khỏi CLI.

**E** · Sau D chỉ cập nhật tài liệu và bằng chứng. Kiểm SHA-256, liên kết và giao diện review offline, test:plan --mode delta, test:delta và test:report cùng session và worker. Không nâng trạng thái vì kết quả chẩn đoán.

### Đánh giá VA-01

| Hạng mục | Kết quả | Phạm vi |
|---|---|---|
| WORLD-01–03, các nhánh và vòng hồ | PASS tự động | [World](../../../tests/unit/world.test.ts) đi qua tất cả nhánh cả hai chiều bằng travel, vòng hồ hai chiều bằng travel và Input → move, 9 đích. [Di chuyển](../../../tests/unit/movement.test.ts) kiểm dốc, bậc, biên, nhảy và va chạm. Camera, bàn phím, joystick và touch giả lập có kiểm Chromium. |
| WORLD-04, cung ném và bến | PASS tự động sau kiểm lại | Cung thẳng 3–25 m theo bước 0,1 m, khóa di chuyển, đứt, tuột, G05 hai input, FISH-05. [Hình học](../../../tests/unit/graphics.test.ts) giữ proxy, sỏi trang trí ngoài bến, kiểm chỉ số và độ phủ. Giữ VA01B-02. |
| SAVE và đồng hồ nông trại | PASS trong phạm vi chọn | Unit save, farm, farm-session, loop, fishing. Chromium SAVE-01 và các luồng gieo, tưới, nuôi, thu và tải lại. Không thay schema hoặc logic. |
| V1/V2/V4 | Không thấy hở nền trên ảnh Medium | Chờ chủ dự án duyệt. Chưa xác nhận mọi đường nhìn ở mọi preset hoặc máy thật. |
| Chi phí và trải nghiệm | PARTIAL | Có đối chiếu trước/sau, còn khựng và dao động mưa. Chưa kết luận nguyên nhân hoặc chứng nhận hiệu năng dài hạn. |

**Development Acceptance** · Triển khai đủ vùng theo D93. VA-01 PARTIAL, dừng trước 09.2 chờ chủ dự án duyệt. **Release Acceptance** · Chưa đạt. Giữ VA-00A, 06A–08 PARTIAL, PA02-01 FAIL và mọi issue cũ. Máy Android/iOS, High trên máy đích, playtest, stress, soak, VRAM và phân bổ chi phí CPU/GPU đầy đủ còn UNVERIFIED.

Đề nghị duyệt bờ đông ở cỡ gốc, so lối qua sân gà và sắc đất dưới kính với mẫu cũ, sau đó kiểm ba góc chuẩn. Giữ chung hai texture. Nếu cần tăng mật độ sỏi, đo lại chi phí theo hướng nhìn và tách nguồn khựng tại bến trước khi bổ sung hình học.

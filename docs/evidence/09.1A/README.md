# 09.1A · Đường ra bến

**VA-01 PARTIAL · Đã duyệt mỹ thuật mẫu theo D92** · [Kéo so sánh](review.html) · [Ảnh và metadata](images.json) · [Chi phí và trace](cost.json) · [D90](../../DECISIONS.md)

Mở `review.html` trực tiếp trong trình duyệt. Xem V1 để duyệt toàn cảnh, V2 để soi chân luống và Cận bờ hồ để xét đá, sỏi, cỏ và đất. Hai thẻ cuối so nắng, mưa và hoàng hôn trên cùng góc của mẫu mới. Kéo vạch hoặc dùng phím mũi tên. Chọn **Cạnh nhau** để xem bố cục, mở liên kết gốc để soi 1:1. V2 và V4 giữ HUD, V1 và cận bờ ẩn HUD bằng H, biểu tượng mắt vẫn hiện theo game.

## Góc duyệt và các điểm đã kiểm

| Góc | X, Z (m) · tick | Điều cần xét |
|---|---|---|
| V1 · 05:45 | 0, 0 · 100 | Lối ấm giữa hai cụm hoa, nhận ra ngã rẽ trong sương. Cân nhắc sắc nâu dưới bóng hiên. |
| V2 · 10:00 | 17,093, −4,107 · 750 | So bóng tiếp xúc chân gỗ với cỏ và lối đất. Giữ dâu 05 chín, độ ẩm 60 và ô 04 là 10 sau làm tròn. Luống và cây giữ nguyên vật liệu. |
| V4 · 18:05 | 0, −18,020 · 653 | Ảnh hướng ra hồ trùng SHA-256 cả khi bật lẫn khi ẩn HUD. Phao chờ 20 m, pitch −0,102143 rad. Phần bờ nâng cấp ở sau lưng. |
| Lối đất, đầu bến, mép hồ | 0, −2,253 · 177 / 0, −7,817 · 339 / 0, −12,455 · 480 | Hạt nhỏ giữa đường, sỏi tụ ở rìa, độ đậm của đất ẩm và độ nổi của đá. Mép hồ nhìn ngang phải, vẫn thấy đá cũ ở xa ngoài mẫu. |
| Sân–vườn, mép luống | 7,818, −4,991 · 878 / 17,093, −4,107 · 760 | Xem chuyển tiếp khi đi về phía vườn và cúi sát khung. Hai điểm kiểm bổ sung chỉ giữ số đo. |

- **Nguồn** · Production `82705f6` Lake-Brg6l4ob → diff chưa commit Lake-Celrr1oB. HEAD trong hai manifest giống nhau, so SHA-256 từng file build. Windows, Iris Xe D3D11 30.0.101.3111, 59 Hz, Chromium headless 160.0.8195.19. DPR 1, FOV dọc 70°, mắt Y 2,13 m. Không khóa nhiệt, nguồn, cache driver hay lịch nền.
- **Tái hiện** · Dùng [fixture](../09.0/farm.json) và cách [replay VA-00](../09.0/replay.mjs) trên cả hai dist. Cảnh 900, môi trường 808, 15/06/2026 UTC+7, 05:30–18:15, +X, Giảm rung. Nắng 10:00 gió 1 m/s, mưa 14:00 gió 3 m/s và hoàng hôn 18:05 gió 2 m/s. Không thay phơi sáng. Đồng hồ dừng ở tick chụp. Đi bằng phím, góc nhìn qua input. V4 giữ cách đặt 20 m giữa hai nấc tích lực của fixture. Đã thử chuyển từ nắng qua mưa tới đêm trên tuyến hiên–bờ–vườn–mái. Không lưu clip chẩn đoán cho thay đổi vật liệu tĩnh.
- **Đối chiếu** · 14 cặp Medium và 10 cặp Low ở 1366×768, 7 cặp Low giả lập 844×390. Đã kiểm HUD bật và ẩn trước khi có yêu cầu tinh gọn. Theo [D91](../../DECISIONS.md), chỉ giữ 7 WebP lossless ở Medium và tham chiếu hai PNG có sẵn. Ma trận ảnh, video và bản thử chỉ nằm trong test-results, ngoài bộ bàn giao. Mục checks chỉ ghi kết quả đo, không thay bằng chứng duyệt từng preset. Đã kiểm hash file riêng và so pose, view, projection ghi nhận, trời, tick, HUD, trạng thái câu và hash farm, không lỗi trang. V2 trước và V4 hai bản trùng từng byte với [V2](../09.0A/medium-V2.png) và [V4](../09.0A/medium-V4.png) tại 09.0A. File WebP giải mã trùng từng pixel RGBA với PNG từ build. Ba góc chuẩn trong sai số 0,05 m và 0,5°. Ma trận projection cuối do probe WebGL đọc có thể thuộc gương, kiểm thêm FOV và pose. Ảnh giả lập không chứng nhận phần cứng hay thao tác ngón tay.
- **Nhận xét** · Màu đất thay đổi từ giữa lối tới rìa, đường còn thấy trong mưa. Sau lần thử đầu đã giảm quầng tối quanh sỏi và trải UV theo vòng để tránh kéo vân qua đỉnh đá. Không thấy hở nền trong các góc kiểm. Bóng tiếp xúc là xấp xỉ tĩnh. Cạnh sỏi nhỏ còn góc, giao giữa đá mới và cũ còn nhận ra khi nhìn dọc bờ. Chủ dự án đã chấp nhận hình ảnh mẫu ngày 17/12/2026 theo [D92](../../DECISIONS.md).

## Bản đồ bề mặt và giới hạn

[Địa hình](../../../src/render/terrain.ts) giữ nguyên các vòng theo [radius và land](../../../src/world/layout.ts), cao độ đi theo [groundAt](../../../src/world/ground.ts). Dải đất chính tâm (0, −9), nửa rộng 5,8 m, nửa dài 6,4 m. Dải sân tâm (9, −4), nửa rộng 10 m, nửa dài 3,25 m. Pha về nền cũ trong 2,9 m ngoài biên. Lấy dấu đường từ paths và trail, khoảng cách đến bờ nội suy từ từng vòng và Y của dốc chìm. Trộn màu, độ nhám và pháp tuyến bằng độ ẩm sẵn có, vùng mái che và đường nước. Không thêm displacement, thao tác hay ghi độ ẩm vào save.

[Chi tiết](../../../src/render/terrainDetail.ts) dùng mask X từ −9 đến 23, Z từ −19 đến 5, R độ nén đường, G ánh sáng tiếp xúc. Grain giữ R cũ, G nhiễu nhiều cỡ, B sợi cỏ, A sỏi. Lấy mẫu lệch góc và tỉ lệ, biến thiên rộng theo XZ. 586 viên đá và sỏi chung buffer với nền. [Batch cũ](../../../src/render/nature.ts) chỉ bỏ các viên đã thay, tiêu thụ đúng hai số ngẫu nhiên cũ để giữ cảnh. Không sửa phân bố cây, hitbox, layout, công trình, nhân vật, input, camera, UI hoặc luật.

## Chi phí trước và sau

[Hồ sơ chi phí](cost.json) và [pass theo ảnh](images.json). Mỗi P2 là ba lượt 60 s mỗi bản, sau 3 s ổn định, một worker, không video hay profiler trong cửa sổ đo. Báo trung vị ba lượt trừ đỉnh, tổng và các giá trị riêng. Số draw P2 gồm pass phụ. GPU từng góc là trung vị vài truy vấn main tĩnh có kết quả, không đại diện toàn tuyến. Tam giác tính khi nộp lệnh, chưa trừ clipping.

| Medium trên Iris Xe, trừ dòng ghi khác | Trước | Sau |
|---|---:|---:|
| Hiên P2 · FPS trung bình / trung vị | 59,99 / 59,88 | 59,84 / 59,88 |
| Hiên · p95 / p99 / max ms · đỉnh draw | 16,7 / 16,8 / 33,5 · 78 | 16,8 / 16,8 / 50,1 · 78 |
| Đi hiên–bến–vườn trong mưa · FPS trung bình / trung vị | 59,00 / 59,88 | 59,17 / 59,88 |
| Đi mưa · p95 / p99 / max ms | 16,8 / 33,3 / 183,4 | 16,8 / 16,8 / 200,1 |
| Đi mưa · tổng >50 / >100 ms · draw trung vị / đỉnh | 9 / 9 · 58 / 98 | 9 / 9 · 58 / 98 |
| V1 main · draw / tam giác / GPU ms | 38 / 360.693 / 6,41 | 38 / 371.033 / 6,41 |
| V2 main · draw / tam giác / GPU ms | 51 / 681.955 / 9,02 | 51 / 692.295 / 10,65 |
| V4 main · draw / tam giác / GPU ms | 68 / 337.678 / 4,59 | 68 / 348.018 / 4,56 |
| Mép hồ nắng · draw / tam giác / GPU ms | 36 / 421.368 / 4,49 | 36 / 431.708 / 4,89 |
| Low V2 main · draw / tam giác / GPU ms | 51 / 629.543 / 8,91 | 51 / 639.883 / 10,05 |
| V2 · byte buffer / texture / chương trình | 8.124.162 / 25 / 57 | 8.549.806 / 26 / 57 |
| Sampler vật liệu nền / MiB RGBA8 gồm mip xấp xỉ | 2 / 6,67 | 3 / 7,67 |
| Đỉnh draw đàn → hồ Low / Medium | 106 / 175 | 106 / 175 |
| Transfer lạnh / reload B đến Shift | 448.111 / 1.200 | 450.783 / 1.200 |
| Lạnh đến HUD / nhận phím 6 ms | 1.878,5 / 2.207,3 | 1.958,1 / 2.044,0 |
| Reload đến HUD / nhận phím 6 ms | 1.452,9 / 1.574,5 | 1.579,0 / 1.654,4 |
| Phím 6 lạnh → rodSelected trung vị / max ms | 276,4 / 330,9 | 69,6 / 318,9 |

### Các rủi ro cần giữ mở

- **VA00-01** · V2 tick 750 rồi trả đồng hồ thật. Trong giây 13,2–14,1, đỉnh khoảng callback đo bằng performance.now khi đứng / bấm 6 là 18,3 / 29,8 → 21,0 / 19,8 ms. Hai lần ghi IndexedDB ở 1560 và 1561 trên mẫu, bản gốc có lệnh dời lần hai tới 1563. Nhận cần ở cả hai. Đây là trace chọn lọc, chưa chứng minh hết khựng. GPU V2 tăng ở mẫu tĩnh, cần so dài hơn trước tăng tải.
- **VA00A-01/03** · Quay từ 16 con về hồ theo [D89](../09.0A-stabilization/README.md). Không vẽ gương khi khuất trong 841 khung mỗi mức. Đỉnh còn dư 14 / 45 draw theo trần 120 / 220. Số khung >100 ms qua ba lượt hiên là 0 → 0. Dùng lại baseline hiên run-hVWCAM, kiểm lần lia đầu và nhịp lặp qua cửa sổ P2.
- **VA00A-02** · Ba cặp trình duyệt mới xen kẽ cũ–mới, mới–cũ, cũ–mới. Mở V2, gửi 6 ngay khi có HUD, rồi 1, 6, 1, 6 cách 350 ms sau khi nhận. Không mất phím. Đỉnh lặp lạnh 33,3 → 33,8 ms. Reload tới HUD tăng 8,7%. Probe riêng ba reload, từ hết getImageData tới texStorage2D đầu mất 72,1–74,4 ms, có tạo hạt và việc chuẩn bị khác. Phần còn lại có biến động trước lúc tạo shader. Chưa tách toàn bộ nguyên nhân. Một cặp Shift riêng, main đầu nộp xong 1.958,5 → 2.149,3 ms lạnh và 1.431,8 → 1.545,8 ms reload. Không suy độ trễ tới pixel. Giữ cảnh báo chunk Vite >500 kB.
- **Đi mưa** · Dùng [sample](../../../tests/performance/sample.ts), fixture VA-00 tại V1 với thời tiết V5. Đi W đến z −12,15, xoay về bờ, tiếp đến −17,7, nhấn 6 rồi 1. Lùi về ngã rẽ −5,25, đi D tới x 16,88, quay nhìn luống, trở về hiên. Lặp hai vòng, phần cuối trở về hiên của vòng hai ngoài cửa sổ 60 s. Xem từng mốc trong walk.route và walk.spikes. Mỗi bản có ba cụm >100 ms ở giây 1,1 / 13 / 45, mỗi cụm 3/3 lượt. Bỏ bước trên hành trình 3/3/3 → 4/3/3. Trace riêng của bản mới trên vòng đầu ghi z −2,60 khi rời hiên và −9,89 khi lùi qua đầu bến. Hai khung 136,6 và 141,3 ms trùng CommandBuffer::Flush trên CrGpuMain 165,2 và 150,8 ms. Chưa tách nguyên nhân driver, culling và lần dùng vật liệu. Chưa trace riêng lần lặp thứ hai. Giữ VA01A-01 độc lập với khựng khi giật cá.
- **Bộ nhớ** · +425.644 B buffer được ghi tại V2, +1 texture tuyến tính 512×384 RGBA8 có mip. Chi phí hình học và shader nền còn phát sinh ngay cả khi vùng mẫu ngoài khung. Heap CDP đầu/cuối từng lượt trong log, chưa có VRAM, đỉnh RAM, chi phí CPU/GPU toàn khung hoặc bằng chứng dài hạn về rò rỉ.

## Kiểm thử và quyết định

- **A** · Main sạch, base 82705f6, toàn 09 giữ aca5bf1. Xem plan trước sửa. Dùng npm.cmd run test:plan và test:changed với `--session terrain091a-xe --workers 1 --baseline --perf P2 --route porch --conditions xe09a1217`. T0/P2 run-oMElhU 0,85 s dùng build run-Vjx0No và ba mẫu run-hVWCAM. Dùng lại kết quả D89 về draw vì khớp dist. Bổ sung tuyến đi mưa trước sửa, kiểm V2 và lệnh lần đầu.
- **B/C** · T1/P0. test:dev qua typecheck và lint trên bản thử. test:targeted cùng session và worker với `--suite tests/browser/loading.spec.ts --name spawn` qua hai lần ở run-1Ek8vR và run-BNUaJD trước và sau chỉnh vân đá, bóng và cỏ. `--suite tests/unit/graphics.test.ts --name VA-01` qua hai ca run-jjW2hm. Các probe ảnh và tải tách khỏi nghiệm thu.
- **D** · npm.cmd run test:plan, test:final --list và test:changed dùng cùng cờ dưới đây. T2 Extended/P2 do shader nền và kiểm di chuyển. 81 Chromium mới, 0 dùng lại. PB05A ước lượng 1.171 s cho 63 tên khớp. run-xuyTOz thực tế 1.866,18 s, 46 kiểm tra chiến lược, typecheck, lint, 241 unit trong 15 file, build và 73 ca thường + 8 độc quyền qua. CLI báo review-open và so tự động UNVERIFIED vì không ghép được baseline. Biến SIDE=after chỉ định thư mục probe còn trong môi trường khi chạy D, khác lúc lấy baseline. Build D được dựng mới và khớp toàn bộ SHA-256 bản chụp. Đối chiếu tay theo ba mẫu mỗi bản cùng GPU, viewport, điều kiện, tuyến và SHA-256 dist tương ứng. Một khung hiên 50,1 ms trên bản mới. Đo đi mưa riêng, sáu cửa sổ 60 s. Không dùng trace hoặc clip thay PASS.

```text
--session terrain091a-xe --workers 1 --base 82705f6 --task sub-phase --scope scene,movement --perf P2 --route porch --conditions xe09a1217
```

- **E** · test:report trước delta có 6 lượt, 0 trượt, 1 hồi quy, 1.907,407 s gồm 83 lượt browser, 243 lượt unit tính cả chẩn đoán, 3 mẫu mới và 3 dùng lại. Không tính thời gian ảnh, probe, tuyến đi mưa và kiểm trang review vào CLI. Sau D chỉ đổi tài liệu và minh chứng. Plan delta đầu thiếu SIDE nên inputsMatch=false, chưa chạy. Lập lại test:plan --mode delta và dùng test:delta với SIDE=after như D, cùng session và worker. Đọc test:report cùng session. Không gia hạn PASS.

**Development Acceptance** · WORLD-01–04 qua phần tự động gồm các nhánh đường, vòng hồ hai chiều, dốc, bậc, va chạm, cung 3–25 m, câu chuột và touch giả lập. P01–09, W02–04/W06–08, F01/F06, C01–07, SAVE-01, FISH-05 và farm clock có kiểm theo tác động. Không chứng nhận mọi biến thể F13 bằng trace tick. VA-01 PARTIAL. Không thấy mất điều khiển trong mẫu. Đã duyệt hình mẫu. Khựng lặp và chi phí tải cần xét lại. Dừng chờ giao riêng, chưa nhân rộng, đóng 09.1 hay mở 09.2.

**Đề xuất nếu được giao tiếp** · Giữ màu đất ấm, mật độ đường chính và nguồn hình học. Thử một đoạn nối trước khi phủ vòng hồ. Dùng chung grain, chia đá theo vùng nhìn thấy và so chi phí culling với draw tăng. Đo lại V2, đỉnh Low, chi phí tạo hạt khi tải và các điểm khựng trong mưa. Kiểm biên nối hai chiều, chân đá và cast trước khi thêm vùng. Không nhân nguyên mật độ sỏi theo diện tích bản đồ.

**Release Acceptance** · Chưa đạt. Giữ VA-00A và 06A–08 PARTIAL, [issue trước và VA01A-01](../../KNOWN_ISSUES.md), PA02-01 FAIL. Playtest, Android/iOS thật, High trên máy đích, stress và soak còn UNVERIFIED. Sau D92, chủ dự án cho phép commit và push mẫu. Chưa deploy.

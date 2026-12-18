# 09.2A · Rừng thông Đà Lạt · 18/12/2026

[So bốn cặp ảnh](review.html) · [Gió và mưa](wind.webm) · [Trạng thái và GPU](images.json) · [Chi phí](cost.json) · [VA-02](../../../phases/09.2-vegetation.md)

**Development Acceptance · PARTIAL** — [D94–D95](../../DECISIONS.md) ghi nhận chủ dự án duyệt mỹ thuật 09.1B và trao quyền tự đánh giá, nhân rộng thông trong A. Từ main sạch `56970732682d00392276cc46abb559db1c6156da` (Lake-FlWyyV08) đến cây làm việc Lake-D34zazfM. Đã triển khai hết thông. Chờ chủ dự án duyệt mỹ thuật cuối. Không mở B–D.

**Release Acceptance · Chưa đạt** — VA-02 cần nghiệm thu tích lũy từ `5697073` khi đủ A–D. Giữ VA-01, VA-00A, 06A–08 PARTIAL, PA02-01 FAIL và [các issue cũ](../../KNOWN_ISSUES.md). Máy Android/iOS thật, High đích, WebKit, stress/soak, tổng RAM/VRAM, mọi chuyển tiếp và playtest độc lập còn UNVERIFIED.

## Đánh giá từ build

- **Mẫu** — Cây cạnh lối đi (−6, −7) và 24 thông bờ bắc. Lần đầu dưới tán tối, nhánh dày và xa còn thưa. Sửa pháp tuyến, độ lóe và khe hở giữa chùm kim. Xem từ dưới tán, ngang gốc, hai phía khi đi qua, qua hồ và trong mưa. Giảm diện tích lá chồng, lùi UV khỏi mép vỏ và thu nhánh con khi ra xa. Giữ khoảng trời giữa tầng tán, thân cao thoáng ở dưới, xanh ấm ở ngọn và lạnh trong bóng.
- **Toàn bản đồ** — [Ba kiểu phân cành](../../../src/render/pine.ts) có 26, 29 hoặc 30 cành chính, lệch góc, đỉnh, độ cong và cao độ tầng lá. Chiều cao theo dữ liệu cũ. Xoay, độ rộng, nghiêng và sắc độ theo cá thể tạo cảm giác khác tuổi. Thân thuôn, rãnh vỏ có bump, bảy rễ gần ăn xuống đất. Tán xa vẫn có nhánh tách trên nền trời. Hai lớp bóng cây trên đồi sau làm nhẹ đường chân trời. Phản chiếu dùng chính khu rừng.
- **Giới hạn** — Các chùm kim dùng mặt cắt alpha. Nhìn dọc cạnh chùm có vài vệt mảnh. Vùng thưa vẫn có dáng tương tự và dải xa còn lặp. Bóng nắng dùng tư thế tĩnh của LOD xa theo lịch cập nhật cũ, không theo từng rung động nhỏ. Cần chủ dự án cân nhắc độ dày tán, độ ấm của vỏ và đường đồi khi duyệt.
- **VA-02 trong A** — Khớp đủ 576 điểm đặt XZ, gồm 376 proxy kiểm đúng float32 và 200 thông cảnh ở vành ngoài. So RNG sau nature và các nhóm cây thấp với mã gốc. Không đổi layout, ID, save, collision, navigation, thời gian hay phần thưởng. V1 sương 05:45 còn lối và biển, V3 rõ sân và máng, V4 thấy phao, dây và bóng rừng khi chờ cá ở 20 m. Low giữ dáng và vật liệu gần, góc toàn cây 38 draw, 456.078 tam giác ở pass chính.
- **LOD** — Ba dáng × hai mức dùng tối đa sáu lệnh mỗi pass. Low 18 m, Medium 24 m, ra xa cộng 1 m. Rễ và cành phụ thu trong 8 m, chùm chính lớn dần tới 148%. Xem hai chiều ngang đường z ≈ −5, 120 vị trí, ảnh tạm quanh 24 và 25 m. Chưa thấy tán đổi đột ngột hoặc trôi gốc ở đoạn kiểm. Cạnh gỗ đổi số mặt vẫn có thể lộ ở góc khác. Culling theo nhóm và loại cây xa sau camera ở vertex shader.
- **W01/W05** — Đi đều x ≈ 0 ↔ −9,98 ở z ≈ −4,99 m, lặp cho gió 0, 1 và 3 m/s, mức cuối có mưa. Đợi 19 s mô phỏng sau đổi trời. Uniform X thực tế 0 / 0,10583 / 0,18330 khi giảm rung. Thân dưới neo, đầu chồi rung khác pha, giữ tiếp xúc và hồi phục tầng thấp. Clip 1024×576, bước 5 tick mỗi khung khi tua. Không suy FPS hoặc cường độ gió thường từ clip. Tương tác toàn thảm thực vật còn thuộc D.

### Tái hiện D91

Windows, Iris Xe D3D11 30.0.101.3111, 59 Hz, Chromium headless 160.0.8195.19, Medium 1366×768 DPR 1, FOV dọc 70°, mắt Y 2,13 m, Giảm rung. [Fixture](../09.0/farm.json) và [replay](../09.0/replay.mjs), seed cảnh 900, trời 808, 15/06/2026 UTC+7. So trạng thái, camera, tick, farm và trời trước khi lưu WebP lossless, kiểm pixel RGB và SHA-256. Bảy ảnh mới, dùng lại [V4](../09.1B/dock-after.webp) vì trùng build, fixture và trạng thái. V1/V3 chuẩn kiểm riêng với [09.1B](../09.1B/images.json). Ảnh thử ở test-results.

| Góc | Mắt X,Z (m) | Điểm nhìn hoặc điều kiện | Tick |
|---|---|---|---:|
| Toàn cây | 4,019 / −4,991 | (−6, −7), cao 6,4 m trên đất, nắng 10:00 | 346 |
| Gốc và vỏ | −5,168 / −4,991 | Cùng gốc, cao 1,18 m | 392 |
| Qua hồ | 0 / −18,02 | (−9, −70), cao 6,4 m | 866 |
| V4 | 0 / −18,02 | 18:05, Waiting, 20 m theo fixture chuẩn | 653 |

## Chi phí trước → sau

### Ảnh tĩnh, pass chính

| Góc | Draw | Tam giác | GPU ms |
|---|---:|---:|---:|
| Toàn cây | 33 → 38 | 380.589 → 512.348 | 5,31 → 7,80 |
| Gốc | 28 → 33 | 321.029 → 452.788 | 8,58 → 7,37 |
| Qua hồ | 20 → 23 | 286.252 → 395.439 | 3,58 → 10,61 |
| V1 | 38 → 43 | 379.017 → 510.776 | 6,28 → 8,06 |
| V3 | 58 → 63 | 505.059 → 659.582 | 6,71 → 7,90 |
| V4 | 67 → 70 | 299.806 → 408.993 | 4,52 → 5,20 |

- Trung vị 5 truy vấn EXT_disjoint_timer_query_webgl2 mỗi góc. Qua hồ dao động 3,56–16,91 → 5,02–15,99 ms. Tăng kèm hình học và chồng lá. Đếm cả tam giác bị loại ở vertex shader. Đỉnh draw nhìn đàn 16 con, Low 106 → 110/120, Medium 175 → 182/220. Không vẽ gương khi khuất trong 841 khung mỗi mức.
- Toàn cây, buffer WebGL 5.604.722 → 6.425.396 B (+820.674 B), texture 23 → 24, chương trình 57 → 57. Tăng ước tính 0,67 MiB texture có mip. Dùng [atlas chung](../../ASSET_MANIFEST.md) và giảm kích thước texture dải đồi. Chưa tách thời gian biên dịch từng shader.
- **Alpha** — Chiếu tĩnh mặt lá, cộng diện tích trước cắt alpha chia cho diện tích hợp để ước số lớp. Trước → mẫu → cuối, một thông 3 → 475 → 425 mặt, 1,99 → 6,61 → 5,95 lớp, 29,71 → 43,22 → 42,66% màn hình. Cụm 24 cây phía bắc 48 → 6.734 → 2.136 mặt, 2,68 → 8,23 → 3,70 lớp, 19,04 → 41,03 → 17,41%. Chưa trừ trong suốt, che khuất và early depth. Overdraw fragment thật UNVERIFIED.

### Vấn đề phát hiện và cách chọn bản

- **Lake-Dfhvt4Ka, mẫu** — p95 xoay lượt đầu từ 16,8 lên 33,4 ms. Đối chứng ngắn trên build gốc và mẫu sau đó về 16,7–16,8 ms. Tải lạnh có lần 4.292,1 ms. Giữ cả lần bất thường và kiểm lại.
- **Lake-TwUM_MxL, hai buffer thay đổi** — Vòng hồ 47,29 / 48,37 / 48,86 FPS trung bình, 52 / 52 / 51 khung trên 100 ms. Đoạn 30 s chỉ đổi số lượng vẫn 0 khung trên 100 ms. Ghi ngắt quãng matrix gần vẫn khựng, đổi DynamicDrawUsage, StreamDrawUsage, xoay hai bộ buffer và chia lịch chưa giải quyết được. Gửi đều cả hai danh sách tránh khung trên 100 ms nhưng p95 33,3 ms.
- **Lake-BQY2SGIP, bảng biến đổi** — Sửa đối số InstancedBufferAttribute làm mất thông xa ở bản thử. Bảng texture bỏ khựng đầu rừng, còn 14 khung trên 100 ms ở hồ, đỉnh xấp xỉ 1 giây khi về bến và p95 mưa 33,3 ms. Trace riêng thấy CrGpuMain bận khoảng 996 ms, khóa LOD và không ghi bảng vẫn khoảng 970 ms. Không kết luận nguyên nhân ở driver.
- **Lake-D34zazfM** — Bỏ bảng texture và hai danh sách động. Giữ nguyên buffer xa. Mặt nạ 80 B ẩn cây trùng trên màn hình và gương. Gửi đều đoạn đang dùng của buffer gần, chỉ tính lại danh sách sau 0,5 m. Trace của bước tách nhóm không còn khung trên 100 ms. Vì p95 mưa còn 33,3 ms kể cả khi khóa danh sách, đã giảm số chùm và mặt xa, giữ đoạn uốn cành để chùm lá bám vào nhánh. Kiểm đủ P2 lại trên hai tuyến bị ảnh hưởng. Dữ liệu first và table trong cost.json là hai phương án bị loại, diagnostics là kiểm hẹp.

### Tải, xoay và thao tác đầu

- V2 tải lạnh đến nhận điều khiển 2.138,7 → 2.105,9 ms, main được gửi 2.128,4 → 2.090,7 ms. Reload 1.656,4 → 1.369,2 ms. Transfer lạnh 450.727 → 454.106 B, JS mã hóa 442.625 → 446.004 B. Một cặp mỗi bản nên không xác nhận xu hướng. Trên bản gốc cũng từng thấy 2.678,9 / 1.275,8 ms khi kiểm mẫu.
- Xoay 360° mỗi chiều 8 s dưới nắng tại bến, p95 16,8 / 16,7 → 16,8 / 16,8 ms. Tại hiên 16,7 / 16,8 → 33,2 / 16,8 ms, đỉnh 33,4 ms. Chiều đầu có 23/458 khung trên 23 ms so với 14/467 khi quay về, tập trung giây 3–5. Khác biệt theo góc nhìn và chiều xoay cần kiểm thêm trên Iris Xe.
- Thử phím 4/2/6 sau khi về tay trống hai lần, đỉnh rAF lần đầu 16,8 / 16,8 / 33,4 ms, lặp 33,4 / 16,8 / 16,8. V2 nhận cần cả khi có ghi IndexedDB ở tick 1560–1561. Khung dài nhất đoạn 13,2–14,1 s trong trace 21,9 ms. Giữ VA00-01, VA00A-01–03.
- V5 bến mưa, expanded, giữ ném khoảng 640 ms rồi giật sau Bite, nhả sau khoảng 1,8 s. Đã vào Reeling, sau thả dây đi qua Failed và về Idle. Log riêng không ghi khung trên 100 ms sát giật lần này, có 216,6 ms trong khởi động. Vẫn giữ E08-01, VA01B-02 và quy tắc câu. Phép thử này không xác nhận bắt cá thành công.

### P2 · Tuyến và điều kiện

Ba mẫu 60 giây mỗi bản, Chromium một worker, không quay khi đo. FPS trung bình, FPS trung vị, p95, p99 và draw giữa lấy trung vị ba lượt, các đỉnh lấy lớn nhất và khung dài cộng ba lượt. rAF gồm chờ trình duyệt. Hai điểm heap JS không xác nhận leak hoặc VRAM.

| Tuyến | FPS trung bình / trung vị | p95 / p99 ms | Đỉnh ms | >50 / >100 ms | Draw giữa / đỉnh |
|---|---|---|---|---|---|
| Hiên | 59,94 / 59,88 → 38,35 / 30,12 | 16,8 / 16,8 → 33,4 / 49,9 | 50,1 → 616,7 | 1 / 0 → 57 / 20 | 38 / 79 → 43 / 88 |
| Vòng hồ | 59,65 / 59,88 → 41,34 / 59,88 | 16,8 / 16,8 → 33,4 / 33,5 | 183,4 → 99,9 | 6 / 3 → 31 / 0 | 29 / 169 → 39 / 179 |
| Mưa | 58,62 / 59,88 → 43,06 / 59,88 | 16,8 / 33,3 → 33,4 / 33,4 | 199,9 → 450 | 12 / 9 → 21 / 4 | 57 / 98 → 65 / 110 |

- **Cảnh báo tính so sánh** — Đối chứng hồ và mưa từ [09.1B](../09.1B/cost.json) phần after. Cùng mã build gốc, fixture, GPU, Chromium, DPR, thời tiết và tuyến. Máy tạm ngưng hai lần giữa mẫu hồ thứ hai, chênh rAF 7.460,7 và 17.262,4 s. Giữ riêng interrupted và secondInterruption, không trộn vào P2. Chỉ đo bù mẫu bị ngắt. Điều kiện vận hành đã thay đổi giữa các lần thức, không quy hết chênh lệch cho mã.
- **Hồ** — Từ hiên tới z −8,2 m, giữ Shift+W và điều hướng vòng bán kính khoảng 28,8 m quanh (0, −37), trời V2, đến 57,5 s rồi thả. Ba lượt hợp lệ theo thứ tự chạy 54,82 / 41,34 / 32,26 FPS, p95 33,3 / 33,4 / 50 ms. Lượt cuối chỉ 30 FPS trung vị. Đỉnh 49,9 / 83,3 / 99,9 ms. Không còn chuỗi đứng hình dài như hai phương án trước. Vẫn chậm hơn mốc ngay từ trước lần gián đoạn đầu. Draw giữa tăng 34,5% khi nhiều hơn ba nhóm gần và xa cùng hiện trong nhiều pass. Gương và góc có vật nuôi còn trong trần. Giữ VA01B-01.
- **Mưa** — Trời V5. Hai vòng hiên → ngã rẽ → bến, chọn cần rồi tay trống, qua lối ngang tới x ≈ 16,9 và về. Ba khung 450 / 383,3 / 283,3 ms lúc bắt đầu đi, thêm 100,1 ms giây 40,48 lượt hai. JS heap đầu 35,7–49,8 MiB, cuối 29,5–51,3 MiB. Hồ đầu 44,2–48,6 MiB, cuối 26,1–28,3 MiB.
- **Điều tra trên máy sau khi thức** — 30 s cùng đoạn mưa, một vòng, bản gốc dựng lại kiểm SHA-256 từng file và bản mới lần lượt 46,14 → 36,25 FPS trung bình, p95 cùng 33,4 ms, p99 33,4 → 50 ms. Cả hai chậm, bản mới còn giảm 21,4% trong cặp này. Có chi phí đáng kể ở cảnh nặng, chưa kết luận đạt mục tiêu gần 60. Ghi VA02A-01, cần tách tải CPU/GPU, tần số và giới hạn điện/nhiệt khi tái kiểm có kiểm soát. Các thử nghiệm loại phương án đã lưu kể cả khi cho kết quả xấu.

### Lệnh và nguồn kiểm

- Base tích lũy 09.2 `5697073`, session `pine092a-xe`, một worker. Dùng `npm.cmd run` theo CLI dự án. A lập plan và lấy baseline sạch bằng `test:changed -- --session pine092a-xe --workers 1 --baseline --perf P2 --route porch --conditions xe09a1217`. T0/P2 run-ifFOWj 207,84 s. Dùng lại baseline hồ và mưa từ 09.1B. Không chạy T3 hoặc P3.
- B/C · Trước khi chủ dự án mở toàn bản đồ, D mẫu run-SyMkF9 chủ động ngắt 164,70 s, trạng thái failed, 46 strategy và 229 unit, 7 ca trình duyệt đã qua trong log trước khi ngắt. Không dùng làm snapshot. Khi sửa toàn bản đồ, run-qyVst9 lỗi hai so sánh do làm tròn tới ba số lẻ trước khi chuyển float32. Đổi sang đối chiếu chính xác Math.fround. run-cM39JK bắt sai kiểu ở thử nghiệm DataTexture, đã sửa trước khi bỏ phương án này.
- Bản cuối · `test:dev -- --session pine092a-xe --workers 1` run-Pc1knC typecheck và lint qua 13,46 s. `test:targeted -- --session pine092a-xe --workers 1 --suite tests/unit/graphics.test.ts --name VA-02` run-Zz7gf2 qua ba ca 3,35 s. Cùng lệnh với `--suite tests/browser/loading.spec.ts --name spawn` run-Ujil57 qua một ca production 11,33 s. Kiểm compiler, ảnh, quãng đường và thao tác qua Playwright cục bộ bổ sung ở test-results/pine092a. Không dùng probe chẩn đoán để đóng gate.
- D · `test:plan`, `test:final --list`, `test:changed` với cờ chung `--session pine092a-xe --workers 1 --perf P2 --route porch --conditions xe09a1217 --task sub-phase --base 5697073 --scope landscape`. Renderer chung ánh xạ thêm scene. PB05A khớp 51 ca, ước 908 s phần đã biết. run-bTgQQq dừng lúc kiểm link nháp chưa có review.html sau 2,45 s, chưa chạy browser hoặc đo. Tách nháp ra test-results để xuất cùng số đo thật. Lập lại plan và discovery. Bổ sung `--reason` ghi lý do đổi phạm vi và bản nháp.
- D chính run-6u6kpJ 1.731,63 s, trạng thái **review-open**. Qua 46 kiểm tra chiến lược, 230 unit trên 14 file và 68 Chromium mới trên 16 file, gồm 62 chức năng và 6 độc quyền. Dùng lại typecheck và lint từ run-Pc1knC, build run-Ujil57 và ba mẫu hiên gốc run-ifFOWj. Ba mẫu hiên mới. Kiểm theo tác động WORLD, P01/P03/P08, W01–07, FISH, SAVE, farm clock, chuột và touch giả lập. Không có chứng nhận máy di động.

### Hiên và kết luận hiệu năng

- Hiên P2 run-6u6kpJ ghi 36,86 / 40,04 / 38,35 FPS trung bình. Có 8 / 3 / 9 khung trên 100 ms. Đỉnh 616,7 ms ở giây 1,12 khi lia. Các khung còn lại trải cả lúc giữ góc, có cụm sau giây 32. Thời điểm và thời lượng từng khung trên 50 ms trong p2.after.rows. CLI cảnh báo draw và khung dài, dùng trung vị số khung, bảng trên dùng tổng.
- Sau D đo riêng 30 s mỗi bản theo tests/performance/route.ts, chờ 3 s, lia 520 → 820 → 520, cùng máy và hash build. Trung bình 59,74 → 32,98 FPS, p95 16,7 → 50 ms, p99 16,8 → 83,3 ms. Không có lỗi JS. Kết quả xác nhận rủi ro hiệu năng lớn của bản mới ngay cả khi bản gốc đạt gần 60 FPS. Không thể quy chênh lệch chỉ cho lần ngắt máy. Giữ VA02A-01 mở. Chưa chứng minh nguyên nhân duy nhất, cần tách chi phí cập nhật instance gần khi không di chuyển, shader, bóng và gương trước khi tăng tải. Không tự nhận PASS.
- Phiên 18/12/2026 bắt đầu khoảng 00:33, D kết thúc 09:25:48 giờ Việt Nam. Hai khoảng tạm ngưng đo được cộng khoảng 6 giờ 52 phút. Các mốc CLI ghi thời gian chạy thực từng lượt. Phần E kiểm liên kết, trang duyệt offline, delta tài liệu và báo cáo phiên.

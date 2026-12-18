# 09.2D · Gió, tiếp xúc, phân bố và LOD · 18/12/2026

[Ba clip và so ảnh](review.html) · [Dữ liệu chụp](images.json) · [Số đo, mật độ và chuyển động](cost.json) · [Yêu cầu VA-02](../../../phases/09.2-vegetation.md)

**Development Acceptance · PARTIAL**. [D98](../../DECISIONS.md) ghi nhận chủ dự án duyệt mỹ thuật C, giao D và xét A–D. Main sạch `5baa157ff23b2943a2005e9b9cd788e6ae3ddd88`. Năm tệp production trùng SHA-256 bản C. Base 09.2 `5697073`, toàn 09 `aca5bf1`. Bản cuối D là Lake-a96ZrFDY. Dừng trước 09.3 để chủ dự án duyệt. Nếu VA-02 còn PARTIAL, chỉ phần độc lập được duyệt rõ theo D85 mới có thể đi tiếp.

**Release Acceptance · Chưa đạt**. Giữ VA-01, VA-00A và 06A–08 PARTIAL, PA02-01 FAIL. QA và chủ dự án kiểm lại trên ứng viên ở 11 hoặc trước phát hành. Máy Android/iOS thật, High trên GPU đích, WebKit, trình duyệt có cửa sổ và thao tác vật lý, playtest độc lập, stress, soak và các tổ hợp viewport ngoài lượt đã chạy còn UNVERIFIED.

## VA-02 tích lũy

| Phần | Đã kiểm và giới hạn |
|---|---|
| [A · Thông](../09.2A/README.md) | D96 duyệt hình. 376 thông có proxy và 200 thông viền, ba dáng, hai dải đồi. Giữ bóng tĩnh, gương và thân neo. D kiểm lại hai chiều, mặt nạ không trùng, lưới chung và bounds. Tán xa vẫn có lá mảnh, chưa loại hết rung ở mọi góc. |
| [B · Cỏ](../09.2B/README.md) | D97 duyệt hình. Quạt tám lá theo nền, bóng gốc, lá mục và rơm. D giữ tile tĩnh, thu về chân mỗi lá, làm mềm biên đồng cỏ và sửa khoảng trống bờ bắc. |
| [C · Hoa](../09.2C/README.md) | D98 duyệt hình. Giữ 34 bụi, 195 nhánh và 108 cành chậu treo. D kiểm tâm bông, độ cao tiếp xúc và lối qua. Các chi tiết cắm trong khay, bình, sen đá và vòng lá trong nhà vẫn cố định theo khớp khi cầm và đặt. |
| D · W01/W05, ENV-06 | Gió, ẩm và thời gian từ 08. Tín hiệu 06B chỉ đọc pose, không đổi gameplay, collision, cây trồng, thưởng, save hoặc đồng hồ. Kiểm GLSL, bàn phím và stick giả lập, đi, chạy, nhảy, dừng, trở lại, đổi hướng khi mưa và Giảm rung. Phản ứng lá thông ở điểm có thể chạm, chưa có clip cô lập đầu cành thông thấp nhất khi nhảy. |
| D · V1/V3 | Đọc được biển Bến câu, lối giữa hai dãy hoa, biển Thóc, chân gà và máng. V3 Bơ đang ăn, dip 0,998. Kiểm đúng trạng thái và khung hình, không suy PASS mọi thời điểm. |
| D · LOD và hiệu năng | Không thấy cả bụi hoặc thân thông bật mất trong đoạn đã xem. Còn thay đổi độ dày tán, mất nhụy và lấp lánh ở cự ly xa. Giữ điều kiện duyệt hình, kiểm tải và các [issue mở](../../KNOWN_ISSUES.md). |

## Audit và tinh chỉnh

- Trước D, shader hoa chỉ xét X/Z. Khi nhảy, lực chung bị triệt theo cao độ chân ngay cả với cành ngang người. Nay shader dùng độ chồng theo Y với đoạn chân–đầu cao 1,8 m. Tính riêng mẫu hiện tại và vệt trễ. Hướng gió chung, chậm hơn ở thân thông, dao động phụ khác pha theo nhánh và ngọn. Bụi và lớp cánh dùng cùng tâm tiếp xúc. Tham số trong [renderer](../../RENDERING.md).
- Thử cận và lối ra bến trên mẫu. Tại góc cận, draw chính 42 → 42, tam giác 561.713 → 561.713, buffer tăng 17.664 byte cho tâm từng bông. Sau đó sửa phân bố, ghim thêm chân lá cỏ và thu hẹp cập nhật instance. Dùng lại cấu trúc gần/xa và khoảng đệm A–C. Thông vẫn gửi đều đoạn buffer gần vì khựng ANGLE đã tái hiện ở A. Không tăng tầm nhìn hoặc số ứng viên.
- Audit seed toàn bản đồ bằng Batch.put, đếm gốc sau offset, 16 × 16 ô gieo 10 m và đối chiếu bodies, đất, hồ, ao, đường, công trình, khoảng cách cụm. Bỏ tạo canvas atlas trong phép đếm. Chi tiết ở mapC/mapD trong cost.json. Medium trước D có 20 gốc cúc trong footprint đá, một ở ô trồng, một ở đèn, ba ở hành lang bến, 18 cặp ứng viên cách nhau dưới 5 cm và một gốc cỏ trong hàng rào. Đây là chỉ dấu hình học, không phải mọi điểm đều xuyên nhìn thấy. Sau sửa không còn trường hợp trên trong mẫu Low và Medium. Vẫn có thể có lá chồng lên đá nhỏ trang trí hoặc lá khác.
- Thử lại tối đa năm vị trí quanh gốc bị chặn, không tiêu thụ thêm số ngẫu nhiên. Mở rộng lọc vật cản theo kích thước hàng rào dài. Giới hạn vùng cấm của bến về đúng phía bến. Trên bờ bắc, |x| dưới 1,45 m và z dưới −60 m, 0 → 42 / 64 quạt Low / Medium. Toàn bản đồ 12.998 → 13.065 / 19.548 → 19.634 quạt gồm lá mục. Cúc dại 291 → 290 / 718 → 714. High dùng cùng mật độ Medium. Không thay proxy thông hoặc phân bố cây trồng.
- Bản Lake-DI3tJ4Gg cho thấy camera có thể lọt vào đáy chậu khi nhảy. Bố trí cũ có đáy 1,93 m, mắt có thể lên 2,073 m. Nâng chậu cùng hoa 0,32 m và chỉnh giá đỡ vào phía thành chậu. Đáy 2,25 m, cao hơn đỉnh đầu lý thuyết 2,223 m. Quay lại ở Lake-a96ZrFDY, nhìn lên ngay bên dưới khi nhảy, không thấy xuyên đáy. GLSL kiểm riêng ca gốc hoa cũ 2,12 m, không tác động lúc đi, lực đi từ 0 tới một phần rồi đầy khi chân lên 0,30 / 0,36 / 0,42 m. Gốc mới 2,44 m nằm ngoài tầm cả lúc nhảy.

## D91 · Hình và clip

Windows, nguồn AC 100% lúc đầu, Iris Xe D3D11 30.0.101.3111, 59 Hz, Chromium headless 160.0.8195.19 bật GPU. Replay cục bộ theo [09.0](../09.0/replay.mjs) và [fixture](../09.0/farm.json), seed cảnh 900, trời 808, 15/06/2026 UTC+7, tối đa 5 tick mỗi khung. Ảnh Medium 1366 × 768 DPR 1, FOV 70°, Giảm rung. So tick, camera, ma trận, HUD, fixture, farm, trời, nhịp gà và GPU. V1 tick 100, V3 tick 1565, cúc tick 507 và chậu tick 983. Hai ảnh cuối dùng thẳng WebP C. V1/V3 dùng PNG lưu cục bộ từ bản cuối C chuyển WebP lossless và kiểm RGB, SHA-256. Một lần nối đường từ bến sang kính bị kẹt, trạng thái không khớp nên tách chặng từ hiên như C. Không dùng ảnh lệch để so.

Clip 1024 × 576, VP9, ba tick mỗi hình ở 20 hình/giây, cắt thời gian chờ giữa các trạng thái. Không dùng clip suy FPS. Các mốc và mẫu uniform nằm ở motion trong cost.json. Cùng tuyến chỉ giữ clip phục vụ duyệt.

- [Gió và tiếp xúc, 15,7 giây](main.webm) · Medium thường, Lake-DI3tJ4Gg trước thay đổi cục bộ trong kính. z ≈ −7,46. Lặng, 1 và 8 m/s, chờ 19 s mô phỏng mỗi lần. Gió X 0 / 0,378 / 1,069. Đi, chạy, nhảy, lùi và tiến qua vùng cánh gần. Mưa 3 m/s hướng 215°, X/Z 0,375 / −0,536, ẩm 1. Gió trên thông và bụi.
- [Thông và cỏ, 9,65 giây](range.webm) · Bản cuối, Low, Giảm rung, 8 m/s, gió X 0,299. Chạy x ≈ 0 → 15,27 → 0 ở z ≈ −4,99. Thông (−6,−7) đi qua dải chuyển 8–16 m và ngưỡng thay mesh 18/19 m. Chuyển cảnh ở 7,1 s, qua cỏ sát bến, nhảy và lùi. Độ trễ theo X khoảng 0,65 m khi chạy, giảm khi dừng.
- [Nhà kính, 4,1 giây](pots.webm) · Bản cuối, Medium thường, lặng gió. Từ lối giữa đến x ≈ 10,60 ở z ≈ 12. Nhìn lên, nhảy rồi lùi. Độ cao chân lấy mẫu tới 0,419 m.

## Chi phí 09.2

Hiên Medium, ba lượt 60 giây mỗi bản theo tests/performance/route.ts. Trung vị ba lượt của FPS trung bình, FPS trung vị và các phân vị rAF. Cộng khung dài, lấy đỉnh lớn nhất. Cột giữa là các bản sau A/B/C theo [A](../09.2A/cost.json), [B](../09.2B/cost.json) và [C](../09.2C/cost.json). Không cộng dồn chênh lệch giữa các phiên. Hai dòng cuối là cặp đo mới của D.

| Mốc | FPS trung bình / trung vị | p95 / p99 ms | Đỉnh ms | >50 / >100 ms | Draw giữa / đỉnh |
|---|---:|---:|---:|---:|---:|
| Trước A · 5697073 | 59,94 / 59,88 | 16,8 / 16,8 | 50,1 | 1 / 0 | 38 / 79 |
| A · bc55507 | 38,35 / 30,12 | 33,4 / 49,9 | 616,7 | 57 / 20 | 43 / 88 |
| B · 4abbf7a | 41,22 / 59,88 | 33,4 / 33,4 | 100,1 | 24 / 1 | 42 / 89 |
| C · 5baa157 | 42,61 / 59,88 | 33,4 / 33,4 | 183,2 | 16 / 3 | 43 / 92 |
| C đo lại · run-ZLHT1L | 41,71 / 59,88 | 33,4 / 33,5 | 350 | 28 / 4 | 43 / 91 |
| D · run-NFBVGr | 43,25 / 59,88 | 33,4 / 33,4 | 133,4 | 13 / 1 | 43 / 91 |

Trước A → D giảm 27,84% FPS trung bình, p95 và p99 tăng 98,81%. Tín hiệu giảm đã có ở A. Đỉnh draw mọi pass tăng 79 → 91, còn dưới 220 trên tuyến. Hàm assess so trung vị các đỉnh (78 → 91). C đo lại → D tăng 3,69% FPS trung bình, giữ p95, không có cờ giảm theo assess. Chưa kết luận D làm nhanh hơn. Ba lượt D đạt 43,37 / 43,25 / 43,04 FPS trung bình. Lượt thứ ba có khung 133,4 ms tại 0,95 s trong đoạn lia đầu, không lặp ở hai lượt kia. [VA02C-01](../../KNOWN_ISSUES.md) đã ghi khựng đầu tuyến trên cả B và C. C đo lại có bốn khung >100 ms trong lượt hai từ giây 31,87 đến 38,68. Giữ review-open, không suy PASS từ FPS trung vị hoặc heap cuối giảm.

CLI không nhận baseline tự động vì base tích lũy là 5697073 trong khi đối chứng mới là 5baa157. Dùng validateSamples và assess của dự án ngoài runner trên JSON gốc run-ifFOWj, run-ZLHT1L và run-NFBVGr. Đối chiếu trung vị và đỉnh của run-ifFOWj với số đã lưu trong A, kiểm chữ ký tuyến, thời lượng, GPU, browser, độ phân giải và DPR. Không gia hạn PASS. Xung, nhiệt và tải nền không được khóa, so lịch sử không cô lập được chi phí từng shader.

| Pass chính | Draw C → D | Tam giác C → D | Buffer đã cấp C → D (byte) |
|---|---:|---:|---:|
| V1 | 43 → 43 | 513.601 → 513.493 | 4.184.386 → 4.202.194 |
| V3 | 64 → 64 | 605.059 → 605.059 | 7.341.998 → 7.359.806 |
| Lối ra bến | 41 → 41 | 634.085 → 633.977 | 4.288.638 → 4.306.446 |
| Bụi gần | 42 → 42 | 561.713 → 561.389 | 4.703.402 → 4.721.210 |
| Cúc | 37 → 37 | 517.773 → 517.449 | 4.705.482 → 4.723.290 |
| Nhà kính | 60 → 60 | 583.539 → 583.539 | 7.226.718 → 7.244.526 |

- Trước A → D, V1 từ 38 draw và 379.017 tam giác lên 43 và 513.493. V3 từ 58 và 505.059 lên 64 và 605.059. Riêng C → D thêm 17.808 byte ở mỗi góc và 59 → 61 chương trình ở cận. Timer GPU từng mẫu nếu có trong images.json. Buffer đã cấp không phải tổng VRAM.
- Đếm chồng alpha tán thông riêng V1, 6 draw chính, thay đầu ra fragment sau alpha test bằng cộng 1/255 vào RGBA8, không depth, loại vỏ và gương. Tổng mẫu qua alpha / pixel có lá / đỉnh C là 574.113 / 159.926 / 24, D là 574.140 / 159.935 / 24. Cả hai khoảng 3,59 lớp trên pixel có lá. Đây là diện tích chồng tiềm năng, không đo toàn bộ fragment bị loại hoặc thời gian GPU. Phép đếm một cây của A khác phạm vi. Cỏ, cúc và cẩm tú cầu không thêm lớp alpha.
- Xoay 360° tại (0, −9,98), V2, 8 giây mỗi chiều sau làm ấm, tách khỏi quay clip. Lake-DI3tJ4Gg trước thay đổi giá chậu. Low 49,02 / 49,02 FPS trung bình, p95 33,4 / 33,4 ms, đỉnh 50 / 33,4. Medium 41,99 / 42,41, p95 33,4 / 33,4, đỉnh 100 / 50 và cảnh báo bỏ một bước. [C](../09.2C/README.md) p95 Low 50 / 33,4 và Medium 33,4 / 49,9, kiểm lại 33,4 cả bốn. Không xác nhận xu hướng từ một cặp. High chung mật độ Medium, kiểm góc lối đi và cận trên Iris Xe ở bản trước nâng chậu, chưa chứng nhận High.
- Tải lạnh trước A / C / D đến điều khiển 2.138,7 / 2.358,5 / 2.285,5 ms. Reload 1.656,4 / 1.754,2 / 1.574,3 ms. Transfer lạnh 450.727 / 459.016 / 460.212 B, JS nén 442.625 / 450.914 / 452.110 B. D gửi khung chính đầu sau 2.274,6 ms lạnh và 1.528,8 ms ấm. Còn cảnh báo chunk Vite. Đỉnh rAF lần đầu chọn 4/2/6 từ tay trống trên D là 50,1 / 33,4 / 33,4 ms, lặp 33,4 / 33,4 / 33,4 ms. Chưa đo độ trễ vật lý.

## Nhật ký kiểm tra

PowerShell, npm.cmd run, session wind092d-xe, một worker xuyên suốt. Các thư mục run trong test-results là log cục bộ. Không chạy T3/P3, không đổi timeout, AC hay số worker.

- A · test:plan với cờ D, sau đó test:plan và test:changed với `--baseline --session wind092d-xe --workers 1 --perf P2 --route porch --conditions xe092d`. T0/P2 run-ZLHT1L, 216,47 s, ba mẫu mới. Đã có khung 350 ms ở C. Giữ mốc gốc toàn A–D.
- B–C · Kiểm Vite, replay, seed, shader, typecheck và lint. test:targeted với `--session wind092d-xe --workers 1 --suite tests/unit/graphics.test.ts --name "VA-02"`. T1/P0 run-rvKtlW 10/11 trong 4,93 s, bắt lỗi nhóm thông trống chưa ẩn khi chỉ nén lúc đổi danh sách. Đặt visible false khi khởi tạo, run-TEwNbA 11/11 trong 4,02 s. Kiểm selector riêng PB-06 qua. Cùng cờ với tests/browser/surroundings.spec.ts, "VA-02 W01" qua 1/1 run-kW7Nta trong 8,08 s, "PB-06 W01" qua 2/2 run-torHcU trong 48,86 s. Harness thử có một lỗi đọc ký tự chọn cảnh sau khi xong tuyến, đã sửa và chạy lại. Tách công cụ thử khỏi production.
- D · test:plan, test:final --list và test:changed cùng `--session wind092d-xe --workers 1 --perf P2 --route porch --conditions xe092d --task phase --base 5697073 --scope landscape`. T2 Extended/P2 theo scene, landscape, decor, shell và phụ thuộc. PB-05A ước 1.458 s cho 79 ca khớp. Discovery 106 ca trong 21 tệp, 9 độc quyền. run-uOeEaI 1.520,90 s, static, 46 strategy, typecheck, lint, 307 unit trong 21 tệp và build qua. 95/97 chức năng qua, 2 FAIL ở PA-01, chưa chạy độc quyền hoặc P2.
- C sau lỗi · tests/browser/movement.spec.ts:65, đổi Z trong 500 ms sau Tiếp tục, 4,72 cm bàn phím và 1,85 cm stick. test:targeted cùng cờ với `--suite tests/browser/movement.spec.ts --name "PA-01 stop"` run-9DFUKK 35,75 s, bàn phím trượt 5,86 cm, stick qua. Cùng hai ca gốc với Playwright trên dist C đã đối chiếu hash, qua 2/2 trong 29,8 s. Kiểm hẹp phần blur/tiếp tục năm lần mỗi input mỗi bản, ghi ma trận từng rAF. C và D đều có lần vị trí khung tạm dừng khác khung tiếp tục, nhưng 0/10 mỗi bản thay đổi tiếp giữa lần đọc ngay sau tiếp tục và 500 ms sau. Có thể đọc trúng khung nội suy cũ. Chưa xác định nguyên nhân và chưa chứng minh lỗi assertion từng xảy ra ở C. Không can thiệp camera, chuyển động hoặc test. Giữ FAIL lần đầu và issue mới để kiểm dưới tải.
- D tiếp · Chưa có snapshot hợp lệ. Lập lại plan toàn diff và discovery, test:changed cùng cờ và `--reason "PA-01 resume matrix investigated on C and D, retain first failures, finish pending exclusive checks and P2"`. run-NFBVGr 644,18 s, exit 0 review-open. Cùng hash, tái dùng từ run-uOeEaI phần strategy, typecheck, lint, build, 21 tệp unit và 95 ca Chromium, hai PA-01 qua 14,1 / 12,7 s, 9/9 độc quyền qua, không bỏ ca. Ba mẫu P2 mới. Không dùng kiểm hẹp để thay nghiệm thu.
- Độc quyền · Nấu H10 lần đầu / lặp p95 33,4 / 33,4 ms. H12–16 xem trước 50 / 33,4 ms, đỉnh 102 draw. Vườn đầy 18,05 FPS trung bình, p95 66,8 ms, 95 draw đỉnh so với C 23,31 FPS, 50 ms và 94 draw. Kính 20 FPS trung bình, p95 66,7 ms. Các mẫu ngắn khác vị trí dừng có thể khác tải. [B](../09.2B/README.md) từng ghi p95 83,4 ms ở vườn. Chưa đủ căn cứ gán phần chậm cho gió hoặc chậu. Không gọi đây là P2.
- E · Kiểm trang offline, tám ảnh gồm hai tệp dùng chung, ba clip, SHA-256, dist và hồ sơ. test:plan --mode delta, test:delta với cùng session và workers 1, test:report cùng session. T0/P0 chỉ kiểm cập nhật tài liệu.

## Phần giữ mở

- **VA02D-01** · Phân loại PA-01 sau mất focus là lỗi tái hiện trên D, chưa xác định nguồn. Kiểm ma trận camera và pose cùng tick trước khi thay đổi trình bày khi pause/resume. Không cho qua phần phụ thuộc nếu còn lỗi điều khiển.
- **VA02A-01, VA02B-01/02, VA02C-01, VA02D-02** · 11.0/11.2 cần đo xen kẽ cùng nguồn, nhiệt, xung, cùng đường đi. Tách chi phí thông, alpha, bóng, phản chiếu, cập nhật buffer, vườn và kính đầy tải, khung đầu khi lia, nhắm đích và tải lạnh. Giữ VA-00A, VA-01, vấn đề mưa và bến. 11.4 kiểm Auto, chất lượng trên thiết bị đích, stress/soak theo gate 11. Không tự đóng issue hoặc mở 09.3.

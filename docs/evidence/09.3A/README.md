# VA-03A · Bàn tay, dụng cụ và chuyển động

**Cập nhật D104** · [Tinh chỉnh sau 1d50c88](polish/README.md) · [Review mới](review.html) · [Review cũ](review-1d50c88.html). Dừng kiểm thử theo yêu cầu. Phần dưới ghi lại lần bàn giao trước.

**PARTIAL · 20/12/2026** · [Mở review ngoại tuyến](review.html) · [Chi phí trước và sau](COST.md) · [Khung hình và hash](capture.json) · [Lượt đo](cost.json)

**Development Acceptance** · Theo [D103](../../DECISIONS.md), chủ dự án đã duyệt mỹ thuật **09.3** trên `79e6c81` và giao riêng năm nhóm 09.3A. Đã thực hiện cả năm nhóm trên cây làm việc, tự chọn mẫu kỹ thuật. Chờ chủ dự án duyệt mỹ thuật 09.3A. Sau bàn giao, chủ dự án cho phép commit và push 09.3A. Không mở 09.4, không deploy.

**Release Acceptance** · Chưa đạt gate chung. Giữ PA02-01 FAIL, 06A–08, VA-00A, VA-01–03 PARTIAL và các issue hiệu năng trước. Xem [vấn đề còn lại](../../KNOWN_ISSUES.md). Không suy PASS từ hình minh họa, unit riêng, mô phỏng touch hoặc kết quả thủ công.

## Hồ sơ theo nhóm và checkpoint

| Nhóm và ID | Đã thay đổi và đối chiếu | Vấn đề quan sát được và lần kiểm tiếp |
|---|---|---|
| 1 · PA-04, P01–08 | Xem chuỗi cửa nhà và kho 09.3. [handModel](../../../src/render/handModel.ts) dựng lòng bàn tay, đốt ngón thuôn, móng, ngón cái đối diện, cổ tay, áo xanh có vân dệt, nếp và chỉ. Các ngón có góc và mức khép độc lập. | Bản đầu có cạnh xuyên núm dù đỉnh đã thoát. Đổi dáng ôm núm, góc đốt và khoảng lùi, giảm tương phản sợi. Đã xem lại ở bản hai và bản bàn giao. Cần chủ dự án đánh giá nếp ngón cái và độ mềm khi nhìn cận. |
| 2 · PA-04, PB-01–03, P01–12 | [hands](../../../src/render/hands.ts) và [handMotion](../../../src/render/handMotion.ts) giải tay sau khi xác định tư thế cuối. Tách đu đưa, thở, xoay qua ±π, nâng khi nhảy, lực hạ khi đáp, rút và đổi tay. Chỉ thay lớp trình bày. | Khi gần tường, dụng cụ vẫn dùng phép thu đồng dạng quanh mắt. Chiều dài hai đoạn tính trong hệ tọa độ rig. Kiểm mốc sát tường, đổi nhanh khi nhìn lên và xuống, nhả và tạm dừng. Cần kiểm thêm các chướng ngại ở góc xiên. |
| 3 · H01–14, H16, A01 | [handContact](../../../src/render/handContact.ts), [tea](../../../src/render/tea.ts) và hands. Khóa mặt tiếp cận theo vật chuyển động. Tách ôm núm, kéo đứng, thanh ngang và chạm công tắc. Hai tay đỡ khay, xoay theo đồ, tay chính theo ấm, thìa, cốc. | Bản đầu khép tay khi ấm ở xa, đã chuyển sang tay mở. Kiểm trực quan [cửa](doors.webm) và [trà](tea.webm). Hai cánh kho, nhà và cửa sổ được lấy mẫu đỉnh lưới trong test. Chưa khẳng định mọi cạnh tam giác, góc cổng, ngăn kéo, đồ trang trí hay từng công thức đều hết xuyên. |
| 4 · PB-04/05A, F01–10/12, A01–05/07/08/11–13 | [hoeRig](../../../src/render/hoeRig.ts), [implements](../../../src/render/implements.ts), [gardenRig](../../../src/render/gardenRig.ts), [careRig](../../../src/render/careRig.ts). Hai tay nâng và bổ, kẹp hạt và mở ngón, đỡ bình cùng hệ với vòi, hái và chuyển quả vào giỏ. Tách vuốt theo loài, rải, rót, thu trứng, vắt sữa, lấy len, quét. | Đã sửa khoảng hở bán kính cổ túi, lớp bọc quai giỏ và đầu tay áo lộ ra khi cho ăn. [Vườn](garden.webm) có quả tạm trong giỏ. [Mè](care.webm) tăng gắn bó 5, ở xa nên chỉ làm cử chỉ. Đích IK vẫn trên khớp con vật, tay hiển thị dừng trước đích khi quá tầm. Kiểm riêng khoảng cách của chính mesh gần và xa. Cần xem từng loài ở nhiều tầm. |
| 5 · PB-05B, C01–13, FISH-01–05 | [fishingRig](../../../src/render/fishingRig.ts), [landingRig](../../../src/render/landingRig.ts) và hands. Đỡ đuôi cần ở −193 mm, nhả khi ném, bàn tay theo núm ở pha cá cắn và thu dây. Guồng tăng tốc từ lúc đã nắm, dừng khi buông. Giữ điểm khoen và phao. | Tay trái khuất khi lấy đà, đã đẩy cán ra trước và nâng nhẹ. [Clip](fish.webm) có giật, giữ, thu, nâng hồi vân 42,5 cm và thả. Một lượt trước bị đứt dây do giữ nút lâu, lượt sau nhả theo lực căng. Không sửa luật. Kiểm định lượng 3 m và 25 m. Clip ở cự ly khác, chưa kiểm hình tất cả góc ở hai biên. |

Mẫu được tạo trực tiếp bằng TypeScript và Three.js. Đã dò Blender qua PATH, registry, thư mục cài thông dụng và vị trí portable, không thấy bản dùng sẵn. Chọn tạo lưới theo lát cắt, tính sẵn các dáng gập và giải IK hai đoạn. Không cần cài Blender hoặc nhập tài sản khác. [Manifest](../../ASSET_MANIFEST.md) ghi quyền và chi phí. Không thay gameplay, save, inventory, giao dịch, phần thưởng, thời gian farm, hitbox, controller, logic câu hoặc cấu hình bảo mật.

## Cách xem và nguồn hình

- [Review](review.html) có bốn cặp WebP lossless tại bốn tiếp xúc trực tiếp. Đã đối chiếu RGB với PNG nguồn. Phần chênh góc máy và thời điểm được kiểm bằng ma trận view, projection, tick, môi trường, pha câu và hash dữ liệu nông trại. Mẫu gần và xa bổ sung bằng clip theo D91. Giữ nguyên [hồ sơ 09.3](../09.3/README.md).
- Chromium chạy dist production từ bản gốc sạch và bản ứng viên `Lake-ClehdcYQ`. Môi trường mô phỏng cố định V2 cho nhà và trại, V4 cho bến, seed 808. FOV 70°, Medium, 1366 × 768, DPR 1, HUD ẩn trừ bảng chọn cá. Mỗi ngữ cảnh có dữ liệu riêng. Điều hướng bằng phím, ngắm qua hàm nhìn của game, thao tác bằng phím tương tác. Tách ghi hình khỏi mọi lần đo FPS.
- WebM VP9, 1024 × 576, 20 hình/s, không âm thanh. Lấy mẫu mỗi 50 ms theo đồng hồ mô phỏng, không nội suy khung hình. Khi chờ chọn giữ hay thả, đồng hồ trình bày tiếp tục trong khi mô phỏng giữ nguyên ở tick 4249. Có cắt quãng chờ, di chuyển, đổi slot và đoạn thu dây kéo dài. Không dùng clip này để chứng minh tốc độ hiển thị thực hoặc độ trễ loa.
- [Dữ liệu](capture.json) ghi đầu và cuối từng đoạn, bản dựng và hash. Mã tạo tài sản nằm trong renderer. File thử, ảnh nguồn, lệnh chụp `audit.mjs`, mã đóng gói `gallery.mjs`, checkpoint chi tiết và log chẩn đoán ở `test-results/hands093a/` cục bộ. Không đưa ảnh trung gian vào bộ bằng chứng.

## Kiểm thử và quyết định

Base `79e6c81b4aad1785c07bb59f951ff984ef1ede92` trên main sạch. Session `hands093a-xe`, một worker, điều kiện `hands093a-xe-med`. Theo [chiến lược](../../TEST_STRATEGY.md) và [QA](../../QUALITY_ASSURANCE.md). T1/P0 ở C chỉ chẩn đoán, không gia hạn PASS.

- A · Xem plan và dùng `test:changed --baseline` T0/P2. Cabin run-QRc2Bv 242,15 s, garden run-FtcnW2 274,73 s. Dock run-5fHRen lỗi trước đo vì đi bộ quá 12 s. Kiểm riêng đường đi bản sạch rồi đo lại có lý do, run-ZwNX0r 245,43 s. Giữ lần trượt đầu.
- C · `npm run test:targeted` theo tên, cùng session và một worker. VA-03A ban đầu trượt 3 ca ở run-zfhq26, sau chỉnh chuyển động 6 đạt run-WHCJtA. H0 23, 07D 24, 07C 14 đạt. PA-04 trượt 5 ở run-bbmtml do sai bán kính, sau sửa đạt 20 run-Fck3cD. F08 2, PB-02 23, PB-05A 37, VA-03A chăm đàn 1 đạt. VA-03A trượt 2 ca mới về nhả đuôi cần ở run-7hMr1N, chỉnh tay vung ra ngoài rồi kiểm lại run-fKrFR8. Sau chỉnh góc, run-0bIL9G đạt 12, run-1rqLiu PA-04 đạt 20, run-MroUoi C02–08 đạt 2. PB-05B 3 và FISH- 4 đạt. Các lượt có ca trùng nhau, không cộng dồn thành độ phủ.
- Trong PB-02, ảnh chạm đất và bắt đầu dòng nước trùng khung gọi phát âm ở 12/30/60/90/144 Hz. Tương ứng khung 6/15/30/45/72 cho cuốc và 4/9/17/26/41 cho nước ở run-Frs09G. Đây là mốc gọi âm. Độ trễ loa và đồng bộ cảm nhận trên thiết bị thật UNVERIFIED. So snapshot khi có và bỏ renderer cho chuỗi cuốc, gieo, tưới, hái. Các thao tác khác dựa vào test domain và hồi quy.
- C · Typecheck, lint, build và `tests/browser/hands.spec.ts` lọc `PA-04 two arms` qua. Run-iuax87, Chromium 2/2 mới, 73,17 s. Đã xem ảnh tương tác có HUD gồm góc 65°, 70° và 90°, chuột, phím và touch mô phỏng. D91 giữ các khung chẩn đoán này trong test-results.
- C thủ công · Low 844 × 390 cảm ứng giả lập và High 1366 × 768 trên Chromium. Kiểm sáu slot, lặp bình, chuyển nhanh, blur, pause/resume, bật Hỗ trợ câu, Giảm rung và tắt âm. Pitch ghi nhận −1,42 đến +1,262 rad trên Low, ±1,42 trên High. Lượt WebKit 27.2 đầu không chạy được bộ đo chung do thiếu OscillatorNode, hết 30 s. Bộ đo riêng hình trên bản 2413 có sẵn hiển thị tay không và cần ở Low. Không có bản WebKit 2405 theo khóa Playwright dự án. Âm WebKit và máy iOS thật UNVERIFIED. Trang review chạy từ file, kiểm 390 và 1.366 px, đổi cảnh, kéo phím, mở tua và đổi tốc độ năm clip.
## Nghiệm thu D · T2 Extended và P2

```powershell
npm.cmd run test:plan -- --session hands093a-xe --workers 1 --perf P2 --conditions hands093a-xe-med --task phase --scope hands,world,farm,animals,fishing,cooking,decor --base 79e6c81 --route garden
npm.cmd run test:final -- --session hands093a-xe --workers 1 --perf P2 --conditions hands093a-xe-med --task phase --scope hands,world,farm,animals,fishing,cooking,decor --base 79e6c81 --route garden --list
npm.cmd run test:changed -- --session hands093a-xe --workers 1 --perf P2 --conditions hands093a-xe-med --task phase --scope hands,world,farm,animals,fishing,cooking,decor --base 79e6c81 --route garden
```

- Phạm vi tích lũy từ trước nhóm 1 gồm cả bếp, trang trí, world, vườn, vật nuôi và câu. Ước lượng PB-05A 1.458 s chỉ khớp 79 ca. Discovery 2,67 s chọn 106 ca Chromium trong 21 tệp, 9 ca chạy độc quyền, 0 ca tái dùng. Không chạy T3.
- **D FAIL** · run-BSOeUF, 2.104,30 s. Typecheck, lint, 46 kiểm tra bộ chọn, 409 unit trong 24 tệp đạt. Dùng lại build run-iuax87. 79/97 ca thường đạt, 18 trượt. CLI dừng trước các ca độc quyền và P2. Không có PASS toàn gói. Hash dist `70ebee4d189fb29acc0d674155bd9a1f1e6bbe78551e74fa4e3e348431b1a147`. Đã đối chiếu đầu ra với bản quay.
- **C bổ sung** · T1/P0, cùng session. Chỉ chạy 9 ca còn thiếu bằng `test:targeted` sau khi kiểm `--list`. Sáu lượt 578,29 s, 5 đạt và 4 trượt. Các suite cùng chuỗi lọc nằm trong bảng. Không dùng C để đóng D.

| Suite dưới tests/browser | Lọc bằng --name | Run | Qua / chạy |
|---|---|---|---|
| fishing.spec.ts | G05 complete fishing cycle | eotM3k | 1/2 |
| animals.spec.ts | chicken care, feed | hQB9hl | 1/2 |
| cooking.spec.ts | 07C H10 first and repeated cooking | As0TML | 0/1 |
| decor.spec.ts | 07D first and repeated preview | cB3XGD | 1/1 |
| depth.spec.ts | `full ` | NYckXL | 1/2 |
| farm.spec.ts | garden overview with all twelve beds | BsOnv9 | 1/1 |

Xem [106 ca với thời gian và lỗi lần đầu](TESTS.md). Tổng 84 đạt, 22 trượt ở lần chạy từng ID trong D và C bổ sung. Trong đó 17 lần đi tới điểm đích vượt 12 s ở `tests/browser/support.ts`, một lượt trang trí vượt 60 s, ba phản hồi bị thiếu và một mốc ánh sáng ban đêm chưa đạt 1 sau 20 s. Không sửa timeout, assertion, controller hoặc tốc độ trò chơi.

## Đối chứng các ca trượt

- Chẩn đoán cùng đường đi trên bản gốc và bản mới đều dừng gần z = 5,256 thay vì 4,86 rồi kẹt gần x = −0,994 khi cần −1,96. Cả hai vượt 12 s. Đây là một mẫu tái hiện, chưa đủ quy nguyên nhân cho cả 17 ca. Kiểm riêng vị trí công tắc cho lời nhắc đúng ở cả hai bản. D vẫn thiếu lời nhắc.
- Giữ nguyên ca kiểm thử, trỏ Playwright vào bản gốc qua `test-results/hands093a/compare.config.ts`, một worker. Mốc trời đêm trên bản gốc cũng trượt, đạt 0,9845 so với 0,9346 trên bản mới. Ca chăm gà trên mobile và Ô đất 06 trên touch đạt ở bản gốc nên kiểm hẹp lại trên bản mới.
- Kiểm T1/P0 hai ca riêng trên cùng dist ứng viên, không tính lại vào tổng. Run-jzvz98 87,49 s qua lời nhắc vuốt lần hai nhưng trượt ở `animals.spec.ts:123`. Nước còn 1 thay vì 0 sau 20 s. Run-vtPHWa 37,93 s lại thiếu Ô đất 06 sau 10 s ở `gardening.spec.ts:99`. Chưa loại trừ hồi quy. Hai lượt ghi vị trí riêng ở `plot.mjs` trên hai bản đều vượt 12 s khi đi bộ trước khi ngắm.
- Hai ảnh lỗi Ô đất 06 có tâm trên cỏ, lệch trái khỏi luống cà chua. Dùng kích thước thành luống và vị trí ba góc trong ảnh 844 × 390 để ước lượng tư thế sau kéo ở FOV 70°. `fit.mjs` cho x ≈ 19,88 và z ≈ −3,31, sai lệch chiếu mỗi trục dưới 6 px ở ba góc. Khi dùng [bộ chọn của game](../../../src/world/target.ts) qua `targetAt` trên địa hình tĩnh và cùng cử chỉ 469 × −58 px, đặt tại đích dự kiến (19,45, −3,82) cho ô 27 rồi 06. Ở vị trí ước tính, bộ chọn trả 27 rồi không có mục tiêu. Thử nghiệm không cần lưới bàn tay. Có khả năng trượt do điểm dừng khác nhau, chưa có log tư thế thực lúc lỗi để khẳng định. Không thay hình học va chạm hoặc nới góc chọn.

## Chi phí và đánh giá VA-03A

- Sau khi D dừng, dùng `npm.cmd exec --offline --call "node test-results/hands093a/measure.mjs p2 cabin garden dock"`. Gọi trực tiếp `perfContext` và `measure` của [bộ đo dự án](../../../scripts/test-performance.mjs) với các mốc A tương ứng, kiểm hash build và dist trước và sau từng tuyến. Ba mẫu 60 s mỗi tuyến. Cabin 225,17 s, garden 264,95 s, dock 242,13 s, cả lệnh 733,53 s. Không công bố PASS hoặc ghi cache nghiệm thu. [Chi phí và dữ liệu từng tuyến](COST.md).
- Iris Xe Medium có FPS trung vị khoảng 6 ở nhà và 12 ở vườn, bến. Không thấy giảm FPS trung vị trên ba tuyến. Số khung trên 100 ms tăng ở nhà và bến, giảm ở vườn. Cả ba tiếp tục khựng và dưới mục tiêu 45 FPS. Riêng xem trước đồ trang trí ở 1280 × 720, p95 lần đầu 450 ms, lặp 266,6 ms, số khung trên 100 ms từ 13 đến 16. Đây là chi phí trên toàn cảnh, chưa tách được nguyên nhân.

| Phạm vi | Đánh giá trên bản bàn giao |
|---|---|
| PA-04, P01–12, PB-01/02 | PASS các mẫu máy tính và touch giả lập ở bộ tay, chuyển slot, hình học và mốc gọi âm đã nêu. Độ tự nhiên và không xuyên ở mọi góc còn PARTIAL. |
| PB-03, H01–14/16 | PARTIAL. Hình cửa và trà, phím mở cửa và kiểm preview đạt. FAIL hồi quy chuột, touch, bếp và trang trí trong danh sách. |
| PB-04 và PB-05A | PARTIAL. Kiểm hình dụng cụ, giỏ tạm, tương tác gà desktop và vườn đầy đạt. FAIL ở một số đường đi và phản hồi chạm. |
| PB-05B, C01–13, FISH-01–05 | PARTIAL. Test khoảng cách, mốc dây, phao, G05 touch và thao tác nâng, thả trong clip đạt. G05 chuột FAIL trên đường đến bến. |
| PB-06, U04/U07, môi trường và hiệu năng | PARTIAL. Kiểm tắt âm, Giảm rung và Hỗ trợ câu trên Chromium. FAIL các ca đi bộ và mốc trời đêm đã nêu. Giữ PA02-01 FAIL. |
| Hồi quy và phát hành | D FAIL. Android/iOS thật, High trên máy đích, nghe âm thực, kiểm độc lập, stress và soak UNVERIFIED. Mỹ thuật 09.3A chờ chủ dự án. |

Điểm tiếp tục kỹ thuật là VA03A-03. Tái hiện đường đi, hướng ngắm và lời nhắc cùng bước mô phỏng trên hai build trước khi quyết định cách sửa. Giữ các ca trượt đến khi có bằng chứng hợp lệ. Kiểm lại phạm vi ảnh hưởng rồi lập plan tích lũy trước nghiệm thu. Dừng tại 09.3A.

## E · Bàn giao ngày 20/12/2026

- `npm.cmd run test:report -- --session hands093a-xe` trả 42 lượt CLI, trong đó 11 lượt lỗi, tổng 3.764,15 s. 110 lần chạy ca trình duyệt và 776 lượt qua unit có cả các ca chạy lại theo tên. Không cộng vào tổng ID nghiệm thu. Chín mẫu CLI là mốc trước. Chín mẫu sau và đối chứng thủ công tách riêng.
- `npm.cmd run test:plan -- --mode delta --session hands093a-xe --workers 1` báo thiếu snapshot hợp lệ sau D FAIL. Đã lập lại plan toàn diff theo lệnh D. Không chạy delta, không cấp PASS tài liệu thay cho D. Chỉ bổ sung hồ sơ sau D. Giữ nguyên executable, không lặp diện rộng khi chưa sửa được nguyên nhân.
- `node test-results/hands093a/validate.mjs docs/evidence/09.3A` đạt trên bản bàn giao. Đã kiểm cả bốn cặp ảnh, thời lượng và tua năm video, liên kết cục bộ, SHA-256 của 13 tệp hình và video cùng 14 tệp hai bản dựng. `git diff --check` sạch. Log chi tiết và checkpoint cục bộ ở `test-results/hands093a/`.

# 09.5A · Farming Visual Polish & Test Stability

[So hình và xem clip](review.html) · [Ma trận camera và chi phí](cost.json) · [Hồ sơ gốc](../09.5/README.md)

**Implementation** · PR #5 từ `5367d0e`. `2490bb1` tách probe D108. `2da1865` cập nhật vườn và giỏ. **Development Acceptance** · [D110](../../DECISIONS.md) theo D85, giới hạn ở phần bổ sung 09.5A. **Art Approval** · 09.4, 09.5 và 09.5A chờ chủ dự án. **Release Acceptance** · Chưa đạt. VA-05 PARTIAL, giữ các gate và issue trước đó.

## Chi phí cùng cảnh

| Tại khung hình chụp | 09.5 | 09.5A |
|---|---:|---:|
| V2 · draw call / tam giác | 71 / 1.889.563 | 71 / 1.889.563 |
| V5 · draw call / tam giác | 36 / 1.162.771 | 36 / 1.162.771 |
| Batch luống và cây trước culling · V2 / V5 | 1.297.910 / 927.134 | 1.297.910 / 927.134 |
| Tam giác mặt luống mỗi ô | 2.688 | 2.688 |
| 32 lưới gần / xa, byte | 2.759.328 / 625.488 | 2.759.328 / 625.488 |
| Texture ngoài mới | 0 | 0 |

Cùng phương pháp và [fixture 09.5](../09.5/README.md). Chromium 156.0.8078.79, Linux Cloud, SwiftShader, Medium, 1366×768, DPR 1, FOV 70°, tick 0, seed 808. Đối chiếu hash fixture và ma trận V2, V5, xà lách, cà chua. Ảnh từ bản dựng Vite chẩn đoán, ẩn HUD và tay. JPEG 96 sang WebP. Dùng `renderer.info.render` của pass màn hình. Số liệu là lát cắt của cảnh. Chưa đo frame time hoặc bộ nhớ GPU. Byte lưới chỉ gồm position, normal, color, index lứa đầu. Kênh độ mở lá thêm một float 4 byte mỗi chỗ instance được cấp phát. Shader có thêm phép tính UV, độ nhám và độ mở. Giữ nguyên batch, số mẫu texture và lưới để hạn chế chi phí.

## Quan sát và chỉnh sửa

- **Cà chua** · Bớt tròn nhờ vai quả có rãnh, độ dẹt theo nhánh, cuống nghiêng và đài cong. Sắc đỏ, cam và vai quả sáng xen nhau. Tông đỏ có độ nhám riêng trên vật liệu chung. Đầu chùm ở nhánh 4 và điểm tay cũ được giữ qua ba lứa. Dùng chung cách dựng quả với giỏ.
- **Xà lách và bắp cải** · Vòng đầu còn đỉnh lá nhọn, lá ngoài chìm sau búp. Vòng sau mở bản lá tới mép, uốn theo cả hai chiều, tách lá non sáng khỏi lá già và trải lá xanh xám quanh búp. Còn thấy cạnh đa giác và vài chỗ lá giao nhau khi nhìn rất gần.
- **Các giống khác** · So [32 mẫu](../09.5/catalog.webp) với V2/V5 và khung hái. Hướng dương quay gần như ngang ở góc V5 thử, đã giảm khoảng xoay. Giữ lưới cà rốt, dâu, hướng dương, khoai tây và bí đỏ. Chưa thấy căn cứ đổi thêm lưới. Cần xem chuyển LOD khi đi liên tục trên GPU thật.
- **Luống** · Seed theo chỉ số luống, cùng chuỗi lấy mẫu khi đổi giai đoạn, lứa hay khoảng cách. Xê dịch tối đa 31 mm mỗi trục, thêm nghiêng nhẹ và tách chiều cao khỏi bề ngang. Biến thiên UV đồng bộ màu và bump, hạt sỏi vẽ một lần trên tile cũ, rãnh bớt đều, giảm tối và bóng khi tưới đẫm. Độ ẩm chỉ cập nhật màu instance. Đất và cây trong kính đi chung đường render ngoài vườn. Không sửa đất địa hình, collision, raycast hoặc luật van.
- **Giỏ** · Từ góc chơi, quai cũ nghiêng chéo và khuất đáy. Đưa giỏ ra trước, xoay quai theo hướng nhìn, giữ trục treo thẳng và giảm biên độ bước chân. Sau vòng thử, dịch thêm về trái để tránh che cây. Cánh tay đưa quả theo cung vào miệng giỏ. Mỗi mẫu đã lưu hạ tay tối đa 2 mm. Nhịp lún thêm tối đa 9 mm tắt trong Reduced Motion. Giữ tối đa tám mẫu, chờ 60 giây hoạt động rồi mờ trong 20 giây. Không sửa camera, thời gian thao tác, yield, kho hoặc save. [Clip cũ](../09.5/farm.mp4) cho thấy cuốc, túi và vòi nước tiếp xúc hợp lý ở các khung đã xem. Không sửa ba dụng cụ đó.

[Clip giỏ](basket.mp4) · V2 Medium, 768×432, FOV 70°, 72 khung ở 15 hình/s, 4,8 giây, không âm thanh. Harness cục bộ cập nhật rig và game ở bước 1/60 s, lấy mỗi khung thứ tư, giới hạn xa 12 m. Đặt cây chín ở ô 05 trước mỗi lượt. Gọi perform và chờ flush IndexedDB xác nhận saved, thứ tự cà chua, dâu rồi cà rốt. Sau ba lượt có 3, 6, 8 mẫu. Thử thêm viewport 844×390 với HUD, tư thế di chuyển và Reduced Motion. Giỏ ở góc dưới trái, gần thanh công cụ, tâm ngắm trống. Đây là chẩn đoán rig, không xác nhận input thực, cảm giác cầm dài hạn, thời gian thực hay touch trên máy thật.

## D108 · Điều tra fingerprint

[Đối chiếu thành phần](cost.json) ghi tên khóa và nhóm hash đổi. Trên cùng dist, chạy Node với NODE_ENV chưa đặt, lấy fingerprint và distHash trước detect, sau detect và sau walkControl. Cả hai đối chứng Chromium trả báo cáo 11 sự kiện, không ghi nhận lỗi trang. Đối chứng chỉ chẩn đoán.

| Bản | Sau detect | Sau walkControl | Source và dist trong lượt |
|---|---|---|---|
| 5367d0e | Giữ nguyên | NODE_ENV từ chưa đặt thành development, đổi environment, build, shared, tests | Giữ nguyên |
| 2490bb1 | Giữ nguyên | Không có thành phần đổi | Giữ nguyên |

Khởi tạo Vite SSR để nạp support.ts đã đủ tái hiện lỗi trước khi preview. Môi trường nằm trong đầu vào build, kéo theo hash dùng chung và test. [Probe con](../../../scripts/test-probe.mjs) cô lập SSR, preview và Playwright với runner. Chỉ nhận báo cáo qua IPC sau khi tiến trình thoát thành công. Nếu đối chứng lỗi hoặc bị ngắt, không dùng nó để kết luận cả nhóm bị chặn. Giữ phép so fingerprint và dist cuối lượt, khóa theo renderer, phiên bản và project. Tách cache của `--diagnostic` vì pending có thể xóa PASS cũ ngay cả khi bỏ qua commit. Không xuất giá trị môi trường nhạy cảm.

[Regression](../../../scripts/test-hybrid.test.mjs) dùng Vite thật trong tiến trình con với NODE_ENV chưa đặt, development, production, gồm kết thúc thường, lỗi và bị ngắt sau khi gửi tin. Kiểm ba khóa riêng, hash cha ổn định, từ chối báo cáo dở dang, cô lập cache và checkpoint. Thay riêng source, lock, config, test hoặc dist trong cây tạm đều làm mất hiệu lực PASS. Giữ test renderer, phiên bản và browser theo project.

## Lịch sử chạy

Cloud Linux, một worker theo D108, session `dalat095a`. Giữ logs cục bộ trong test-results. Harness chụp, probe và video không cấp PASS.

- A · Checkout sạch, PR #5 trùng `5367d0e`. Plan ban đầu trên infra, farm, gardenTool, hands có 100 ID, trần 22 mới, 82 máy thật. Không đo P2 trên SwiftShader.
- C · `npm run test:strategy` đạt 77/77. Typecheck bắt lỗi kiểu Object3D trong assertion mới, đã sửa và kiểm lại. T1/P0 run-gW70Gs 7,70 s đạt 148/149. PA-04 đo cổ tay lệch 4 mm khi chạy hiệu ứng preview không có giao dịch. Giới hạn tải vào intent saved. run-bcgCvL 7,87 s đạt 91/91. Typecheck và lint đạt.
- D · Bổ sung scope shell, scene để rà cả tập ID gốc trên source mới. T2 Extended, P2 garden. 106 ID, tối đa 23 mới, 0 tái dùng, 87 cần phần cứng kể cả đối chứng. Ước lượng D107 873 s trên 23 ca, PB05A 1.458 s trên 79 ca. run-uGcbTD dừng sau 3,32 s ở liên kết hồ sơ chưa tạo, trước unit và E2E. Hoàn tất tệp đích và lập plan lại. Giữ cùng base và điều kiện.

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers
a=(--session dalat095a --base 5367d0e --task sub-phase --scope infra,farm,gardenTool,hands --workers 1 --route garden --conditions garden095a --perf P2)
npm run test:plan -- "${a[@]}"
npm run test:strategy
c=(--session dalat095a --workers 1 --suite tests/unit/hands.test.ts --suite tests/unit/graphics.test.ts)
npm run test:targeted -- "${c[@]}" --suite tests/unit/plants.test.ts --suite tests/unit/gardening.test.ts --suite tests/unit/contact.test.ts --suite tests/unit/farm.test.ts
npm run test:targeted -- "${c[@]}"
npm run typecheck && npm run lint
d=(--session dalat095a --base 5367d0e --task sub-phase --scope infra,farm,gardenTool,hands,shell,scene --workers 1 --route garden --conditions garden095a --perf P2)
npm run test:plan -- "${d[@]}"
slow_life_cloud_run npm run test:changed -- "${d[@]}"
d+=(--reason 'Completed the 09.5A evidence index linked from the handover. Static check stopped before any unit or browser execution.')
npm run test:plan -- "${d[@]}"
slow_life_cloud_run npm run test:changed -- "${d[@]}"
npm run test:report -- --session dalat095a
```

[Hàm thu hồi tiến trình Cloud](../../CLOUD_DEVELOPMENT.md) dùng cho preview. run-2Yst6c mất 714,55 s, exit 1, checkpoint mở. Kiểm tĩnh, chiến lược 77/77, typecheck, lint, 395/395 unit trong 23 tệp và build Lake-oYZogZd3.js đạt. Không có evidence trong dist. Không chạy full, tự retry, đổi timeout hoặc benchmark GPU.

### Chromium trên source mới

[22 ca đã chạy](results.json) · [Đối chứng walk](control.json) · [Hàng đợi 09.5A](hardware.json) · [Kết quả gốc 09.5](../09.5/TESTS.md)

| Kết quả | Số ID | Nhận xét |
|---|---:|---|
| PASS | 11 | 10 ID trước đây UNVERIFIED được thực thi mới và đạt. Ca HUD đạt ở build mới, vẫn cần đối chứng máy thật. Đủ 11 receipt trỏ tới run-2Yst6c sau kiểm hash cuối lượt. |
| FAIL | 11 | PB-02 và P08 dừng ở walk 12 s. Chín ca SAVE-01–05 timeout click 15 s, gồm Mở túi đồ 2, Lưu & khôi phục 4, Tạm dừng 3. Giữ FAIL, chưa đủ bằng chứng kết luận nguyên nhân chín ca. |
| BLOCKED_ENVIRONMENT | 42 | Đối chứng cùng renderer, ready, tick 0 → 40, Z gần 0 → −1,445 m, errors rỗng. D108 dừng nhóm chung sau hai timeout, tiếp tục nhóm độc lập. |
| DEFERRED_HARDWARE | 42 | 33 ca thời gian thực và 9 timing. P2 cũng hoãn. |
| UNVERIFIED / CACHED_PASS | 0 / 0 | Trong 106 ID của lượt mới. Không thay đổi 10 UNVERIFIED hoặc FAIL của lượt cũ. |

### Nghĩa vụ mở và điểm xét lại

- **VA-05, FARM-01–07, F03–13** · 60 ô trên ba preset qua bốn stage, đổi LOD và dựng lại cho cùng vị trí và màu. Kiểm mã hình học riêng trên 60 seed mỗi giống chín ở LOD gần, lứa đầu, khi đứng yên cho thấy đỉnh còn trong mép ô. Chưa xét hết clipping khi có gió, tương tác và camera đang di chuyển. Unit kiểm độ ẩm, tưới trong kính, lứa tái sinh, thu lặp, túi đầy, hủy và ghi lỗi. Vẫn phải kiểm hành trình tới ô 02, nhắm, thu khi túi đầy, nhổ, reload và trường hợp lưu thất bại trên máy thật.
- **VA-03A, E08-02, PB04-02, P06-02** · Đã kiểm unit vị trí tay, giỏ, đổi dụng cụ, giọt nước và contact. Cần kiểm thao tác đầu và lặp, đồng bộ âm thanh, camera, HUD và độ khựng khi thao tác hoặc chuyển stage. Kiểm lợi ích so với chi phí trên Iris Xe Medium với 60 ô. Giữ Low/Medium/High, Chrome, Edge, WebKit, Android/iOS thật, stress, soak và playtest theo kế hoạch tới 11 hoặc trước release. Không đóng VA-04, VA05-01/02, QA108-01 hoặc các issue 06–09.
- **Máy thật** · Tất cả 106 ID, project, suite và tiêu đề khớp danh sách cũ. Queue mới có 96 ID, 17 ưu tiên, gồm 95 chưa đạt và một ca HUD cần đối chứng. Dùng đúng source `2da1865` hoặc checkout có hash portable khớp, Windows Chromium GPU đã xác minh, một worker. P2 garden điều kiện `garden095a`, 3 × 60 s mỗi bản, cần baseline sạch tại `5367d0e`. Kiểm trước các ca urgent và đánh giá trước khi xét lại VA-05. Giữ riêng [queue 09.5](../09.5/hardware.json) và P2 từ `3ab06c7`, [D108 theo project](../testing/gpu-projects/README.md), [D107](../09.4/stabilization/README.md) cùng mọi nghĩa vụ khác nguồn. Không ghép hoặc chuyển PASS giữa máy.

```sh
npm run test:hardware -- --queue docs/evidence/09.5A/hardware.json --workers 1 --list
npm run test:hardware -- --queue docs/evidence/09.5A/hardware.json --workers 1
```

Đã kiểm danh sách 96 ID bằng lệnh thứ nhất. Chromium Cloud chặn URL file trực tiếp. Kiểm review qua HTTP localhost ở chiều rộng 1366, 844, 390 px, cả bảy ảnh tải được, hai thanh so sánh đổi vị trí, video dài 4,8 giây và trang không tràn ngang.

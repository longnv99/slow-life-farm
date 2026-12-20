# D108 · VA-05 · 20/12/2026

[Phạm vi và chi phí](README.md) · [Chẩn đoán W tại C](walk.json) · [Đối chứng tự động tại D](control.json) · [Hàng đợi máy thật](hardware.json)

## Lệnh và lịch sử

Cloud Linux, Node 24.22.3, Chromium 156.0.8078.79 SwiftShader, một worker. Tất cả các lượt CLI cùng session `dalat095`. Đường dẫn run bên dưới tương đối với test-results của workspace Cloud. Không cộng PASS trùng hoặc khác điều kiện.

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers
args=(--session dalat095 --base 3ab06c7 --task sub-phase --scope farm,gardenTool,hands --workers 1 --route garden --conditions garden095 --perf P2)
npm run test:plan -- "${args[@]}"
npm run test:targeted -- --session dalat095 --workers 1 --suite tests/unit/plants.test.ts --suite tests/unit/gardening.test.ts --suite tests/unit/contact.test.ts --suite tests/unit/farm.test.ts --suite tests/unit/graphics.test.ts
npm run test:targeted -- --session dalat095 --workers 1 --suite tests/unit/plants.test.ts --name strawberry
npm run test:targeted -- --session dalat095 --workers 1 --suite tests/unit/graphics.test.ts --name VA-05
npm run test:targeted -- --session dalat095 --workers 1 --suite tests/browser/farm.spec.ts --name 'full inventory preserves'
npm run test:plan -- "${args[@]}"
npm run test:changed -- "${args[@]}"
npm run test:plan -- --mode delta --session dalat095 --workers 1
npm run test:delta -- --session dalat095 --workers 1
```

- A · Probe trong sandbox không khởi động được Chromium. Ngoài sandbox nhận Cloud/software, 100 ID dự kiến, 22 tối đa. Không dùng build cũ hay FPS SwiftShader làm baseline P2.
- C · T1/P0. run-J4Dh62 (5,41 s, exit 1) 90 đạt, một lỗi mới ở dâu đang lớn lặp hoa. Sau đổi vị trí quả xanh, run-dj203i (2,40 s) hai ca dâu qua. run-yisYff (3,46 s) 60 ô qua. Selector mới phát hiện plants.ts chưa kéo theo graphics.test.ts. Đã bổ sung mapping. Ca CLI con trong sandbox trả stderr trống. Ngoài sandbox `npm run test:strategy` đạt 74/74.
- C · run-S5P7kK (47,00 s, exit 1). Ca túi đầy dừng tại farm.spec.ts:15 → support.ts:104, timeout 12 s khi W tới −4,83 m. Chưa tới bước hái hoặc xác nhận nhổ. Quan sát riêng đoạn đầu bằng [cách ghi D107](../09.4/stabilization/walk.mjs) trên cùng dist, rows(1080), lettuce 1979, 1366×768. Keydown → keyup từ tick 5 đến 35, Z ≈ 0 → −1,075 m, ready, errors rỗng. `head` trong trace là HEAD trước commit kèm diff triển khai. Giữ FAIL, không kết luận mất điều khiển hoặc sai thưởng từ timeout.
- D · T2 Extended / P2 garden. 106 ID, tối đa 23 mới, 0 browser tái dùng, 87 cần GPU kể cả đối chứng. D107 ước lượng 873 s trên 23 ID, PB05A 1.458 s trên 79 ID. run-coypUV (14,16 s, exit 1) dừng trước E2E vì fixture graphics.test.ts dùng Texture thay cho CanvasTexture. Sau sửa, typecheck, lint và run-zduvjK (2,69 s) đạt.
- Delta · run-z0R9e3 (31,75 s, exit 1) qua static, selector 74, typecheck, lint, 390 unit trong 23 file. Dùng lại build run-S5P7kK. Preview bị khóa trước khi chạy ca browser. Xác minh đúng PID 4827 từ targeted đã thành zombie, không con, cổng 4173 trống. Lưu khóa vào log. Xem test:report và plan resume, dùng [hàm thu hồi của Cloud](../../CLOUD_DEVELOPMENT.md). Không bỏ khóa kiểm thử, đổi timeout hay sửa assertion.

```sh
why='Verified stale Vite lock PID 4827 is zombie, no children, port free. Archived this lock and enabled Cloud subreaper for previews.'
npm run test:plan -- "${args[@]}" --resume --reason "$why"
slow_life_cloud_run npm run test:changed -- "${args[@]}" --resume --reason "$why"
npm run test:report -- --session dalat095
```

## Kết quả chính thức

run-ThjaM0, 682,93 s, exit 1. Dùng lại selector, typecheck, lint, 23 file unit và build. 22 ca được thực thi, 0 browser cache. Sau hai walk-timeout khác ID, đối chứng D108 ghi tick 0 → 35, Z 0 → −1,236 m, không lỗi console được ghi, điều kiện chung bị chặn. Dừng nhóm walk, tiếp tục nhóm độc lập. Không chạy full hoặc đo GPU.

| Chromium · 106 ID | Số | Diễn giải |
|---|---:|---|
| FAIL | 12 | PB-02, P08 timeout walk 12 s. Loading chờ footer 10 s. Chín ca SAVE-01–05 timeout click 15 s ở Mở túi đồ (2), Lưu & khôi phục (4) hoặc Tạm dừng (3). |
| BLOCKED_ENVIRONMENT | 42 | Cùng điều kiện walk bị chặn. |
| DEFERRED_HARDWARE | 42 | 33 ca realtime và 9 timing. |
| UNVERIFIED | 10 | Kết quả thô đạt, bị vô hiệu hóa khi kiểm hash cuối lượt. |
| PASS / CACHED_PASS | 0 | Không cấp PASS browser. |

Lỗi cuối `Inputs or dist changed during the run`. Đã kiểm lại SHA-256 của dist theo runner, khớp `fbf83810a11e948ed5d774962c53dd11cd3c277e33543cf4c419dea657216fd9`. portableSource cũng khớp hàng đợi. Trong tiến trình chẩn đoán riêng, gọi fingerprint trước và sau bước createServer và ssrLoadModule của [walkControl](../../../scripts/test-environment.mjs), NODE_ENV từ chưa đặt thành development, hash tests thay đổi. Đây là cơ chế tái hiện được, chưa ghi trực tiếp biến trong tiến trình D. Giữ nguyên khóa D108 và lỗi gốc. Không tự lặp các ca đã chạy.

SAVE-01 v5 đã kiểm bản hủy ghi, pending, previous, current v6, túi 2 cá chép, kho 1, kept 4 sau bấm đúp và reload. Trượt khi mở túi, chưa chứng minh UI ×2. Các ca timeout tại nút không chứng minh phục hồi thành công, cũng chưa cho thấy dữ liệu sai. Kết quả thô UNVERIFIED gồm farm corrupt, FISH-05, LIFE-02, SAVE-01 deposit, WebGL2 1366×768 và 667×375, hai fallback, W01 và W10. Xem các ID, tiêu đề, ưu tiên và nguyên nhân trong hardware.json. Giữ riêng lịch sử C, không thay FAIL bằng trạng thái chưa chạy tại D.

## Ma trận cần nghiệm thu tiếp

| AC / ID | Bằng chứng Cloud | Còn mở |
|---|---|---|
| FARM-01/02/03 · F03–07, F11–13 | Unit farm, gardening, expansion, loop, farm-session, environment và graphics. Guard, tick, pause, khô/ẩm, phân, mưa, van, khóa và tầm phun. | Lặp với thiết bị thật, qua lối kính lúc mở khóa, chuyển ô lúc giữ và nhả. |
| FARM-04/05/07 · F08–10 | Unit giới hạn lứa, double pick, túi đầy giữa dãy, hủy, ghi lỗi, không phát lại, snapshot và giỏ theo commit. | PB-02 và túi đầy browser trượt trước mục tiêu. Kiểm hủy nhổ, nhổ có xác nhận, reload, hai tab và giao dịch chậm trên GPU thật. |
| FARM-06 · VA-05 | 32 mẫu, hai LOD của ba lứa dâu/cà chua, ảnh và clip, 60 ô giữ ma trận khi chỉ thay ẩm, 11 đầu phun hợp lệ khi một ô đầy. | Độ rõ, clipping, gió, hướng sáng, thao tác liên tục desktop/touch, độ mỏi, thiết bị và Art Approval. |
| VA-03A · E08-02 · PB04-02 · P06-02 | Unit hands, gardening, contact. Mốc chạm tay/cuốc, hạt, vòi, giỏ, van và cue âm thanh. | Đồng bộ nghe nhìn, nhắm dưới tải, động tác đầu và lặp, khựng ô 02 và hiệu năng 60 ô. |

## Hàng đợi

106 ID, 22 ưu tiên. Dùng bản checkout cùng nguồn với tệp này, kiểm trước những mục urgent. Bù bằng GPU thật xác minh qua Chromium, Iris Xe Medium, cùng điều kiện garden095. P2 cần baseline sạch tại 3ab06c7 và sau sửa, 3 × 60 s mỗi bản. Dùng `--list` để đối chiếu danh sách trước khi chạy.

```sh
npm run test:hardware -- --queue docs/evidence/09.5/hardware.json --workers 1 --list
npm run test:hardware -- --queue docs/evidence/09.5/hardware.json --workers 1
```

Giữ riêng [D108 cũ](../testing/gpu-projects/README.md), [D107](../09.4/stabilization/README.md), VA-03A, các issue 06–09, Chrome/Edge thật, Android/iOS, WebKit, Low/Medium/High, stress, soak và playtest. Không ghép queue khác khóa nguồn. Chưa có Release Acceptance.

### Bước E

`test:report` ghi 23 lượt browser (1 C và 22 D), không có benchmark. Đối chiếu `test:hardware -- --queue docs/evidence/09.5/hardware.json --workers 1 --list` hiện đủ 106 ID. Mở review qua localhost, xác nhận bảy ảnh, hai thanh trượt và metadata clip 6,93 s. Chính sách Chromium chặn file:// trực tiếp. Plan delta nhận đúng diff tài liệu T0/P0, inputsMatch, openCheckpoint. Lệnh `npm run test:delta -- --session dalat095 --workers 1` chỉ kiểm tĩnh và giữ checkpoint thiếu bằng chứng theo D108.

# VA-08 · Kiểm thử phiên dalat098

[Ảnh và clip](review.html) · [Chi phí và thử màu](README.md) · [Quyết định D115](../../DECISIONS.md)

## A–C · Cloud Linux, một worker

**A** · Checkout ban đầu `32a36af`, cây sạch. Fetch và xác nhận main `baaa426` sau PR #7, tạo phase-09.8-effects. VA-08, W06/W07, V1–V6, bảo toàn câu, lưu, đồng hồ, thưởng, HUD và vùng che. Plan đầu trong sandbox không mở được context, preview bị EPERM. Chạy lại với quyền localhost đúng môi trường và cache Playwright. Chromium 156.0.8078.79 WebGL2 SwiftShader. T2 Extended 99 ID, Cloud tối đa 23 mới, 0 dùng lại, 80 phần cứng tính cả phần giao. D107 dự báo 873 s, PB-05A 1.370 s cho 72 ID. P2 porch hoãn cả hai bản. Chỉ lấy ảnh và bộ đếm ở baseline, không dùng FPS Cloud.

**B** · Mẫu kính, hiên và gợn, tinh chỉnh rồi áp dụng vào scene. Giữ gameplay, cấu hình AA, gương, bóng, cờ Reduced Motion và dữ liệu gốc. Cảnh báo Vite chunk lớn vẫn còn.

**C** · T1/P0. Lần đầu typecheck phát hiện kiểu level và listener dispose, đã sửa. Selector VA-08 kiểm scene, surroundings và graphics. `run-QMrJLc` FAIL 4,12 s, bộ lọc chứa dấu | bị escape thành chuỗi, bỏ qua 12/12, không tính PASS. Sửa bộ lọc và ghi reason. `run-unx3rI` 4,75 s đạt 12/12. W06 cắt toàn đoạn khi mưa 20 m/s theo bốn hướng, đi hai phía biên tại từng mái đã mở, có cả vệt bắn. W07 kiểm 10 chu kỳ mỗi preset, tạnh rồi vẫn ẩm, khô sau 26 giây, giới hạn và danh tính buffer, dispose geometry, material và instance, so farm trước/sau. Các ca trước về dấu chân, mái, gió, đèn và chuyển thời tiết được giữ nguyên.

### Tái hiện

Chạy từng dòng riêng từ gốc. Với đối chứng, sao chép cùng replay sang checkout sạch của mốc trước. Replay là chẩn đoán production có fixture, đầu vào bàn phím và góc nhìn, bước cố định 1/60 s, chỉ submit một số khung WebGL. Không dùng thay thế E2E, playtest liên tục hay benchmark. Mẫu AA và thử tắt từng hiệu ứng ghi riêng trên bản trung gian. Chỉ đưa ảnh đại diện cuối vào Git.

```sh
npm run test:plan -- --session dalat098 --workers 1 --task phase --base baaa426 --scope environment,scene,fishing --perf P2 --route porch --conditions iris098
node --test --test-name-pattern VA-08 scripts/test-strategy.test.mjs
npm run test:targeted -- --session dalat098 --workers 1 --suite tests/unit/surroundings.test.ts --name W0 --reason 'CLI escapes pipes, match W0 substring across VA-08 and legacy roof tests after TS corrections'
npm run build
# Trên baaa426
node docs/evidence/09.8/replay.mjs before glass,dock,low,storm
# Trên 7b60f43 sau build
node docs/evidence/09.8/replay.mjs final glass,dock,storm,dusk,home,garden,hens,dawn,reduced,high,touch,low
node docs/evidence/09.8/replay.mjs motion clip
node docs/evidence/09.8/replay.mjs journey route
```

### Đọc kết quả hình

[24 mốc](views.json) ghi ma trận, tick, trạng thái câu, cờ steady, hạt và hash PNG tạm. Đã xem sáu góc chuẩn, rồi cùng từng góc ở 12:00 quang và 21:00 mưa. Chromium không báo lỗi trang hay shader trong lượt này. Ảnh phụ dùng kiểm tra, không lưu cả ma trận ảnh. FOV 70°, sai khác vị trí chuẩn dưới 0,05 m.

| Góc | Tick chuẩn | Quan sát |
|---|---|---|
| V1 dawn | 100 | 05:45 sương và đèn Auto. Biển và hàng cây đọc được. |
| V2 garden | 750 | 10:00. Dâu chín và bình tưới rõ. Đêm mưa luống tối hơn, vẫn thấy hàng cây và mép luống. |
| V3 hens | 1565 | 08:00. Gà ở máng. Đàn di chuyển tự nhiên khi chạy tiếp, không khóa hoạt ảnh. |
| V4 dusk | 653 | 18:05 Waiting, sau đó Bite lúc trưa và Idle đêm mưa do mô phỏng tiếp tục. Dùng riêng dock 14:00 cùng lực, tick và pha chờ để kiểm phao. |
| V5 glass | 846 | Đi từ ngoài vào kính khi mưa, không thấy vệt xuyên mái, nền khô. Ban đêm còn thấy cây và trời qua vách. |
| V6 home | 195 | 21:00 đèn On, lò bật. Giữ nền và bàn khô khi chuyển qua trưa và đêm mưa. |

Vị trí và nội dung kiểm bằng replay, chưa đo lại pha mổ chính xác hoặc từng giá trị moisture tại tick chụp. Hạt đếm cả ngoài frustum. 102 vệt ở V6 đêm là đoạn trong vùng quanh camera sau kiểm mái, chưa qua depth test. Không có pixel đen tuyệt đối trong 24 ảnh, vẫn có vùng chạm trần một kênh, rõ nhất ở V3 trưa (8.396 pixel, không có pixel trắng cả ba kênh). Đèn hiên đêm có 27 pixel trắng. Không khẳng định mọi highlight đều dưới trần. Xem lại độ sáng đèn, thóc và màu tay trên màn hình thật.

Mẫu `reduced` dùng prefers-reduced-motion, ghi nhận steady true, 0 hạt ambient, 133 đoạn ở hiên. Đã xem thêm Low, High, touch ngang Low. [Mười chu kỳ](cycles.json) dùng CDP riêng, không dùng làm acceptance phần cứng.

[Tuyến qua mái](journey.json) · Đổi trưa khô sang 21:00 mưa trong 14 giây, đèn manual rồi Auto. Mở nhà, đi vào z=4,019, quay ra qua mép hiên z=−2,120 và −2,529, đi tiếp đến −4,914. Mở kho, vào (−17,004, 4,096) và ra (−17,004, −0,320). Đã xem HUD, cửa, bên trong, lối ngoài và hai ảnh tại mép mái. Không thấy mưa trong phòng. Đây là replay, kiểm chuyển động liền mạch hai chiều trên máy thật vẫn cần làm.

[Clip Low](rain.webm) · Camera (−2,65, 2,13, −4,9025), góc ngang 0,5 rad, pitch −0,07, mưa 14:00. 72 PNG canvas khác hash từ tick 484 đến 768, bước 4 tick, 66 khung có lá. VP9 854 × 480, 15 hình/s, 4,8 giây. ffprobe giải mã đủ 72 khung. Clip không có DOM hoặc âm thanh.

## D · T2 Extended / P2 porch

Plan toàn diff tính từ `baaa426`, cùng cờ như A. 106 ID, 23 mới tối đa, 0 tái dùng, 87 ID phần cứng có giao. D107 873 s cho 23 ID và PB-05A 1.458 s cho 79 ID là ước lượng. [run-gGAzNx](results.json) 1.045,43 s thực tế, một lượt rộng, exit 1. Static, 80 strategy, typecheck, lint, 423 unit trong 23 file và build production PASS. Không cộng 12 unit C vào tổng. P2 hoãn. Không chạy full, T3, đo FPS hoặc gọi lại hàng đợi cũ.

```sh
npm run test:changed -- --session dalat098 --workers 1 --task phase --base baaa426 --scope environment,scene,fishing --perf P2 --route porch --conditions iris098
```

Đã chạy 23 ID Chromium, **6 PASS, 17 FAIL**, 83 DEFERRED_HARDWARE, 0 BLOCKED_ENVIRONMENT, 0 UNVERIFIED trong phân bổ này. Máy thật và acceptance tổng thể chưa xác minh. 6 PASS gồm bảo toàn farm hỏng, FISH-05, fallback thiếu WebGL2, settings hỏng, VA-02 W01 và W10. Các đường dẫn test-results trong JSON là nguồn tạm của runner.

| Nhóm FAIL | Số | Quan sát |
|---|---|---|
| Đợi thế giới | 11 | SAVE và LIFE-02 trong inventory.spec.ts dừng tại open → [waitForWorld](../../../tests/browser/support.ts#L79), 15 s. Chưa tới giao dịch. |
| Di chuyển | 3 | PB-02, P08, PA-01 keyboard hết 12 s trong [walk](../../../tests/browser/support.ts#L104). |
| HUD | 1 | Loading hết 10 s chờ footer. [Control độc lập](control.json) thấy HUD ở 17.956,6 ms, timeout 15 s, không có bằng chứng tick chậm đủ điều kiện chặn nhóm. |
| WebGL2 | 2 | 1366×768 hết 60 s lúc đọc GPU, 667×375 lúc screenshot sau kiểm bố cục. Cả hai giữ FAIL. |

So ID với [09.7A](../09.7A/results.json), 14 ca vẫn FAIL, 2 từ PASS sang FAIL gồm SAVE-01 deposit while pending (dòng 279, trước khi cất vật phẩm) và 667×375. PA-01 keyboard từ BLOCKED_ENVIRONMENT sang FAIL. [09.6A](../09.6A/INVESTIGATION.md) đã ghi nhận dạng lỗi tương tự. Có thể liên quan chi phí dựng cảnh đầu. Chưa tách nguyên nhân hoặc loại trừ regression. Không đổi thời hạn, không retry, không quy toàn bộ cho SwiftShader. Chưa có bằng chứng mất save hay sai thưởng. Giữ chặn nghiệm thu, kiểm trước khi tích hợp phụ thuộc.

## E · Bù trên Windows

Dùng Chromium Iris Xe thực với cùng preset, kích thước, điều kiện và browser ở hai checkout. Chạy baseline P2 ở `baaa426` sạch trên máy thật, giữ bằng chứng và cache. Ở commit bàn giao cùng source với `7b60f43`, dùng [queue](hardware.json) riêng của D. Nếu lấy đúng code commit thì chép queue từ commit hồ sơ. Giữ checksum và ID. 100 ID gồm 23 ưu tiên, không nhập queue cũ.

```powershell
# baaa426
npm run test:plan -- --session iris098base --workers 1 --baseline --perf P2 --route porch --conditions iris098
npm run test:changed -- --session iris098base --workers 1 --baseline --perf P2 --route porch --conditions iris098
# 09.8
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/09.8/hardware.json test-results/hardware-dalat098.json
npm run test:hardware -- --queue test-results/hardware-dalat098.json --workers 1
```

Kiểm SAVE-01 pending, reload và giữ đúng một cá, bảo toàn bản gốc khi lỗi, hai writer, nhập và phục hồi, LIFE, PB-02 và khóa câu. So loading, HUD, các ca 667×375, PA-01, W06/W07 qua mọi mép mái theo hai hướng, mưa xiên khi mở cửa và nhìn ra ngoài, khô → mưa → tạnh, lần đầu và lặp, di chuyển liên tục, đèn, đom đóm gần bờ, độ rõ dây và phao khi kéo cá, độ mỏi mắt, Reduced Motion, chuột và touch. Kiểm compile, fill và từng pass Low, P2 porch 3 × 60 s mỗi bản, heap phiên dài và sau khi rời scene. Xét lại cùng chủ dự án khi có kết quả. Android/iOS thật UNVERIFIED đến 11 hoặc trước release.

### Kết phiên

`npm run test:plan -- --mode delta --session dalat098 --workers 1` xác nhận chỉ tài liệu, đầu vào khớp, T0/P0. `npm run test:delta -- --session dalat098 --workers 1 --reason "E docs and evidence only, preserve open D checkpoint"` · run-IlFvcD, 2,23 s, static PASS, exit 2 do D còn mở. `npm run test:report -- --session dalat098 --workers 1` ghi bốn lượt 1.056.531 ms, một lượt rộng, 23 ID Chromium đã chạy, không tái dùng browser, không benchmark. 435 lượt unit đạt gồm 12 ca lặp ở C. Chromium Cloud chặn file://, kiểm qua HTTP cục bộ ở 390 và 1366 px, tải đủ tám ảnh, bốn thanh kéo, nút đổi cả trang và clip 4,8 s, không tràn ngang.

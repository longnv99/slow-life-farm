# D108 · Kiểm thử Cloud và Local

**Phạm vi** · Hạ tầng độc lập trên main `ac9c65e`, nhánh `infra/hybrid-testing-strategy`. [Cách dùng](../../TEST_STRATEGY.md) · [Cách phân loại](../../QUALITY_ASSURANCE.md) · [Đối chứng D107](../09.4/stabilization/README.md). Không đổi mã nguồn game, đồ họa, ngưỡng thời gian, assertion hay dependency. PR #3 đã nằm trong main ở thời điểm mở nhánh. Giữ VA-04 PARTIAL.

## Mô phỏng

Chạy `npm run test:simulate` ở gốc. [Kịch bản](../../../scripts/test-simulation.mjs) dùng catalog Chromium thu bởi Playwright, cùng bộ chọn nghĩa vụ và đồ thị import trên cây hiện tại, không mở game. V2 chạy toàn bộ cột bắt buộc khi thực thi phần chức năng. D108 giữ cột đó, tách tối đa số ca Cloud, danh sách cần máy thật nếu phần độc lập đều đạt và các mẫu trùng. Bốn mẫu là một loading, hai hành trình đi bộ và tối đa một hành trình tiếp theo. Số Local có thể tăng khi ca độc lập không đạt. Không tính trùng để tuyên bố giảm số AC.

| Tình huống | T / P | File unit | Chromium bắt buộc trước và sau | Cloud tối đa | Local tối thiểu | Giao nhau | Giây Cloud lịch sử của phần chuyển hẳn |
|---|---|---:|---:|---:|---:|---:|---:|
| Tài liệu và evidence | T0 / P0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Sửa nhỏ cast.ts | T1 / P0 | 19 | 0 | 0 | 0 | 0 | 0 |
| Model cây trồng plants.ts | T2 Standard / P1 | 17 | 66 | 18 | 52 | 4 | 2.888 |
| Shader water.ts | T2 Fast / P2 | 8 | 30 | 12 | 22 | 4 | 1.241 |
| Lưu world.ts | T2 Extended / P0 | 18 | 92 | 19 | 77 | 4 | 4.585 |
| Đóng bước con cần câu | T2 Fast / P1 | 10 | 12 | 7 | 9 | 4 | 385 |
| Đóng phase gồm shell, hồ, vườn và cần | T2 Extended / P2 | 23 | 106 | 23 | 87 | 4 | 5.247 |
| D107 với helper chung và hồ | T2 Extended / P2 | 14 | 106 | 23 | 87 | 4 | 5.247 |

Các mẫu tổng hợp chỉ mô phỏng đường dẫn và ý định. Không dùng thay base thật. Trường hợp D107 tái tạo phạm vi Chromium, số file unit ở dòng này thuộc diff mô phỏng, khác lượt cũ có 22 file. Hàng cast chạm nhiều import bắc cầu nhưng không yêu cầu E2E với task fix. Không cộng thời gian giữa các hàng.

**Cách ước tính** · Ghép chính xác tên spec và tên ca với [log gốc](../09.4/TESTS.md). 83/106 ca không cần khởi động trên Cloud trong mẫu D107. Tổng của 83 thời lượng đó là khoảng 5.247 giây, tức 87 phút 27 giây. Đây là thời gian chạy trên Cloud có thể tránh ở điều kiện cũ. Chưa trừ chi phí thu danh sách, browser probe, đối chứng hay thời gian trên máy thật. Không phải số đo tiết kiệm toàn dự án hoặc tỷ lệ quota. Tất cả 98 FAIL lịch sử còn nguyên.

## Kiểm chứng thực thi

Môi trường Cloud Linux, Node 24.22.3, Chromium 156.0.8078.79, ANGLE Vulkan SwiftShader, một worker. Session `hybrid108`. Dùng hàm thu tiến trình con theo [quy trình Cloud](../../CLOUD_DEVELOPMENT.md). Mã `85cad37` cho lượt D. T2 Standard/P0. Thay đổi giao thức nhận diện trong sample.ts kéo theo depth qua import. 15 ID, gồm 2 ca đo độc quyền, 5 file unit. Dự báo 7 mới trên Cloud, 0 tái dùng browser, 12 cần máy thật gồm 4 mẫu. PB-05A có 328 giây cho 14/15 tên. D107 có 302 giây cho 7/7 mẫu. Đó là hai bộ dữ liệu khác nhau.

- B · run-95r4jv trượt lint do khai báo lại biến toàn cục performance trong script. Đã gỡ khai báo thừa. run-QObu6d qua static, typecheck và lint.
- C · run-HGH6T3 build và chạy WebGL2 thật cho shader VA-02 W01. PASS trong 1,043 s, lệnh 12,37 s. Cùng lệnh lần kế kiểm receipt còn hạn, CACHED_PASS 4,60 s, 0 ca chạy mới. Chênh 7,77 s trên mẫu này gồm cả build. Hai lượt vẫn xác minh browser và danh sách.
- D · run-cxZe3N qua static, 60/60 chiến lược, typecheck, lint, 65/65 unit. Dùng lại build đã kiểm hash. Kết quả browser bên dưới giữ cả lỗi và ca chưa chạy.

| Mẫu chạy thật tại D | Giây | Kết quả và vị trí dừng |
|---|---:|---|
| Loading | 17,542 | FAIL, chờ footer 10 s |
| PA-01 bàn phím | 53,182 | FAIL, walk 12 s |
| PA-01 cần ảo | 69,379 | FAIL, hết 60 s khi nhả chạm trong walk |
| Depth duck eggs | 65,029 | FAIL, walk 12 s ở ca bổ sung |
| FISH-05 | 31,931 | PASS, giữ cá chờ khi đầy túi đến khi thả |
| SAVE-01 v5 | 65,834 | FAIL, snapshot đúng sau reload, click Mở túi đồ trượt 15 s |
| SAVE-01 v6 | 32,621 | PASS, cất hạt, reload và chỉ nhận một cá |

**Kết quả gốc** · Lệnh D 393,932 s, exit 1. Hai PASS, năm FAIL, tám DEFERRED_HARDWARE. Không có snapshot D hoặc mẫu GPU. Kiểm tập ID từ discovery, báo cáo nhóm và danh sách bàn giao, đủ 15 ID và cả năm lỗi. Cả ba ca độc lập vẫn chạy sau khi bốn mẫu đầu trượt. Giữ log gốc. Không quy lỗi click, HUD hay ngắt chạm cho cùng nguyên nhân.

**Sửa sau D** · Ở `85cad37`, chỉ xét đối chứng sau hai hành trình đầu. Lỗi cần ảo ở bước nhả khác lỗi chờ tọa độ nên chưa đủ hai timeout trùng. Mẫu thứ ba mới bổ sung timeout trùng thứ hai. Đã sửa ở `f1e83fe` để xét sau mẫu bổ sung và chặn đối chứng lặp. Dùng lại bản ghi thực của run-cxZe3N qua hàm xử lý đã sửa và chạy một [đối chứng mới](hybrid-control.json) cùng build, vẽ đầy đủ, ngoài số ca E2E. Không thay đổi nhật ký lượt D.

**Đối chứng** · HUD ở 14,489 s. W xuống tại 23,675 s. Sau 11,003 s có 15 tick, z −0,414 m. Sau 16,432 s có 20 tick, z −0,616 m. Chờ tọa độ hết 12 s. Không có lỗi console. Kết quả xét lại là 2 PASS, 5 FAIL, 6 BLOCKED_ENVIRONMENT cho sáu hành trình depth chưa chạy cùng điều kiện và 2 DEFERRED_HARDWARE cho hai lượt đo độc quyền. Không chuyển FAIL thành trạng thái khác. Trường hợp hai mẫu đầu cùng lỗi, kiểm thử tự động cũng xác minh mẫu thứ ba bị chặn trước khi mở worker.

**Xác minh sau sửa** · Bộ chiến lược đạt 61/61, gồm kiểm D107 và timeout trùng tới muộn. run-LR44YG qua static, typecheck và lint. Plan delta phát hiện thay đổi script và giữ T2 Standard/P0. Discovery trên toàn diff trùng 15 ID, không chạy lại bảy ca hoặc toàn bộ 106. Không dùng lại snapshot cũ làm nghiệm thu cho runner mới. Đã kiểm rằng `test:hardware --list` với cùng tệp hai lần chỉ chọn 13 ID, hai độc quyền, không chạy ca nào trên Cloud. Không có kết quả Windows hoặc GPU thật. Chưa kiểm phục hồi tiến trình Windows bị ngắt giữa lô, video review trên máy thứ hai hoặc đo P1–P3 thật.

## Chạy lại

```sh
npm run test:simulate
npm run test:strategy
npm run test:dev -- --session hybrid108 --workers 1
npm run test:targeted -- --session hybrid108 --workers 1 --suite tests/browser/surroundings.spec.ts --name "vertical clearance"
npm run test:plan -- --session hybrid108 --workers 1 --base ac9c65e --task sub-phase --scope infra
npm run test:changed -- --session hybrid108 --workers 1 --base ac9c65e --task sub-phase --scope infra
npm run test:plan -- --mode delta --session hybrid108
npm run test:report -- --session hybrid108
```

Trên Windows cùng mã `f1e83fe` hoặc commit tài liệu đi kèm, dùng một lệnh sau khi cài đúng dependency và browser. [Danh sách 13 ca](hybrid-hardware.json) được lập cho cây mới sau khi so khớp đủ ID với báo cáo cũ. Chỉ chuyển nghĩa vụ kiểm lại. Năm ca FAIL được ưu tiên. Không sao chép PASS. Nếu checkout đã thay đổi, tạo plan theo diff hiện tại. Đây là phần kiểm lại hạ tầng, không phải toàn bộ nghiệm thu đồ họa 09.4.

```powershell
npm run test:hardware -- --queue docs/evidence/testing/hybrid-hardware.json --workers 1
```

Khi cần snapshot D riêng trên laptop, dùng `test:final` với đúng cờ của lượt D ở trên. Kiểm lại máy và các lỗi theo [QA](../../QUALITY_ASSURANCE.md). Không dùng D108 để kết luận P2 dock, đóng VA04-01 hoặc thay quyết định mỹ thuật.

# D108 · Xác minh GPU theo browser project

20/12/2026 · `infra/hybrid-testing-strategy` · [Chiến lược](../../../TEST_STRATEGY.md) · [Đợt D108 đầu tiên](../hybrid.md) · [Kết quả Cloud](cloud.json) · [Hàng đợi hiện hành](remaining.json)

## Tái hiện và sửa

Trên `d0b5a4f`, hàm phát hiện đã đọc được chuỗi GPU Chrome và Edge nhưng chỉ xét `browsers.chromium?.type` để bật chế độ phần cứng. Lệnh bù dừng trước khi phân bổ được ID của các kênh khác. Trong cấu hình hỗn hợp, trạng thái chung còn chi phối việc chia nhóm, số worker và xét phép đo.

Trên `3bfac01`, probe dùng đúng kênh được chọn. Khóa PASS, phân bổ, nhóm Playwright và số worker xét riêng project. P1–P3 vẫn yêu cầu Chromium trên máy local, kiểm lại renderer canvas lúc đo và khi đọc mẫu. Runner ghép ID đã thu tại máy nhận và giữ ưu tiên ca lỗi. Lệnh bù có checkpoint riêng, ghi tệp còn thiếu ở thư mục mới, không tạo snapshot D.

### Thí nghiệm đối chứng P0

Cùng host Local giả lập, một ID WebGL2 cho mỗi project, cùng chuỗi `ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)`, hàng đợi chỉ phần cứng. Bảng đếm số ID đủ điều kiện trên tổng số đã chọn. Đây là phép kiểm logic, không xác nhận GPU thật.

| Project | Trước | Sau |
|---|---:|---:|
| Chromium | 1/1 | 1/1 |
| Chrome | 0/1 | 1/1 |
| Edge | 0/1 | 1/1 |
| Chrome + Edge | 0/2 | 2/2 |
| Chromium + Chrome + Edge | 3/3 | 3/3 |

[Ca hồi quy](../../../../scripts/test-hybrid.test.mjs) còn kiểm Chrome phần cứng cùng Chromium SwiftShader và Edge llvmpipe, tổ hợp ngược, softpipe, renderer bị ẩn, thiếu WebGL2, lỗi khởi động, host chưa rõ, cờ thủ công và chẩn đoán. GPU của một kênh không cấp phép cho kênh khác. Test kiểm các nhánh từ chối P1–P3 trước khi có lệnh đo. Đổi phiên bản hay GPU của một kênh làm mất quyền tái dùng của kênh đó. Checkpoint xét toàn tập project, nguồn, dist, hàng đợi và điều kiện chạy.

## Kiểm chứng Cloud

Linux, Node 24.22.3, Chromium 156.0.8078.79, ANGLE Vulkan SwiftShader, một worker. Giữ nguyên timeout, assertion, Playwright config và build. Không chạy đủ 106 ca E2E hoặc đo GPU.

- `npm run test:strategy` đạt 73/73, tăng từ 61 ca. Không skip. `test:dev` ở run-1Eh11J qua static, typecheck và lint trong 24,98 s. Không mở browser cho bước này.
- `test:targeted` ở run-Hq28hI chạy đúng một ca Chromium VA-02 W01 vertical clearance. PASS 1,359 s, cả lệnh 9,58 s. Dùng build CACHED_PASS của run-HGH6T3. Phạm vi C không cấp snapshot.
- `--project chrome,edge --list` ở run-7zilkg thu đúng hai ID cho 1366x768, không thăm dò Chromium. Cả hai kênh vắng trên máy này. Lấy hai ID làm đầu vào kiểm đường đi của hàng đợi. `test:hardware` và cùng lệnh với `--resume` ở run-hormH9 và run-RNTUKk đều trả exit 2, đúng hai UNVERIFIED, 0 ca chạy, 0 PASS. So khớp từng ID và checksum tệp gốc, hai tệp còn thiếu ở thư mục riêng. Không dùng hàng đợi thử này làm nghĩa vụ game.
- D ở run-2JgmSB, T2 Standard/P0, base `d0b5a4f`. Static, 73/73 chiến lược, 65/65 unit trong 5 tệp đạt. Typecheck, lint và build CACHED_PASS đúng khóa. Kế hoạch 6/6 Chromium, ước lượng D107 là 242 giây chạy nối tiếp, chưa tính khởi động và công cụ.

| Ca T2 | Thời gian ca | Kết quả |
|---|---:|---|
| Loading | 17,573 s | FAIL ở `loading.spec.ts:46`, chờ footer 10 s |
| PA-01 bàn phím | 62,956 s | FAIL ở `support.ts:104`, chờ tọa độ 12 s |
| PA-01 cần ảo | 70,637 s | FAIL sau khi hết ngân sách 60 s, phiên CDP đã đóng khi nhả chạm ở `support.ts:125` |
| FISH-05 | 36,453 s | PASS, giữ phần thưởng khi đầy túi, thả cá sau reload |
| SAVE-01 v5 | 74,330 s | FAIL ở `inventory.spec.ts:81`, click Mở túi đồ hết 15 s. Trước đó đã qua kiểm bản lưu sau rollback, schema 6, số cá trong túi và kho, nhật ký sau reload. |
| SAVE-01 v6 | 18,623 s | FAIL ở `support.ts:79` khi vào thế giới lần đầu, hết 15 s trước thao tác cất đồ. |

`npm run test:changed -- --session gpu108 --workers 1 --base d0b5a4f --task fix --scope infra` trả exit 1 sau 310,971 s. **1 PASS, 5 FAIL**. PA-01 cần ảo trượt ở bước nhả chạm nên không thỏa điều kiện hai timeout chờ tọa độ. Không mở đối chứng W hoặc đổi nhãn lỗi. Khi thu cây trợ năng sau lỗi v6 đã có hộp thoại cá chờ và nút cất đồ. Điều này không chứng minh đủ footer và chương trình WebGL2 trong hạn. Điểm dừng ở lần mở đầu đã có trong [đối chứng D107](../../09.4/stabilization/README.md). Trên cùng sáu ID ở lượt D108 đầu tiên có 2 PASS, 4 FAIL. Khác biệt là SAVE-01 v6. Giữ cả hai lượt.

**Đối chứng v6** · `test:targeted` với `--suite tests/browser/inventory.spec.ts --name "SAVE-01 deposit" --project chromium --workers 1` và lý do tách khỏi worker trước đó. Run-kff28i FAIL sau 18,735 s ở đúng `open → waitForWorld` trước giao dịch, cả lệnh 27,80 s. Có thể tái hiện mà không chạy v5 trước. Chưa xác định nguyên nhân gốc chỉ từ hai timeout. Không có bằng chứng sai giao dịch ở điểm dừng này, các assertion còn lại của v6 chưa được xác minh trong phiên.

Đợt mô phỏng sau sửa giữ nguyên tám dòng [bảng D108](../hybrid.md). Mẫu D107 có 106 nghĩa vụ, tối đa 23 ca Cloud và 87 ca máy thật, 4 ca giao nhau. Chỉ thu tên qua Playwright, không thực thi ma trận. Khi kiểm `--list` ở run-QbYvL8, gộp tệp hiện hành với 5 mục của lượt D vẫn thu đúng 14 ID, 2 ca độc quyền, 0 ca được cấp quyền chạy phần cứng trên SwiftShader. Trong 14 ID có 13 mục lịch sử và SAVE-01 v6. Giữ ưu tiên cho cả 6 lỗi.

## Phạm vi còn lại

[Hàng đợi](remaining.json) đã được lập lại cho mã `3bfac01`. So sánh với `f1e83fe` xác nhận game, asset, test, cấu hình Playwright và dependency không đổi. Checksum cũ không hợp lệ với runner mới. Kiểm tệp cũ ở nguồn tương ứng, thu lại danh mục Playwright, so khớp chính xác ID, project, file, tên và chọn lại các nghĩa vụ còn mở. Giữ mọi lỗi trong hồ sơ trước, không chuyển PASS. Tệp mới chỉ ghi công việc còn thiếu và không xác nhận kết quả nghiệm thu. Bản gốc vẫn ở [hồ sơ đầu tiên](../hybrid-hardware.json).

Lệnh tham chiếu cho các lần kiểm phù hợp, ở gốc dự án. Hai dòng đầu kiểm chọn ID và một ca chức năng. Dòng cuối chỉ liệt kê hàng đợi đã lập lại.

```sh
npm run test:targeted -- --session gpu108 --workers 1 --suite tests/browser/scene.spec.ts --name "1366x768 renders WebGL2" --project chrome,edge --list
npm run test:targeted -- --session gpu108 --workers 1 --suite tests/browser/surroundings.spec.ts --name "vertical clearance" --project chromium
npm run test:plan -- --session gpu108 --workers 1 --base d0b5a4f --task fix --scope infra
npm run test:report -- --session gpu108
npm run test:hardware -- --queue docs/evidence/testing/gpu-projects/remaining.json --workers 1 --list
```

**Development Acceptance · PARTIAL.** Lỗi chọn sai project đã có đối chứng và hồi quy. Giữ các nghĩa vụ đang mở. **Release Acceptance · UNVERIFIED.** Chưa xác minh trên Windows, Chrome hoặc Edge thật, GPU vật lý, quá trình khôi phục sau khi ngắt trình duyệt thật hay phép đo P1–P3. Không đổi VA-04, quyền duyệt mỹ thuật và các mốc phase.

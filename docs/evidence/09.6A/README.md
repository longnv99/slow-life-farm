# 09.6A · Animal Refinement & Validation

[So ảnh và xem clip](review.html) · [Kết quả kiểm thử](TESTS.md) · [Đối chiếu 20 FAIL](INVESTIGATION.md) · [Hồ sơ 09.6](../09.6/README.md)

**Implementation** · `a8da2c1` → `f6dd1aa` trên [PR #6](https://github.com/longnv99/slow-life-farm/pull/6). Chỉ sửa phần trình bày và kiểm thử. Giữ Agent, vận tốc, bán kính, hitbox, thời lượng giữ, mốc âm thanh, save, cooldown, năng suất và giao dịch.

**Development Acceptance** · [D112](../../DECISIONS.md) cho phép tới cập nhật PR #6 theo D85. **Art Approval** · 09.6 và 09.6A chờ chủ dự án. **Release Acceptance** · Chưa đạt. VA-05, VA-06 vẫn PARTIAL.

## Hình và chuyển động

| Loài | Thay đổi và chỗ cần quan sát |
|---|---|
| [Gà](chicken.mp4) | Khi quay ngang ở máng cạn, bản thử kéo dài cả hai đầu cổ khiến gáy nhô khỏi vai. Thu hai đầu tiết diện, chuyển một phần tầm với sang gốc cổ. Mào nghiêng khi vuốt, nâng nền cửa chuồng từ từ. |
| [Vịt](duck.mp4) | Giữ cổ cong và chân màng. Tách màu ngực với cánh bằng dải chuyển màu và vân mờ. Thu mép ngực 8–10 mm sau khi phát hiện chạm ván lúc rời máng. |
| [Dê](goat.mp4) | Chuyển sắc sườn và má, giữ dáng thanh. Râu gập theo động tác hạ cằm. Đường tay tránh chân sừng. |
| [Cừu](sheep.mp4) | Giữ thân len, chiều dài theo lần thu thành công và đồng hồ mọc lại. Len trán nén theo chiều vuốt, nhả dần khi rút tay. |
| [Bò](cow.mp4) | Giữ thể tích, đuôi, bầu sữa và vị trí vắt. Làm mềm biên mảng màu, thêm vân lông và lùi móng trước trong rig để tránh ván khi dừng. |

[Chân](../../../src/render/animalMotion.ts) lưu cả hướng ngón và vị trí trong không gian sân. Pha bước theo quãng đường và góc quay. Khi Agent dừng, chân đang nhấc hạ trước, các chân trụ lần lượt về tư thế đứng. Giữ hai đoạn IK, giảm dần chuyển động thân, không đổi tick AI. Đầu giữ cao độ theo mặt máng sau khi xét sai số dừng và hướng tới. Chỉ kéo tiết diện cổ dọc theo trục nghỉ. Mốc tay vẫn là khớp đầu, hộp sọ giữ nguyên kích thước.

### Chẩn đoán tiếp xúc

[Dữ liệu theo loài, lượt vuốt, giao dịch và mốc chuyển mode](contacts.json). Dùng module production qua Vite SSR, lưới ở LOD gần và ma trận thế giới của từng xương. Đây là mẫu rời rạc trong điều kiện kiểm soát. Không dùng số đo để cấp PASS phần cứng.

- **Thành máng** · 5 loài ở slot 0 và gà phía đối diện slot 3. Mỗi vị trí kiểm thóc/cỏ và nước tại 1 phần hoặc đầy, với cặp góc lệch và độ lệch dọc (0, 0), (−0,19 rad, −68 mm), (+0,19 rad, +35 mm). Cùng thiết lập trước/sau, lấy mỗi 4 tick từ 40 tới 180 ở 60 Hz. Kiểm mọi đỉnh trong dải sâu ±48,5 mm quanh ván gần, dùng cao độ đỉnh ván h + 26 mm theo [structures](../../../src/render/structures.ts). Bản 09.6 có 60/72 tổ hợp gặp đỉnh thấp hơn mép trong dải này dù điểm mỏ hoặc mõm đã đúng độ cao. Bản mới có 0/72. Đây là vùng bao bảo thủ, chưa kiểm tất cả tam giác, đầu hồi, thanh biển tên hoặc mọi đường né nhau.
- **Đổi trạng thái** · Dựng từ đứng yên sang ăn/uống rồi trở về idle ở tick 60, kiểm cách 2 tick tới 96. Bốn mẫu vịt lệch +35 mm chạm khoảng 0,7 mm khi thôi cúi. Sau sửa, kiểm lại cả 12 mẫu vịt từng tick, không còn đỉnh trong vùng ván. 60 mẫu còn lại cũng không ghi nhận xuyên trong phép đo chuyển trạng thái. Lúc cúi sâu ổn định, điểm mỏ/mõm lệch tối đa 2 mm, phần lưới thấp nhất nhúng tới 9 mm.
- **Tay** · Đặt Agent đang đi quay lệch −0,6 rad, đổi x người chơi 1,5 mm/tick và yaw theo thời gian, chuyển Reduced Motion sau tick 40. Đưa đỉnh bàn tay về độ sâu của đầu theo tia camera, tìm mặt tam giác cao nhất tại cùng x,z trong tọa độ đầu. Ghi khoảng cách nhỏ nhất có dấu dọc trục y ở tick 20, 29, 35, 42, 55, 62, 69. Trước chỉnh dùng lưới đầu gồm mào, sừng và len, sau chỉnh tính cả khớp phụ. Khoảng trên 35 mẫu từ −24,7…+15,9 mm còn −1,1…+4,7 mm. Độ dài cẳng tay 270 mm, bond 5. Phép chiếu này không xác nhận mọi tiếp xúc bên sườn hoặc từng đốt ngón khi vươn xa.
- **Thu sản phẩm** · [Mốc giữ ở bước 43](gather.webp). Trong production, đặt vật nuôi có 1 chu kỳ đã hoàn thành, dùng Interaction, FarmSession và rig tay. Người chơi di chuyển ngang và thay đổi yaw. Trước tick cuối số lượng còn 0. Sau flush, gọi lại cùng intent vẫn là 1 sữa dê, 2 sữa bò và 1 len. Đọc IndexedDB từ trang thứ hai cho cùng số lượng. Cả hai dòng sữa gặp đích trong xô. Ở lần thử cừu đầu, mã bấm tạo từ index thấp hơn mã vừa dùng với bò. Input chặn lệnh, intent cuối vẫn của bò và kho không tăng. Hàng này được lưu riêng trong initial. Dùng mã bấm mới và bật nhánh touch trong freshTouch, trạng thái cừu mới chuyển collect → saved. Kiểm trực tiếp lệnh care cho hai ổ trứng, cỏ bò và nước vịt với fixture riêng trong trình duyệt. Cả bốn có revision đã lưu. Kiểm thao tác nhắm bằng ngón thật vẫn cần thiết.

## Bằng chứng hình

- [Bò trước](cow-before.webp) và [sau](cow.webp) cùng camera, fixture expanded, V3 khô, Medium, canvas 1366 × 768, FOV 42°. Đặt Agent vào cùng tư thế, cố định đồng hồ và lấy cùng số bước. Ảnh tĩnh và số đếm renderer lấy từ Lake-DtRFsHXp.js và Lake-CxHt9zQG.js. Sau ảnh, chỉ đổi hai tiết diện ngực vịt, cùng topology. Xem [clip vịt](duck.mp4) cho đường nét sau cùng. [So sánh trước 09.6](../09.6/review.html) giữ riêng trong hồ sơ cũ.
- Clip production Lake-agJgQy3a.js ở `114181e`. Bản D Lake-C4uUcUuI.js tại `f6dd1aa` chỉ bỏ đối số không dùng, không thay đổi phép tính. Clip dùng camera kiểm tra cố định, Medium, 640 × 360, 15 hình/s. Bốn tick 1/60 s mỗi ảnh, ghi từ scene của game. Dùng lại màu và depth của nền tĩnh, render lại các đối tượng đàn và tay đang hoạt động. Không ghép tư thế từ ảnh. Không ghi HUD hoặc âm thanh. Mức này phục vụ quan sát, không suy FPS. Các ca D108 chính thức chạy trên bản dist thường.
- Năm đoạn 4 giây đặt sẵn khoảng cách, nhu cầu và lượng trong máng, sau đó FarmSession.step điều khiển chuyển hướng, tiến tới, dừng, ăn hoặc uống. Gà vào eat ở hình 15, vịt drink 19, dê eat 20, cừu drink 25, bò eat 25, đếm từ 0. [Vuốt](pet.mp4) lần lượt gà, cừu, bò, 1,6 giây mỗi con, gọi care và bật Reduced Motion từ hình 11. [Nghỉ](rest.mp4) so gà và bò, 3,2 giây mỗi con, đặt mode ngủ ở hình 6 và đánh thức ở hình 30. Các đoạn này kiểm chuyển động trong game, chưa kiểm đầu vào người dùng đầu cuối hoặc ngủ qua đêm.

## Chi phí trước và sau

[Số đo hai bản](cost.json) · Chromium 156.0.8078.79, Linux Cloud, SwiftShader. Tất cả cột tam giác chỉ tính index được vẽ. Bộ nhớ geometry chỉ gồm các mảng thuộc tính và index duy nhất, chưa gồm texture xương, shader, driver và bộ nhớ tạm.

| Rig | Xương | Tam giác gần / vừa / xa, cả hai bản | Geometry, byte | Trung vị CPU ms/bước trước → sau |
|---|---:|---:|---:|---:|
| Một bò gần | 21 → 21 | 11.480 / 11.480 / 5.772 | 464.756 | 0,0216 → 0,0179 |
| 16 con | 267 → 277 | 195.604 / 180.344 / 83.536 | 4.424.248 | 0,2165 → 0,2100 |

Dùng CPU Node, 3 khối làm nóng rồi 7 khối × 240 bước, cập nhật pose, ma trận thế giới và skeleton cho tất cả, không tính AI, Response, driver hay GPU. Vite SSR báo không mở được WebSocket HMR trong sandbox, cả hai phép tính cục bộ đều hoàn tất. Dao động giữa khối lớn hơn chênh lệch, chưa đủ bằng chứng tăng tốc. Thêm 5 khớp mào, 3 râu và 2 chỏm len. Một skin/con, một ô vân R8 dùng chung 128 × 128, khoảng 21,3 KiB kể cả mipmap. Không thêm pass.

| [16 con cùng khung](stress.webp) | Draw toàn cảnh | Tam giác da | Tam giác toàn cảnh | Bóng tiếp xúc | Program | Texture |
|---|---:|---:|---:|---:|---:|---:|
| Low | 50 → 50 | 83.536 → 83.536 | 525.515 | 16 | 32 | 34 → 35 |
| Medium | 50 → 50 | 180.344 → 180.344 | 622.419 | 64 | 32 | 34 → 35 |
| High | 50 → 50 | 180.344 → 180.344 | 622.419 | 64 | 34 | 34 → 35 |

Đặt 16 con thành hai hàng chỉ cho phép đo tải. Tính lượt cảnh chính, không cộng lượt phản chiếu. Giữ đàn ở vị trí thông thường có 8 skin trong góc rộng và 3 ở góc hồ khuất (33 draw, mirror false cả ba mức). Đếm bóng là số instance đã ghi, gồm bóng thân và chân ở mức gần/vừa. Khi quay hẳn ra sau hoặc lùi quá 39 m, 0 skin vẽ ở pass chính. Quay lại gần lấy đủ 16. LOD có vùng trễ hai chiều, cùng skeleton và các dải index. Đàn sau lưng ngoài 10 m lấy mẫu tối đa 8 Hz, làm mới lúc quay lại, vẫn có pose cho phản chiếu. Không dùng số đếm để kết luận hết popping hoặc giật. Cần kiểm P2 meadow, lia máy khi chen đàn, bóng chân trên nền dốc và chi phí shader trên máy thật.

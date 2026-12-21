# Lỗi và quyết định sửa · 09.9

[Đối chiếu](review.html) · [Kết quả theo ID](tests.md) · [Danh sách chưa đóng của các bước trước](../../KNOWN_ISSUES.md)

Hai P2 tái hiện được trong mã tích hợp và một P3 theo dõi. Chưa xác định P0 hoặc P1 mới trong các cảnh đã xem. Các ca FAIL, nhất là khi tải, ghi và phục hồi, vẫn là rủi ro chức năng. Không quy lỗi timeout thành lỗi mỹ thuật hay coi là vô hại.

## V99-01 · Cabin, khay hoa H12–14 · P2

**Nguồn** · Khay của 07A, cùng nội thất VA-03 và thao tác tại neo D120. Trên Low, nhìn V6 D91, góc dưới phải, hoặc ngồi gần cửa sổ rồi đứng dậy. Đáy khay cách sàn 15 mm và cuống xuyên qua mặt ván kín. Bốn điểm snap dùng cùng mesh.

| [B · b9a6e01](shots/B-V6-low-d91.webp) | [C · 7436568](shots/C-V6-low-d91.webp) |
|---|---|
| ![Khay nguyên khối](shots/B-V6-low-d91.webp) | ![Đất lùi vào vành khay](shots/C-V6-low-d91.webp) |

**Đã sửa · b9a5f68.** Thay mặt ván trên bằng vành có lớp đất lùi vào. Đưa đáy về mặt tựa. Dùng lại geometry cho bản cầm và bóng xem trước. Giữ ID, hướng, socket, vùng va và quy tắc đặt. Thay đổi cục bộ ở [fixtures.ts](../../../src/render/fixtures.ts), không cần texture, vật liệu, pass hoặc đèn mới.

- B → C trên [probe B](probe-B.json) và [probe C](probe-C.json) có Y nhỏ nhất 0,015000004 → −0,000000006 m trong sai số float. 1.612 → 1.608 tam giác. Index và thuộc tính đỉnh 48.040 → 47.664 B. Không cộng lại cho từng điểm snap.
- Kiểm `VA-09 H12–14` trong [fixtures.test.ts](../../../tests/unit/fixtures.test.ts) trượt trước, qua sau. Trên 30 cặp Low, V6 là góc duy nhất thay pixel. V3 có đổi lượng hình gửi khi dựng bóng nhưng PNG sạch trùng. Cần chủ dự án xét hình cuối.

## V99-02 · Hồ và phản hồi thu dây C08 · P2

**Nguồn** · Tích hợp VA-04, rig VA-03A và âm thanh. Thả từ đầu bến nhìn thẳng, seed 89, giữ 36 tick, nhấn khi cắn, luân phiên giữ dưới ngưỡng và nhả khi căng. Khi dây thu gần, đầu logic và phao nhìn thấy tách nhau. Bộ hẹn 0,64 s độc lập của Lake có thể phát âm khi chưa có lần vùng tương ứng.

![Vị trí âm cá vùng trên B và C](cue.svg)

**Đã sửa · 7436568.** [Tackle](../../../src/render/tackle.ts) trả tham chiếu phao trong lần cập nhật sinh gợn. [Lake](../../../src/render/Lake.tsx) phát một lần tại điểm đó sau khi rig cập nhật. Bỏ bộ hẹn riêng và phép tính vị trí lặp. Không thêm object theo frame, không đổi burst, lực, RNG, solver, pendingCatch, thưởng, mesh hoặc pass.

- [Kịch bản](probe.mjs) dùng state machine và rig thật ngoài WebGL. Tái lập chính xác nhánh gọi cũ ở B, đọc điểm rig ở C. [B](probe-B.json) có tiếng thừa ở tick 535 và lệch lớn nhất 1,674933 m. [C](probe-C.json) chỉ phát ở 757, 796, 1043, 1082, bốn sai số đều 0 m. Cùng rô phi 30,2 cm, 0,78 kg, ID 1. [Kiểm tay](../../../tests/unit/hands.test.ts) đỏ trước và xanh sau.
- [Tuyến C03–12](clips/J03.mp4) kiểm hình trong game. Sơ đồ B/C đo sự kiện không gian. Clip không có kênh âm. Vẫn cần kiểm loa, tai nghe, stereo gần bờ và mất âm khi giảm tốc độ khung ở 11.

## V99-03 · V5, van nhà kính khi tối · P3

**Theo dõi · VA-03/07.** So [ban ngày](shots/C-V5-low-day.webp) và [đêm mưa](shots/C-V5-low-storm.webp) từ cửa. Thân van xanh hòa một phần với kính tối khi thu nhỏ, vẫn thấy tay vặn giữa khung. Đây là hai điều kiện ánh sáng khác nhau trên cùng C, không phải hồi quy B → C. B cùng giờ và C có [cùng PNG sạch](measurements.json). Chưa có lỗi mất đích được tái hiện. Chi phí hiện tại 0. Xét lại trên màn hình nhỏ với HUD và cự ly thao tác thật. Chỉ cân nhắc sửa tương phản màu nếu người chơi khó nhận ra van. Không thêm đèn.

## Rủi ro khởi động kế thừa · VA08C

[Clip thời gian thực](clips/live.mp4) và [log](clips/live.json) có quãng rAF 40,43 s trước H17 và hai quãng trên 5 s trong H17 ở Chromium Low dùng CPU. Trên máy này gần như mất cả hoạt cảnh. HUD vẫn mở, có nhận W. [Bối cảnh và hạn chế](performance.md) chưa cho phép kết luận lỗi mới trên thiết bị đích hoặc quy nguyên nhân cho thay đổi B → C. Không đổi thời lượng, timeout hoặc cơ chế mở phiên. Giữ kiểm startup và nhận input trong nhóm ưu tiên ở 11.

## VA09-01 · Kiểm thử tích hợp còn mở

[Điểm dừng của 23 ID](failures.json) · [Đối chiếu D126](browser-ids.md) · [Lệnh chạy](tests.md) · [Queue](hardware.json). Chromium SwiftShader. 17 timeout ở bước sẵn sàng, 1 khi đợi HUD, 5 loại khác. Bao gồm cả phục hồi, SAVE-01–05, FISH-05, H17 và W10. Dấu hiệu này cùng tồn tại với [quãng dừng trên llvmpipe](performance.md). Hai renderer khác nhau, chưa có căn cứ xác định chung nguyên nhân. Ưu tiên kiểm máy thật, chưa gán thêm mức lỗi sản phẩm P0–P3. Chưa sửa runtime cho rủi ro này.

## Phân luồng

- Chỉ loại ảnh thử sai điều kiện ra khỏi ma trận, giữ lỗi runner trong [nhật ký](tests.md). Ảnh khớp không chứng minh tốc độ, tải lại hay độ trễ âm.
- Các vấn đề VA00-01 tới VA08C-03 vẫn tra theo [hồ sơ gốc](../../KNOWN_ISSUES.md) và [bảng gate](acceptance.md). Khi xác nhận mất dữ liệu, thưởng lặp, kẹt không vào được game hoặc thao tác chính bị chặn phải dừng phần liên quan và xử lý ở mức P0. Chưa kết luận nguyên nhân chỉ từ chênh số ca FAIL.

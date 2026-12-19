# 09.3A · Tinh chỉnh tiếp xúc sau khi khởi động lại máy

20/12/2026 · **VA-03A PARTIAL** · [Xem trước và sau](../review.html) · [Dữ liệu hình ảnh](capture.json) · [Bản trước](../review-1d50c88.html)

**Implementation Complete** · Đã triển khai phần mã C1–C6 trên `1d50c88`, build Lake-BVoIqD-p. **Development Acceptance** chỉ bao gồm quyền làm 09.3A. Dừng theo yêu cầu chủ dự án lúc 03 giờ 16, sau khoảng 40 phút. **Art Approval** chờ chủ dự án. **Release Acceptance** chưa đạt. Chưa đủ điều kiện sang 09.4. Giữ PA02-01 FAIL, các gate trước và phạm vi 11.

## Hình và chuyển động

- **A01–05/07/08/11–13** · So với tay dừng giữa không trung ở bản cũ, lòng bàn tay đi theo đầu đang chuyển động. Đổi góc cổ tay, độ khép từng ngón và điểm tiếp xúc theo loài. Đã xem gà, vịt, bò, dê, cừu, thóc, cỏ, nước, trứng, vắt sữa, lấy len và quét. Lần đầu quay bò đứng sai phía hàng rào, bỏ mẫu đó và đi lại qua đồng cỏ.
- **H01–14/16** · Nắm trước khi nâng, giữ quai đến khi ấm chạm khay, dòng nước theo miệng vòi, tay trái khuấy rồi đỡ cốc. Kiểm thêm trộn và nâng salad, cửa nhà và kho, cửa sổ, cổng, ngăn kéo và công tắc. Có kiểm tra góc xiên và hủy trên ba cơ cấu trượt.
- **PA-04, PB-01–04, F01–10/12** · Gập khuỷu khi với xa, thu khoảng hở ở cổ tay áo, thêm hồi lực cuốc, chỉnh tay rải hạt, đỡ đáy bình và chuyển quả về giỏ. Giữ cơ chế hiện tạm rồi mờ dần.
- **PB-05B, C01–13, FISH-01–05** · Chỉ tích lũy góc quay khi đã nắm, đồng bộ cổ tay theo guồng và tải. Đã xem lấy đà, ném, chờ, cá cắn, thu, nâng và thả. Kiểm ném, chờ và hủy riêng ở 3 m và 25 m. Mẫu 25 m đầu vẫn đang bay, mẫu bổ sung chờ đến Waiting. Chưa nghiệm thu trọn hồi quy Failed và Pause/Resume.

Ở gần, bàn tay dùng vị trí 3D. Với đích xa, thu vị trí và kích thước tay theo cùng tia từ mắt, giữ hai đoạn tay 305 và 270 mm trong rig. Khớp hình chiếu vẫn có chênh lệch chiều sâu thật. Tay áo có thể che một phần mặt khi nhìn thẳng. Chưa xác minh mọi cạnh lưới, góc khuất, gián đoạn và sai số âm hình trên phần cứng. Không thay điều khiển, gameplay, tầm tương tác, save, inventory, đồng hồ hoặc thưởng.

Ảnh từ bản production Medium, 1366 × 768, DPR 1, FOV 70°, Giảm rung. Ghép cùng tick, camera, phép chiếu, thời tiết và hash nông trại. Metadata ảnh gốc giữ HEAD lúc chụp là 79e6c81, khi đó đã có mã chưa commit của 1d50c88. Các tệp build khớp bản gốc lần này. Dùng lại ảnh vườn và guồng cũ. Clip WebM 1024 × 576, 20 khung/giây mô phỏng, có cắt cảnh chờ, không dùng đo FPS. Đã xem chuỗi khung hình, chưa kiểm giao diện review mới sau khi dừng.

## QA · polish093a-xe · một worker

- **A** · Main sạch, base 1d50c88. Khóa CLI còn từ trước khi khởi động lại, PID cũ không tồn tại. Giữ bản sao trong thư mục phiên. Không đổi cấu hình hệ thống.
- **B** · Trước sửa, 6/6 ca đại diện qua `test:targeted --fresh` trên Chromium. Gồm bếp thiếu nguyên liệu, công tắc chuột, trang trí desktop, Ô đất 06 touch, chăm gà mobile gồm nước và Auto ban đêm. Không đổi walk, timeout, assertion hoặc FixedLoop.
- **C** · Kiểm mới phát hiện khoảng hở ở gà, lệch cửa sổ và bước nhảy khi hủy. Đã sửa và chạy lại đúng nhóm. Sửa lỗi kiểu của điểm nắm thìa. `test:dev` qua, `test:targeted` qua 138/138 ở hands, bonding, fixtures, cooking và 2/2 Chromium PA-04 bàn phím và touch. Đã xem Low touch giả lập và High desktop khi đổi sáu slot, pitch cực trị, Assist, Giảm rung, mute và blur. WebKit chỉ kiểm hình tay trống và cần, thiếu OscillatorNode.
- **D** · `npm.cmd run test:changed -- --session polish093a-xe --workers 1 --conditions polish093a-reboot-med --perf P2 --task sub-phase --scope hands,world,farm,animals,fishing,cooking,decor --base 1d50c88 --route garden`. T2 Extended, 106 mới gồm 9 riêng, 0 browser dùng lại. Ước lượng PB05A 1.458 s cho 79 ca khớp. Run-L6Bvcu dùng lại typecheck và lint từ run-AWgnNM, build từ run-upxMFR. Qua 47/47 selector và 420/420 unit. Chủ dự án yêu cầu dừng sau 117 s, CLI exit 1 do ngắt tiến trình. Hai ca hoàn tất đều đạt, gồm ca di chuyển và ngủ ở chuồng từng lỗi và ca âm thanh desktop. Ca âm thanh touch đang chạy bị ngắt. Còn 104/106 chưa có kết quả cuối, trong đó 21/22 [ca cũ trượt](../TESTS.md). Giữ kết quả cũ. Không chạy tiếp D, P2 sau sửa, delta hoặc report.

## Chi phí

Iris Xe 30.0.101.3111, i5-1135G7, 16 GB, cắm điện, màn 59 Hz, Chromium 160.0.8195.19, ANGLE D3D11 WebGL2 tăng tốc, trang visible và focus. Đầu phiên khoảng 8 GiB trống, tải GPU cao nhất giữa các engine 3%. Trước D còn khoảng 5,5 GiB, CPU 2%, GPU 8%, 18 tiến trình Chrome người dùng. Không xác định nguyên nhân chậm ở phiên trước.

| Tuyến | FPS trung bình cũ | P1 sau restart, 30 s trước sửa | P2 trước sửa, trung vị của 3 trung bình 60 s | p95 khung ms | Tổng khung >100 ms | Draw đỉnh trung vị |
|---|---:|---:|---:|---:|---:|---:|
| Nhà | 5,99 | 47,98 | 47,49 | 33,4 | 3 | 83 |
| Vườn | 11,70 | 52,81 | 54,84 | 33,3 | 2 | 69 |
| Bến | 11,48 | 55,54 | 59,94 | 16,8 | 0 | 66 |

P2 gốc run-teNd3f, run-aosYgm, run-gP58DU. FPS trung vị 59,88 cả ba tuyến. **P2 sau sửa UNVERIFIED**. Chẩn đoán mở cửa và làm đất lần đầu có đỉnh 166,7 → 250 ms và 116,6 → 233,3 ms. Lặp trên bản mới 33,4 và 16,8 ms. Mẫu lặp cửa bản gốc không trúng đích nên loại. Trace riêng cả hai build có compileShader và linkProgram ở lần đầu, không có ở lần lặp. Khung dài có 5 tick. Chưa tách nguyên nhân, thời gian GPU hoặc độ trễ đầu vào đầy đủ.

| Mẫu đối chứng | Draw trước → sau | Tam giác trước → sau | Byte buffer trước → sau |
|---|---:|---:|---:|
| Vuốt gà | 96 → 96 | 786623 → 786719 | 8985186 → 8994210 |
| Pha trà | 58 → 58 | 517983 → 518079 | 6723166 → 6732190 |
| Tưới | 50 → 50 | 756501 → 756501 | 7733202 → 7733202 |
| Thu dây | 72 → 72 | 464033 → 464033 | 5776522 → 5776522 |

CPU Node, 200 lượt làm nóng rồi 1.000 mẫu đi bộ mỗi slot, p95 cập nhật rig 0,100–0,157 → 0,145–0,232 ms. Đỉnh đơn lẻ slot 3 là 17,64 ms sau sửa. Lake gzip 331576 → 332559 byte, còn cảnh báo chunk lớn. Không suy ra chi phí GPU từ draw. Android/iOS thật, máy High đích, stress, soak và playtest độc lập chưa xác minh. Các log cục bộ ở `test-results/polish093a/`.

# Kịch bản duyệt hình · UX-04 và UX-07

Bộ sáu góc sau là **đặc tả chụp từ 09.0**, chưa có ảnh theo đúng đồng hồ này ở 06. [Ảnh cũ](evidence/06/) chỉ dùng kiểm tra lịch sử. Dùng build production, một save fixture đã kiểm tra, seed cảnh và thời điểm mô phỏng cố định. Khóa thời tiết bằng mô hình 08, không phụ thuộc mạng. Ghi hash fixture, seed, commit, GPU, OS, browser, preset, viewport, DPR, FOV và ma trận cuối. Nếu cần thêm harness thì chỉ đặt ở kiểm thử của phase được giao.

**Điểm cần khóa tại VA-00.** [Môi trường hiện tại](../src/core/environment.ts) có mốc 17/12/2026 và gió theo seed. Tham số `?env=V1` đến `?env=V6` chỉ cố định một phần môi trường. Xác minh ngày, bình minh, hoàng hôn, hướng và tốc độ gió, trạng thái chuyển tiếp với mốc dưới đây. Ghi sai khác và phần UNVERIFIED nếu thiếu. Ảnh 08 không tự đạt VA-00. Trước 09.0A ghi cấu hình đang chạy thay vì gán preset giả định.

## Mốc máy ảnh

Tọa độ dùng mét `(x,z)`, mắt cách nền 1,65 m, nhìn về điểm `(x,z,h)` với h tính **trên nền tham chiếu** Y=0,48 m, hồ h=−0,48 m. FOV dọc 70°, roll 0. Ngày thử 15/06, giờ Đà Lạt UTC+7, bình minh giả lập 05:30, hoàng hôn 18:15. Khóa trạng thái sau chuyển tiếp. Dùng mốc gió cùng hướng +X, 1 m/s trừ khi ghi khác. Ảnh đối chiếu 1366×768 DPR 1, thêm 844×390 cảm ứng và từng preset liên quan. Đo pose thực, dung sai ±0,05 m và ±0,5°, ngoài ngưỡng phải chụp lại. Nếu thay nền, giữ XZ và công bố Y mới, chụp lại hai bản.

| Mã | Đứng → ngắm | Trạng thái bắt buộc | Nội dung soi |
|---|---|---|---|
| V1 Hiên | (0,0) → (0,−17,0) | 05:45 sương nhẹ, đèn Auto | Độ sâu thông, lối dẫn, trời, tách bóng cột |
| V2 Vườn | (17.1,−4.1) → (16.91,−2,0.35) | 10:00 quang, luống 05 chín, ẩm 60, ô liền kề 10 | Đất ướt/khô, đường viền lá, bóng sát nền, mép luống |
| V3 Sân gà | (23.8,5.3) → (22,7,0.25) | 08:00 khô, ba gà, Bơ ở pha mổ tại máng, cùng tick | Mỏ, chân, mức thóc và độ xuyên máng |
| V4 Bến | (0,−18) → (0,−38,−0.4) | 18:05 quang, gió 2 m/s, phao chờ cách 20 m | Phản chiếu, bờ, dây, phao trên nền sáng |
| V5 Kính | (14,10.8) → (14,15,1.1) | 14:00 mưa đều, 12 ô, van tắt, gió 3 m/s | Mép mái, giọt phía ngoài, chiều sâu kính, nền khô |
| V6 Nhà | (0,4) → (−3.65,6,1.0) | 21:00 khô, đèn On, lò sáng, bộ nội thất chuẩn | Độ đọc mặt bếp, lọt sáng ở khe, bóng và sắc da tay |

1. 09.0 kiểm từng điểm có thể đứng, đi bằng input, chụp ma trận như [support](../tests/browser/support.ts). Chốt tick, phân bố cây và mã fixture sau lượt chuẩn. Nếu V4 camera khóa phao, ghi cùng pha và pitch thực hai bản. Không thay góc để giấu lỗi. Để nhân vật tĩnh, tắt bob, giữ cùng phơi sáng tham chiếu khi so vật liệu. Chụp riêng với phơi sáng mặc định để duyệt gameplay.
2. Mỗi thay đổi lưu PNG gốc cùng mã V, hậu tố before/after, cặp HUD bật và ẩn, cùng thiết bị. Đặt ở `docs/evidence/<phase>/` khi đã kiểm. Ghi manifest ảnh và vị trí clip trong PROGRESS. So cạnh nhau ở tỷ lệ 1:1, khoanh vùng lỗi trong báo cáo riêng, không sửa ảnh gốc. Cảnh động lấy chuỗi lúc bắt đầu, tiếp xúc và kết thúc, thêm video nếu được.
3. Quay qua đường bờ, đi dưới mái, qua LOD hai chiều, cúi sát tường và chuyển khô → mưa → đêm. Kiểm cả 6 góc ở ngày trong và đêm mưa để tìm nhấp nháy, xuyên, bóng rời, z-fighting, halo, banding, pop, vật mất và UI che hành động. So lại cue khi tắt hậu kỳ.
4. Đạt khi góc, nguồn và metadata khớp, không lỗi trên tuyến, tỷ lệ và tiếp xúc đạt [nghệ thuật](ART_DIRECTION.md), đủ license, ghi chi phí từng cải tiến và người dùng duyệt bộ sáu góc thật. Chưa duyệt để UNVERIFIED. Không thay bằng concept, ảnh chỉnh sửa hay viewport giả lập ghi nhãn máy thật.

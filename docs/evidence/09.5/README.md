# 09.5 · Vườn ngoài trời và nhà kính

[So ảnh và clip](review.html) · [8 giống × 4 giai đoạn](catalog.webp) · [Chi phí, ma trận và SHA-256](cost.json) · [Kiểm thử](TESTS.md)

## Quyết định 20/12/2026

- **Implementation** · Đã triển khai phần hình ảnh độc lập trên main `3ab06c7`. [D109](../../DECISIONS.md), nhánh `phase/09.5-farming-visuals`, build nghiệm thu `Lake-CmlLZ2YP.js`. VA-05 PARTIAL.
- **Development Acceptance** · Chủ dự án cho phép triển khai và dừng tại PR. Giữ nguyên các issue, FAIL, UNVERIFIED, mốc đối chứng và nghĩa vụ trước đó, kể cả VA-04 và VA-03A.
- **Art Approval** · Đang chờ chủ dự án cho cả 09.4 và 09.5. Tự đánh giá mẫu chỉ phục vụ nhân rộng.
- **Release Acceptance** · Chưa đạt. Không merge, deploy hoặc mở 09.6.

## Kết quả tự đánh giá

Vòng đầu ở V2 và cận cảnh cho thấy lõi xà lách giống nụ hoa, mép dựng, lá cà chua thành cặp chữ V đều nhau. Vòng hai hạ phần lá ngoài, thay độ cuộn theo vị trí, thu chiều rộng lá chét và thêm lá tận cùng. Ở góc chơi, lõi tách được khỏi lá già, chùm quả hiện rõ hơn. Dùng chuẩn này cho sáu giống còn lại. Sau khi xem contact sheet, lùi máy riêng cho hướng dương chín để không cắt cánh. Hạt nhỏ vẫn khó phân biệt giống từ xa. Mặt quả và một số mép lá còn thấy cạnh đa giác khi soi gần.

- [Cây](../../../src/render/plants.ts) dùng lưới có chỉ số, sắc độ theo gân và hướng lá. Bắp cải có lá ôm búp, cà rốt lộ vai củ, khoai có hoa rồi ngả vàng, dâu có lá ba và quả xanh, bí bò sát luống. LOD xa của hướng dương dùng cả đầu hoa rút gọn. Cà chua và dâu giữ kích thước tán khi tái sinh, đổi vị trí cụm theo lứa 0/1/2. Điểm hái cố định trên chùm chính.
- [Luống](../../../src/render/garden.ts) dùng lại đất và sỏi sẵn có. Gốc, phân và hạt theo độ cao rãnh. Bóng sát gốc là vùng tối xấp xỉ theo hàng cây. Độ ẩm điều khiển màu và độ nhám qua instanceColor. Chỉ cập nhật ẩm không đổi batch, ma trận cây hoặc yêu cầu vẽ lại bóng. Gió và thân người dùng chung tín hiệu với thảm thực vật. Trong kính, biên độ gió bằng 12% ngoài trời. Bóng đổ tĩnh không chạy theo từng dao động nhỏ.
- [V2](V2-after.webp) có ánh nắng ấm, đất ở ô giữa sẫm hơn ô cạnh. [V5](V5-after.webp) có ánh sáng dịu, cây bên ngoài mờ qua vách, luống trong kính vẫn khô khi mưa. V5 chụp van tắt. Đầu phun dùng cùng XZ với nguồn ở mái, bắt đầu dưới chụp tại Y cục bộ 2,29 m. Chỉ tạo giọt tại ô kính có dấu tưới khớp lần mở van.
- [Clip](farm.mp4) cho thấy lưỡi cuốc, đất văng, hạt rơi, tia từ vòi, nước thấm và cà chua vào giỏ. Giữ cơ chế tay, đường đạn từ vòi, âm thanh theo mốc chạm và giỏ sau commit của 09.3A. Đất vụn và lá tách dùng hình dạng, quỹ đạo khác nhau. Giỏ giữ tối đa 8 mẫu, chờ 60 giây hoạt động rồi mờ lần lượt trong 20 giây. Không đổi act, advance, yield, giá, thời tiết, ID, collision hay schema.

## Điều kiện hình ảnh

Linux Cloud, Chromium 156.0.8078.79, ANGLE Vulkan SwiftShader, Medium. Bản chụp chẩn đoán dựng bằng Vite production với fixture riêng trong test-results. Không đưa hook, ảnh hay clip vào dist. Đối chứng dùng cùng cảnh game, camera, ánh sáng, tick 0, seed 808, HUD và tay ẩn, 1366×768 DPR 1 FOV dọc 70°. `?env=V2` và `?env=V5` theo mô phỏng 17/12, chưa xác minh chuẩn ngày 15/06, hướng gió +X và chuyển tiếp theo VA-00. Vị trí mắt V2 (17,1 / 2,13 / −4,1) và V5 (14 / 2,13 / 10,8), đích theo [V2/V5](../../VISUAL_QUALITY.md). Ma trận trong cost.json. Hai lượt dừng ở frame hiển thị 5 và 4, đồng hồ mô phỏng đóng băng. Ảnh JPEG chất lượng 96 chuyển WebP, chỉ so bằng mắt.

Fixture `expanded()` có 48+12 ô, 16 con, qua validFarm. Theo Object.values(plots), ô i từ 0 dùng varieties[(i+4)%8], đã xới và chín, độ ẩm 10. Riêng ô 05 ẩm 60, ô 04 cà chua chín. Hash trên JSON.stringify(farm). Contact sheet dùng lại ánh sáng và renderer game, cô lập ô 05, tỷ lệ growth 0/30/65/100%, FOV 53°. Đổi góc cận trong V2 để xem xà lách và cà chua.

Clip chẩn đoán dùng phiên mới có kho mặc định và ghi IndexedDB, gọi perform rồi chờ flush, step 60 Hz, lấy mỗi khung thứ tư, 15 hình/s, cắt mép trên, 768×384, không âm thanh. Chuyển fixture sang cà chua chín trước hái. Bản thử đầu gán nhầm đàn mở rộng cho phiên mới chỉ có ba agent, lỗi khi tạo snapshot. Đã bỏ phép gán này ở harness clip. Không dùng clip để kết luận thời gian thực, nhập liệu, âm thanh hay nghiệm thu save.

## Chi phí trước và sau

Số liệu tức thời từ renderer.info.render và tổng hình học các batch đang bật ở fixture, không phải đỉnh toàn tuyến. Số tam giác batch trước culling khác số được gửi trong pass. Bộ nhớ lưới cộng position, normal, color, index một bản mỗi tổ hợp ở lứa đầu, không gồm ma trận, thuộc tính instance, cache lứa sau hoặc tài nguyên driver.

| Chỉ số | Trước | Sau |
|---|---:|---:|
| V2 · draw / tam giác pass màn hình | 71 / 2.231.479 | 71 / 1.889.563 |
| V5 · draw / tam giác pass màn hình | 36 / 1.353.963 | 36 / 1.162.771 |
| Luống + cây · V2 / V5 | 1.639.826 / 1.187.926 | 1.297.910 / 927.134 |
| Tam giác mặt luống / ô | 3.840 | 2.688 |
| 32 lưới gần / xa, byte | 2.936.268 / 690.516 | 2.759.328 / 625.488 |
| Texture ngoài mới | 0 | 0 |

| Cây chín · tam giác/cây | Gần trước → sau | Xa trước → sau |
|---|---:|---:|
| Xà lách | 4480 → 4032 | 600 → 540 |
| Cà rốt | 4634 → 1722 | 804 → 798 |
| Cà chua | 9274 → 8960 | 1566 → 1922 |
| Dâu tây | 7976 → 7176 | 1122 → 1122 |
| Bắp cải | 5504 → 5504 | 678 → 678 |
| Hướng dương | 4410 → 4410 | 3966 → 816 |
| Khoai tây | 4572 → 4572 | 744 → 744 |
| Bí đỏ | 10244 → 10284 | 1320 → 1344 |

Cà chua xa tăng do lá kép, bí thêm dây và cuống. Tốn thêm shader gió, ẩm, dữ liệu instance và batch khi nhiều lứa hiện cùng lúc. Giữ Low/Medium/High, khoảng LOD 8/10/12 m và vùng trễ ±1 m. [Budget](../../PERFORMANCE_BUDGET.md) đòi đỉnh 120/220/350 draw gồm pass phụ và trung vị ≥30/45/60 FPS. Mốc P06-02 có 145 draw đỉnh và 34 khung >100 ms ở vườn. Không suy đạt từ một khung hình. P2, draw đỉnh, khung >100 ms, CPU/GPU, VRAM và tải nhiệt còn UNVERIFIED.

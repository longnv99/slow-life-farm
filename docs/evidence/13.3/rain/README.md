# PR #50 · Gợn mưa trên hồ

[Clip trước và sau 9,6 giây](compare.mp4) · [Thiên nhiên bên hồ](../README.md)

Ở `99842b1` vệt mưa dừng ngang cao độ đất, cách mặt nước 48 cm. Shader sinh vòng riêng trong từng ô. Vòng cũ đã nở và mờ nhưng chỉ lan khoảng 10–15 cm, tâm có thể lệch khỏi điểm rơi. Tám cặp ảnh mưa ở bốn góc trên hai cấu hình cho kết quả trùng từng byte với `e7262ea` sau PR #48.

Bản sửa tạo gợn tại điểm chạm nước dưới tác động của gió. Mỗi vòng giữ nguyên tâm, lan nhanh lúc đầu rồi chậm lại, có một gợn phụ và tan sau 0,73–1,10 giây tùy cỡ giọt. Đường kính và độ mờ từng vòng độc lập. Khi bật Reduce Motion, không sinh gợn động mới.

| Cấu hình | Trước | Sau | Máy ảnh 13.2 · 1,26× · Sương Mai |
|---|---|---|---|
| Desktop High | [Nhìn từ bến](desktop-before.webp) | [Điểm chạm](desktop-after.webp) | [Bản in](desktop-print.webp) |
| Mobile Low ngang | [Nhìn từ bến](mobile-before.webp) | [Điểm chạm](mobile-after.webp) | [Bản in](mobile-print.webp) |

## Đối chiếu trong cảnh

Dùng hai bản WebGL tách biệt với bộ điều khiển góc máy và thời gian nằm ngoài mã sản phẩm. Môi trường V2, 10 giờ, gió 1,4 m/s từ 275°, seed 808. Quan sát lúc trời khô, mưa đến, mưa ổn định, mưa giảm và tạnh, kiểm cả góc về phía cọc và góc nhìn thẳng xuống nước. Khi mưa ổn định, gợn mới có thể lan qua nhau. Ở Low gợn thưa hơn. Vẫn thấy bóng thông và bờ xa. Không còn vòng khi mưa đã tạnh. Ảnh 4∶3 lấy qua Lens và expose trong một lượt chụp riêng.

Clip nối cùng một đoạn 2,4 giây trước và sau ở mỗi cấu hình, 20 hình/giây. Người chơi tại (0, −18), ngắm (0, 0, −22,6), zoom 1,12×. Trong vùng từ x = −5 đến 5 m và z = −29 đến −19,4 m, vệt chạm mặt nước trong 33/48 khung desktop và 25/48 khung mobile. Trước sửa không có khung nào trong hai chuỗi chạm nước. Đây là số khung có ít nhất một tiếp xúc trong vùng mẫu.

## Chi phí và giới hạn

Trung vị từng chỉ số của 48 khung chuyển động mỗi bản, cùng góc máy và thời tiết. Đo toàn cảnh bằng Chromium 156 trên ANGLE Mesa llvmpipe, DPR 1. Thời gian gồm cập nhật, vẽ và đợi đọc một điểm ảnh. JS heap chưa ép thu gom rác.

| Cảnh | ms/khung | Draw calls | Tam giác | JS MiB |
|---|---:|---:|---:|---:|
| Desktop 1366 × 768 | 244,2 → 237,0 | 19 → 20 | 421.135 → 421.414 | 67,5 → 65,4 |
| Mobile 844 × 390 | 119,6 → 117,2 | 19 → 20 | 406.123 → 406.234 | 53,3 → 49,3 |

Một lệnh vẽ bổ sung khi có vòng gần người chơi, không thêm lượt phản chiếu. Giữ nguyên màu nước, sóng gió và xử lý phao câu. Đỉnh ghi nhận 148 vòng desktop, 61 vòng mobile. Mẫu ngắn và kết xuất phần mềm chưa cho phép kết luận về FPS. Hiệu năng thiết bị thật và VRAM **UNVERIFIED**.

## Kiểm thử theo phạm vi

Đạt 17 ca targeted, gồm kiểm tra điểm chạm, chống lặp khi vẽ lại, mép đất, bến, gợn lan và mờ, giao nhau, dung lượng, Reduce Motion, phản chiếu, mái và tia bắn. TypeScript và ESLint không báo lỗi trong năm tệp mã thay đổi. Dùng đúng ngoại lệ targeted của phiên, không chạy bộ rộng hoặc benchmark toàn game.

```bash
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name '13.3 rain reaches' --reason 'PR 50 rain contact, spread and fade, hit height, fixed centre, no duplicate or reduced motion rings'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/graphics.test.ts --name 'VA-04' --reason 'PR 50 rain contact, spread and fade, geometry, ripple lifetime, mirror preservation'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name 'W06' --reason 'PR 50 rain contact, spread and fade, wind, eaves and rain pool recycling'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name 'VA-08B' --reason 'PR 50 rain contact, spread and fade, existing step, eave spray and smoke in the shared traces renderer'
```

Lượt sau sửa lần lượt là `run-RixLCj` (2), `run-TRBdc6` (4), `run-T4Rn2x` (5), `run-2o2zeM` (6). Khi khảo sát bản cũ, lệnh nhiều suite kèm tên bị CLI từ chối. Hai lượt `run-LCQt3W` và `run-uM844U` FAIL vì bộ lọc nhận chuỗi nguyên văn, không nhận biểu thức chính quy. Tách các tên `VA-04`, `W06/W07 fixed pools`, `W05–08 W11 blends` theo từng tệp đạt 7 ca trên bản cũ, không tính vào 17 ca sau sửa.

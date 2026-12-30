# PR #53 · Sóng khi cá quẫy, hướng bơi và thanh dụng cụ

[Video Mobile Low 13,83 giây](../fishing.mp4) · [Quyết định D170](../../../DECISIONS.md#d170) · [Mốc trước khi sửa](../README.md)

## Quan sát trong game

| Hai lần quẫy liên tiếp ở 2,3 m | Thu về 1 m |
| --- | --- |
| ![Vòng ngoài tiếp tục lan khi xuất hiện vòng mới](overlap.webp) | ![Cá dưới phao và vệt chữ V cùng hướng](close.webp) |
| **Đang chờ cá cắn** | **Sau khi bấm hủy** |
| ![Thanh dụng cụ ẩn, vẫn còn nút hủy câu](before-cancel.webp) | ![Thanh dụng cụ hiện lại, cần vẫn đang chọn](cancelled.webp) |

- **C04–10** · Xem đoạn giây 4–5 rồi 9–11. Vòng sóng mới xuất phát từ vị trí mới của phao. Vòng trước vẫn lan từ điểm cũ rồi nhạt dần. Khi cá chạy ngược và người chơi thu dây trở lại, hướng cá đổi dần. Khi gần đứng yên, dao động ngang nhỏ không làm cá lật hướng.
- **Thanh dụng cụ** · Chọn cần, ném, bấm hủy khi đang chờ, ném tiếp, giật và giữ/nhả guồng đến khi bắt được cá. Trong lượt câu, thanh vẫn nằm trong bố cục nhưng `inert` ngay khi vào Charging. Mobile chuyển độ mờ trong 180 ms. Ở mẫu 150 ms, thanh đang mờ và đã ngừng nhận chạm. Hủy xong, thanh hiện lại, cần vẫn được chọn. Nút thu dây và hủy câu giữ vị trí của chế độ câu.
- **Điều kiện** · Bản Vite production, Chromium 156, ANGLE Mesa llvmpipe, DPR 1. Cảm ứng giả lập 844 × 390 Low và chuột 1152 × 648 Medium với giảm chuyển động. Môi trường V4 tại bến, FOV 65°, hạt ngẫu nhiên 18. Tự đặt góc máy và rút ngắn phần chờ cá cắn ở lượt thứ hai. Không can thiệp khoảng cách, lực quẫy, độ căng, kết quả hoặc hình ảnh. Video ghi lượt thứ hai, 166 khung hình ghép ở 12 hình/giây, không âm thanh. Nhịp ghép ảnh không phải phép đo hiệu năng.

![Desktop Medium khi bật giảm chuyển động, hai vòng sóng ở hai tâm khác nhau](desktop.webp)

## Chi phí và phạm vi

| Thay đổi trên `5366809` | Trước | Sau |
| --- | ---: | ---: |
| Vòng sóng độc lập trong shader | 1 | 3 |
| Giới hạn giọt trên Low | 12 | 12 |
| JS Lake đã minify, byte | 961.018 | 961.479 |
| JS index đã minify, byte | 590.058 | 590.147 |
| CSS index đã minify, byte | 184.513 | 184.618 |

Mỗi lần quẫy cách lần trước ít nhất 0,64 giây. Vòng cũ tan hết sau 1,88 giây trước khi quay lại ô đó ở giây 1,92. Hủy, đổi dụng cụ hoặc kết thúc lượt sẽ xóa các vòng của lượt câu. Lúc nhấc/thả cá dùng lại ô đầu. Dùng ba vector cố định trong shader hồ. Bỏ qua ô trống và vùng ngoài bán kính tác động trước khi tính đỉnh sóng. Không thêm pass, mesh hay sampler. Tái sử dụng hai vector cho phao, đường ném và phép dò vật cản.

Thân cá nhô lên, bóng dưới nước, phao và vệt chữ V lấy chung hướng theo dịch chuyển ngang trên mặt hồ. Giữ hướng khi tốc độ không quá 0,14 m/s. Giới hạn xoay từ 3,6 rad/s xuống 2,4 rad/s sát bờ. Tạm dừng giữ nguyên góc và tuổi sóng. Không đổi công thức ném, thời gian quẫy, HUD câu, xử lý điều khiển hay schema lưu.

## QA targeted

Phiên `pr53water`, T1/P0, một worker. Chỉ chạy `test:targeted` và kiểm hình liên quan theo yêu cầu, kể cả bước D. Runner ghi targeted ở stage C. Mỗi hàng dùng một lệnh với tệp và tên trong bảng.

```sh
npm run test:targeted -- --session pr53water --workers 1 --suite "tests/$file" --name "$name"
```

| Bước | file | name | Đạt | Lượt |
| --- | --- | --- | ---: | --- |
| C | unit/hands.test.ts | 13.5 fishing water | 6 | run-NfAuP7 |
| D | unit/hands.test.ts | VA-04 · water and tackle | 4 | run-lUlvtm |
| D | unit/hands.test.ts | C02–08 aligns | 2 | run-ru005a |
| D | unit/hands.test.ts | VA-09 C08 | 1 | run-hWmBgY |
| D | unit/fishing.test.ts | G01 WORLD-04 | 1 | run-j23QW7 |
| D | unit/fishing.test.ts | PB-05B C11–13 same seed | 3 | run-evOaoV |
| D | browser/controls.spec.ts | field checks rod and cancel stay reachable with raised actions | 1 | run-paP6eS |

**Đạt 17 ca unit và 1 ca Chromium**. Tổng thời gian runner 186,97 giây. Bổ sung hồi quy cho ba lần quẫy và tái sử dụng ô đã tan, đảo hướng ở bước thời gian 1/60 và 1/12 giây, giữ hướng khi trôi chậm và hướng của mô hình cá so với phao. UI-04 kiểm thêm thời gian chuyển độ mờ, `inert`, điểm chạm nút bị ẩn, cần đã chọn sau khi hủy và giảm chuyển động. 144 mẫu Idle/Waiting trên 926 × 345, 844 × 390 và 667 × 375 không có lỗi vùng chạm.

Trong lượt kiểm hình, thanh dụng cụ không nhận tương tác ở 171/171 mẫu mobile và 172/172 mẫu desktop từ Charging đến hết Reeling. Cả hai lần hủy đều trở lại Idle với cần đã chọn. Chế độ giảm chuyển động trên desktop cho thời gian chuyển bằng 0. Không ghi nhận lỗi trang hoặc lỗi biên dịch shader. Vite vẫn cảnh báo có chunk lớn hơn 500 kB như bản trước.

**Development Acceptance PARTIAL** chờ duyệt hình và thao tác. **Release Acceptance PARTIAL** chờ kiểm trên điện thoại và GPU thật. Chưa kiểm cảm giác điều khiển trên Android/iOS thật, chi phí GPU hay nhiệt. Không chạy toàn bộ suite, changed, final, delta hoặc benchmark theo yêu cầu.

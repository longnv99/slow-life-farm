# 13.1 · Gọi Bug từ hiên, ngồi bên cửa sổ và cho ăn

Hotfix từ `main` tại `57f89cd` sau PR #46. [Video cận cảnh Bug chạy tới, vẫy đuôi và ăn hạt](bug-call-feed.mp4) dài 6 giây. Đoạn cho ăn bắt đầu ở giây 3,25. Clip dùng AI, bộ xương và mã hiển thị trong game với nền đơn sắc để dễ thấy chuyển động.

| Vừa gọi Bug cạnh đèn hiên | Bug nhảy sau khi người chơi ngồi xuống |
|---|---|
| ![Bug bên cột đèn nhìn từ trong nhà](arrival-porch.webp) | ![Bug đang nhảy từ sàn lên đệm](arrival-jump.webp) |
| **Ngủ cạnh chân, sát khay trà** | **Hạt trên sàn hiên trước khi ăn** |
| ![Bug cuộn tròn cạnh đầu gối](arrival-sleep.webp) | ![Bug cúi xuống mười hạt trên sàn](arrival-kibble.webp) |

Ảnh chụp cảnh game ở 960 × 540, Low, Vite và Chromium với WebGL phần mềm. Đặt trạng thái ban đầu trong phiên chơi cục bộ và tiến mô phỏng 60 bước/giây. Ba ảnh đầu thuộc cùng một lượt gọi. Ảnh cho ăn chụp riêng ở giây 0,83. Kiểm tra qua phiên game và bộ điều khiển ghế, lấy hình từ canvas 3D, không kiểm thao tác bấm HUD.

## CAT-02, CAT-03, CAT-04 · Tái hiện và sửa lỗi

Mở cửa cabin. Đặt Bug đã nhận nuôi ở `(0.735, -1.62)`, người chơi ở `(-0.66, 3.79)` với yaw `-0.34`. Gọi rồi đứng yên hoặc ngồi sau 0,5 giây.

- Trước khi sửa, hai mẫu cách nhau tối đa 15 cm có thể đều an toàn dù đoạn giữa cắt qua góc chân đèn. Bộ tìm đường liên tục chọn lại đoạn mà bước di chuyển từ chối. Khi ngồi, đích gọi cũ cũng có thể được giữ lại.
- Nay kiểm tra thêm khoảng cách từ các góc vật cản đến đoạn đường trong hệ tọa độ của vật, kể cả khi vật xoay. Dùng ô không gian sẵn có, giữ giới hạn tìm đường và nhịp quyết định cũ. Tọa độ tái hiện chỉ dùng trong kiểm thử.
- Khi người chơi đứng, Bug tới cách 1,08 m và vẫy đuôi chào. Nếu ngồi khi Bug đang chạy hoặc vừa đến, Bug đổi đích sang điểm lấy đà có đường đi và nhảy lên ghế. Nếu cửa đóng, Bug chờ đến khi có lối. Đứng dậy trước khi Bug bật nhảy sẽ hủy chuyến lên ghế.

## CAT-01, CAT-06 · Đuôi và hạt

Bug nâng gốc đuôi, cong chóp rồi vẫy nhẹ trong 2,2 giây khi chào. Khi cho ăn, 10 hạt rơi lệch nhịp, nảy và lăn ngắn trên mặt sàn. Bug cúi đầu, dịch mõm và nhai 5 nhịp. Mỗi nhịp lấy 2 hạt. Giữ nguyên thời lượng ăn 2,6 giây, điểm thân thiết, kho đồ và world v6.

| Hạng mục | Khi chưa hiện hạt | Khi hiện hạt | Sau bữa ăn |
|---|---:|---:|---:|
| Lượt vẽ cả cảnh quay cận Low | 3 | 4 | 3 |
| Tam giác riêng của hạt, tính từ lưới | 0 | Tối đa 200 | 0 |

Số lượt vẽ lấy từ `renderer.info.render.calls` của cảnh quay có nền, mèo và bóng tiếp xúc. Đuôi dùng xương có sẵn. Mỗi hạt có 20 tam giác. Tạo một `InstancedMesh` khi cần, tái sử dụng và ẩn khi ăn xong, bị ngắt, khuất tầm hoặc ở mức chi tiết xa. Không suy ra FPS hay chi phí GPU điện thoại từ WebGL phần mềm.

## Kiểm thử có lọc

Phiên `call46` dùng `npm run test:targeted -- --session call46 --workers 1 --suite <tệp> --name '<bộ lọc>' --reason '<lý do>'`. Bộ lọc về đuôi và hạt dùng `tests/unit/cat-model.test.ts`. Các bộ lọc còn lại dùng `tests/unit/cat-navigation.test.ts`.

| Bộ lọc | Lượt | Đạt |
|---|---|---:|
| `13.1 porch call` | `4gh7cc` | 5 |
| `13.1 porch recovery` | `I2royh` | 2 |
| `13.1 greeting and kibble` | `movPZI` | 3 |
| `13.1 hotfix cat escapes` | `1i4FqT` | 2 |
| `13.1 hotfix cat waits when the player` | `jLbiMa` | 2 |
| `13.1 cabin door` | `jvgxLn` | 2 |
| `13.1 hotfix cat tries another call` | `KoqHiE` | 1 |
| `13.1 cat routes every outing` | `w7uFKP` | 1 |
| `13.1 cat waits before joining the window seat` | `Z9I2E0` | 1 |
| `13.1 cat habits cancel a visit` | `JKyWu4` | 1 |
| `13.1 cat waits outside a closed door` | `icNpkD` | 1 |
| `13.1 cat habits let a sheltered cat` | `ridcfI` | 1 |
| `13.1 cat runs to greet a homecoming` | `MoTxJV` | 1 |

`npm run test:report -- --session call46` giữ lượt chẩn đoán `ItkoYI` với `--diagnostic` trước khi sửa, cả 5 ca `13.1 porch call` đều lỗi. Sau sửa đạt 23/23 ca trong 13 lượt, gồm hai góc thẳng và xoay, gọi lại từ điểm kẹt, chờ cửa, đổi đích, hai tình huống cửa 57,87% và 62,5%, hoạt ảnh và tái sử dụng hạt.

ESLint với `--max-warnings 0` và TypeScript Compiler API theo `tsconfig.json` đạt trên 7 tệp TypeScript thay đổi. Phạm vi hotfix chỉ kiểm tra các luồng liên quan. Không chạy full suite, E2E, QA diện rộng, production build hay benchmark. Chưa xác minh trên thiết bị thật.

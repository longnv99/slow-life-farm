# 11.6B · Nước và thức ăn trong chuồng

[Final Visual Refinement · Ảnh và QA sau 889229c](final/README.md)

**Development Acceptance · TARGETED** trên `a651f27` (main đã gồm PR #33). Session `water116b`. Chỉ thay đổi trình diễn 3D. Giữ hợp đồng save, dữ liệu đàn, camera, HUD, va chạm, AI và hồ câu. **Release Acceptance · UNVERIFIED** trên thiết bị thật. Không thay đổi các gate và kết quả trước đây.

## So với 01-approved-target.png

Ảnh từ build Vite trên Chromium Cloud, SwiftShader, môi trường V2 và fixture `expanded()`. Chụp mới cả hai phía với cùng số phần và góc nhìn. Ảnh trước dùng main, không dùng ảnh cũ trong ZIP làm baseline vì máng ăn trong ảnh đó rỗng. Dùng Playwright cố định camera khi trình duyệt nạp module cảnh cho lượt review. Không thêm đường tắt vào game. HUD vẫn theo vị trí nhân vật ở cabin. Khung hình xấp xỉ prototype, khác ánh sáng, HUD, vị trí vật nuôi và thời điểm hoạt ảnh. Nhấn ảnh để xem kích thước gốc.

| Desktop · 1366 × 650 · High | Trước | Sau |
|---|---|---|
| Góc mẫu | ![Trước](d-sample-before.webp) | ![Sau](d-sample-after.webp) |
| Máng nước | ![Trước](d-water-before.webp) | ![Sau](d-water-after.webp) |
| Hồ vịt | ![Trước](d-pond-before.webp) | ![Sau](d-pond-after.webp) |
| Thóc, ngô và cám | ![Trước](d-feed-before.webp) | ![Sau](d-feed-after.webp) |
| Cỏ và rơm | ![Trước](d-hay-before.webp) | ![Sau](d-hay-after.webp) |

| Mobile giả lập · 844 × 390 · Low | Trước | Sau |
|---|---|---|
| Góc mẫu | ![Trước](m-sample-before.webp) | ![Sau](m-sample-after.webp) |
| Máng nước | ![Trước](m-water-before.webp) | ![Sau](m-water-after.webp) |
| Hồ vịt | ![Trước](m-pond-before.webp) | ![Sau](m-pond-after.webp) |
| Thóc, ngô và cám | ![Trước](m-feed-before.webp) | ![Sau](m-feed-after.webp) |
| Cỏ và rơm | ![Trước](m-hay-before.webp) | ![Sau](m-hay-after.webp) |

| Máng vịt | Rỗng | Một phần | Đầy |
|---|---|---|---|
| Desktop | ![0](d-empty.webp) | ![1](d-low.webp) | ![3](d-sample-after.webp) |
| Mobile | ![0](m-empty.webp) | ![1](m-low.webp) | ![3](m-sample-after.webp) |

Tọa độ camera thế giới, y = 1,62 m. Góc tính bằng radian.

| Góc | x | z | yaw | pitch |
|---|---:|---:|---:|---:|
| Mẫu và ba mức | 39.37 | 7.12 | 1.71 | −0.48 |
| Nước | 39.45 | 7.86 | 2.25 | −0.78 |
| Hồ | 38.8 | 5.8 | 1.4 | −0.56 |
| Hạt | 35.4 | 7.86 | 2.2 | −0.72 |
| Cỏ | −21.65 | 23.85 | 2.22 | −0.64 |

## Tự review và tinh chỉnh

- Máng nước có ván đáy, thành trong sẫm, bóng sát mép và phản chiếu đổi theo tia nhìn. Dùng màu trời của cảnh, texture thông sẵn có và hình hàng rào ước lượng. Phản chiếu không sao chép chính xác mọi vật thể đang chuyển động. Không thêm lượt render cảnh.
- Hồ có lớp sỏi vùng nông, màu xanh rêu đậm dần vào giữa. Lần đầu còn vòng trắng cũ trên vịt và bờ đá đa giác. Đã bỏ vòng theo đồng hồ, chuyển sang gợn tắt dần khi vịt di chuyển hoặc mò trong vùng nước. Lần cuối giảm bóng đều trên đá, dùng lại vân đất làm bump. Chụp lại góc mẫu và hồ. Ảnh cận máng và ảnh desktop rỗng, vơi có trước chỉnh sửa riêng trên đá.
- Hạt ban đầu thưa. Đã tăng mật độ, thay đổi kích thước, màu và độ cao. Cỏ và rơm có sợi gấp. Mỗi máng ăn vẫn dùng một mesh. Cả đống vun co theo lượng từ đáy. Điểm rơi khi đổ và đích mỏ/mõm cùng dùng mức theo khẩu phần. Mức này là mặt tiếp xúc danh định, từng hạt và sợi có độ nổi riêng.
- Low dùng khoảng 48% số hạt và sợi, lưới thưa hơn, bỏ hai lớp sóng nhỏ. Gợn giới hạn một tâm trên mỗi mặt nước và có khoảng nghỉ. Giảm chuyển động dừng sóng và xóa gợn. Không thấy hạt xuyên thành hay vệt trắng cố định trong ảnh đã xem. Chưa kiểm nhấp nháy dài hạn hoặc khi GPU thật đổi tốc độ khung hình.

## QA có giới hạn

Chỉ T1/P0 theo yêu cầu. Lệnh chung `npm run test:targeted -- --session water116b --workers 1 --suite tests/unit/bonding.test.ts --name "<lọc>" --reason "<lý do>"`.

| Lọc | Run | Kết quả |
|---|---|---|
| 11.6B | YaUrJH | FAIL lần đầu do thiếu import species ở nhánh âm thanh bước chân gà. Khôi phục import. |
| 11.6B | bzZZB5 | 1 qua, 66 bỏ qua theo lọc. Chạy flock Low với FarmSession và canvas giả. Đổ nước, thêm hạt, chạm mỏ khi uống, vịt ở trong và ngoài hồ, giảm chuyển động, tiêu thụ 3 → 0, giới hạn hình học. |
| clears the near board | F20LIq | 5 qua, 62 bỏ qua theo lọc. Mỏ và mõm 5 loài khi ăn và uống, mức một phần và đầy, khoảng hở với thành và sai số tiếp xúc dưới 12 mm. |

`npm run build` tạo bản chụp. Đọc chẩn đoán TypeScript của các tệp thay đổi và kiểm `git diff --check`. Đây là kiểm tra hình ảnh có camera cố định và kiểm tra tương tác ở cấp renderer, chưa chơi trọn luồng bằng bàn phím hay chạm. Không chạy full D108, changed, final, toàn bộ unit/E2E hay benchmark. Chưa xác minh GPU thật, Android/iOS, trình duyệt khác hoặc hiệu năng toàn game.

| Chi phí tĩnh | main | 11.6B |
|---|---:|---:|
| Chunk Lake theo Vite, gzip | 372,60 kB | 374,85 kB |
| Mesh động cho 5 cặp máng | 10 | 10 |
| Lượt phản chiếu cảnh bổ sung cho khu chuồng | 0 | 0 |

Số mesh theo mã, không phải phép đo draw call hoặc FPS. Mặt hồ thêm một mesh riêng. Đá lớn dùng một batch thay chỗ đĩa nước cũ, sỏi chung batch đá. Bỏ mesh vòng trắng trên từng con vịt.

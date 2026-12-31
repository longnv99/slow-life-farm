# Chuyển động cá trong bể C

Nền [main sau PR #57](https://github.com/longnv99/slow-life-farm/commit/f22dd3c9e62ccce37cbf1d16a660bd681006aeb1) · [Mô phỏng](../../../../src/render/aquatics/swim.ts) · [Vật liệu](../../../../src/render/aquatics/shoal.ts) · [Cấu hình bể](../capacity/README.md)

## Cá có đi đúng hướng đầu không?

Đọc từng hàng từ trái sang phải. Cá Oranda nâu có viền sáng quay mặt về bên trái. Ở hàng trên, cá trượt sang phải. Ở hàng dưới, cá tiến sang trái. Ba ảnh cách nhau 0,9 giây, giữ nguyên góc cắt trong mỗi hàng.

![Oranda trong bể 300 điểm, hàng trên trước và hàng dưới sau](oranda.webp)

Bản cũ đuổi theo vị trí trên quỹ đạo định sẵn trong khi hướng đầu thay đổi riêng. Khi tách đàn, cá còn có thể bị đẩy lùi. Bản mới cho cá tiến theo hướng đầu, giảm tốc trước chỗ hẹp và hủy phần bước tiến gây va chạm. Đầu dẫn hướng, thân cong, đuôi theo sau và đổi nhịp khi cá lướt hoặc nghỉ.

| Cá theo dõi | Khoảng trong video | Trượt lùi trước | Trượt lùi sau | Tiến về phía đầu sau sửa |
| --- | --- | ---: | ---: | ---: |
| Ryukin đỏ #1 | 1,10–3,90 giây | 10,82 cm | 0 cm | 2,24 cm |
| Oranda nâu #14 | 6,03–7,83 giây | 12,71 cm | 0 cm | 8,07 cm |
| Cá đĩa #7 | 11,37–14,07 giây | 18,33 cm | 0 cm | 1,73 cm |

Đo vị trí tâm và hướng trục −X của lưới sau khi tách cá, theo đơn vị thật của bể. Chỉ cộng dịch chuyển ngang ngược chiều đầu khi trị tuyệt đối của thành phần ngang của hướng đầu lớn hơn 0,5. Các cửa sổ khung hình là 33–117, 181–235 và 341–422, đếm từ 0. Chỉ số này không bao gồm dịch chuyển theo độ sâu và chiều cao. Trong [kiểm thử 3D](../../../../tests/unit/swim.test.ts), ba cá thể trên đều mất dưới 1 cm theo hướng đầu trước khi lấy lại đà trong 30 giây mô phỏng.

## Bốn cảnh đối chiếu

Video đi kèm bàn giao dùng trực tiếp bộ dựng bể của game trong Chromium, tách khỏi phần còn lại của căn nhà. Giữ cùng đàn, mã cá, Cỡ dễ ngắm, góc máy, mức đồ họa và bước 1/30 giây cho hai bản. Cách xếp đàn ban đầu thay đổi. Khung trên là bản cũ, khung dưới là bản mới. Cảnh cuối gồm 8 neon, 2 cá chuột, betta, cá đuối và cá rồng.

![Ryukin, Oranda, cá đĩa và đàn neon](scenes.webp)

| Cảnh | Chất lượng | Số con | Điểm | Tam giác cả bể trước → sau |
| --- | --- | ---: | ---: | ---: |
| Ryukin | Low | 20 | 240,9 | 17.667 → 17.667 |
| Oranda | Low | 20 | 300 | 16.693 → 16.693 |
| Cá đĩa | High | 7 | 280,7 | 43.955 → 43.955 |
| Nhiều tầng bơi | Low | 13 | 178,6 | 16.128 → 16.128 |

Mỗi cảnh giữ 3 lượt vẽ cho cả bể, trong đó có 1 lượt cho đàn cá. Dùng lại hai texture. Mỗi cá thêm hai giá trị điều khiển uốn thân và kiểu vây. Chi phí tính toán ở CPU và shader có thay đổi. Dự đoán tránh nhau tối đa 8 lần mỗi giây, dừng vòng tách sớm khi không có tiếp xúc. Giữ LOD và dừng cập nhật bể khi bị che.

## Kiểm tra trực tiếp trên bản production

Chromium trên Linux dùng SwiftShader, DPR 1. Từ màn hình ngắm bể, dùng nút Cá tiếp theo, đối chiếu Ryukin đỏ #1, 16,8 cm, 135,48 g. Đếm lệnh vẽ WebGL trong bốn khung trước và bốn khung sau khi chọn. Trên Mobile giả lập V2 Low, mỗi khung có 50 lượt toàn cảnh và một lượt 7.208 tam giác của đàn 20 con, khớp [mốc trước](../capacity/README.md). Trên Desktop V6 High, 7 con giữ 53 lượt vẽ toàn cảnh trong cả 8 khung. Cả hai lượt kiểm không ghi nhận lỗi JavaScript hoặc WebGL.

| Mobile cảm ứng giả lập · 844 × 390 | Desktop · 1280 × 720 |
| --- | --- |
| ![Ban ngày, 20 con, Low](mobile.webp) | ![Ban đêm, 7 con, High](desktop.webp) |

## QA có lọc · swim58

- `npm run test:plan -- --session swim58 --workers 1 --task fix --base f22dd3c --scope fishing` dùng để xác định phạm vi. Chọn trực tiếp bộ bơi vì bộ này chưa được đăng ký trong bộ chọn tự động của bản nền.
- `npm run test:targeted -- --session swim58 --workers 1 --suite tests/unit/swim.test.ts --name "aquarium swimming"` đạt 12/12. Kiểm nhịp bơi, hướng, đổi đàn khi dừng, đổi tỉ lệ và vùng bao khi quay trong bốn đàn 20 con, mỗi đàn 905 bước ở 30 Hz.
- `npm run test:targeted -- --session swim58 --workers 1 --suite tests/unit/graphics.test.ts --name "Fishing Overhaul meshes"` đạt 8/8. Kiểm lưới, LOD, chọn đúng cá đang quay, vây, giảm chuyển động, tạm dừng và bể khuất.
- `npm run test:report -- --session swim58` ghi hai lượt đạt, 20 ca, 6,24 giây. Kiểm ảnh production và video được thực hiện riêng.
- `npm run typecheck`, ESLint trên 5 tệp TypeScript thay đổi với `--max-warnings 0`, `git diff --check` và `npm run build` đạt. Vite vẫn cảnh báo gói JavaScript trên 500 kB.

Chỉ kiểm phần bị tác động theo yêu cầu. Không chạy hồi quy hoặc benchmark diện rộng. Development Acceptance và Release Acceptance giữ PARTIAL. Các cá lớn có thể phải đợi nhường đường hoặc che nhau khi nhìn từ trước. Tốc độ phát video dùng bước cố định. FPS, nhiệt, pin và độ trễ trên Android, iOS và GPU thật vẫn UNVERIFIED.

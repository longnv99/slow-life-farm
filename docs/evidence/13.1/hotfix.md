# PR #46 · Hotfix 13.1

Kiểm riêng sáu thay đổi trên nhánh `feature/13.1-black-cat-companion` từ `83def50`. [Bằng chứng từng lượt, chuyển động của cửa và số đo âm thanh](hotfix.json) · [Phạm vi 13.1](../../../phases/13.1-black-cat-companion.md)

## Pause trên điện thoại ngang

| Trước · 568 × 320 | Sau · 568 × 320 |
|---|---|
| ![Gọi mèo chiếm nửa hàng và Tiếp tục xuống dòng](pause-before-568.webp) | ![Hai nút dưới cùng nằm cạnh nhau](pause-final-568.webp) |

![Pause trên màn hình 844 × 390](pause-final-844.webp)

Ảnh từ bản production Low trong Chromium. Ở cả hai kích thước, chín nút có nền cao 36 px, tâm nhận chạm, vùng chạm tối thiểu 44 × 44 px. Gọi mèo và Tiếp tục rộng 161,5 px mỗi nút. Ca cảm ứng mở lại Pause sau khi nhấn Tiếp tục, chạm Gọi mèo và nhận đúng lời nhắc mở cửa. Khi chưa kết thân, nút Tiếp tục vẫn chiếm cả hàng.

Kiểm bổ sung ở 562 × 319 bằng cách thay ba nhãn Hướng dẫn, Gọi mèo, Tiếp tục từ 11 bảng dịch trong cùng hộp thoại. Không có chữ tràn hay tâm nút bị che. Phép kiểm này chỉ đo bố cục ba nhãn.

## Tái hiện và sửa

- **CAT-03 · Cửa cabin.** Ở 60 bước/giây, đặt mèo tại (2,805 m, 3,37 m), người chơi tại (1,3 m, 4 m). Trước sửa, cửa dừng ở 57,87% sau 6 giây. Khi không thể né thẳng, mèo tìm lối ngắn quanh đồ đạc trên lưới 20 cm, xét tối đa 144 ô lấy từ hàng đợi. Tránh cả cung quét còn lại lẫn góc cụt phía lò sưởi. Nếu người chơi chắn lối duy nhất, mèo chờ ít nhất 0,65 giây rồi tìm lại. Không ép cửa xuyên qua mèo. Kiểm thêm khả năng gọi lại sau khi cửa đã mở.
- **CAT-03 · Gọi ở bến.** Với mèo ở (0, −12,8 m) và người chơi ở (0, −15 m), vị trí đầu tiên có thể nhìn thấy nhưng không đi tới được. Bản trước trả về `blocked`. Bản sửa xét các vị trí còn lại trong cùng một lần tìm đường tối đa 640 bước. Mèo tới phía gần, dừng cách người chơi 1,08 m.
- **CAT-05 · Lưu và kho.** Bắt đầu với 25 điểm, vuốt lên 40, nhận nuôi và mua hạt khi lần ghi đầu chưa xong. Trước sửa, nhánh hủy mua khôi phục cả việc nhận nuôi chưa lưu. Bản sửa dùng quan hệ đã ghi thành công gần nhất. Nếu lỗi ngay lần đầu, giữ mèo hoang 25 điểm. Nếu lần đầu thành công và lần sau lỗi, giữ 40 điểm. Tên, tiền, kho và dữ liệu xuất đều khớp với trạng thái đã lưu trong hai ca. Không đổi cấu trúc world v6.
- **CAT-04, CAT-06 · Âm thanh.** Tiếng meo, ngáy và rừ rừ trong cabin đi thẳng qua hiệu ứng. Ngoài trời vẫn theo mức truyền âm của đàn vật nuôi. Khi đo bằng Web Audio của Chromium, đặt hệ số đàn ở 0,14 và so RMS trước và sau khi qua bộ trộn, đã loại hệ số SFX. Tín hiệu rừ rừ đo được 1,00 trong nhà và 0,14 ngoài trời. Bốn lượt phát chỉ tạo một AudioBuffer mono 12 kHz, 36.000 mẫu, 144.000 byte. Mỗi lượt vẫn có nguồn phát riêng. Bộ đệm tạo khi cần và được bỏ tham chiếu khi đóng phiên.

Đối chiếu riêng chuyển động cửa bằng cùng tọa độ trong mô phỏng. Không có bước nào đặt mèo vào vùng cấm. Tần số bên dưới là bước mô phỏng.

| Bước/giây | Lúc cửa tạm dừng | Mở đủ 100% sau | Khoảng cách nhỏ nhất từ tâm mèo tới cánh cửa |
|---:|---:|---:|---:|
| 30 | 55,56% | 2,30 giây | 0,3684 m |
| 60 | 57,87% | 2,28 giây | 0,3438 m |
| 120 | 57,87% | 2,25 giây | 0,3438 m |

## Kiểm có lọc

Phiên `bugfix46`, T1/P0, một worker. Lệnh chung `npm run test:targeted -- --session bugfix46 --workers 1 --suite <tệp> --name '<bộ lọc>' --reason '<lý do>'`. Hai lượt chẩn đoán trước sửa có thêm `--diagnostic`. Giữ kết quả gốc trong `npm run test:report -- --session bugfix46`.

| Tệp | Bộ lọc | Kết quả |
|---|---|---|
| tests/unit/cat-navigation.test.ts | 13.1 hotfix | VAeQN8 lỗi 2/2 trước sửa. m9omiI đạt 3/3, gồm chờ người chơi nhường đường |
| tests/unit/cat-bond.test.ts | 13.1 hotfix | WOGyBV lỗi 2/2 trước sửa. hjjBfs đạt 2/2 |
| tests/unit/cat-interaction.test.ts | 13.1 hotfix audio | BMlyC8 đạt 2/2 |
| tests/unit/inventory.test.ts | serializes a single accepted order | 9LjMhf đạt 1/1 |
| tests/unit/cat-bond.test.ts | 13.1 cat blocks read-only | lsoaPr đạt 1/1 |
| tests/unit/cat-navigation.test.ts | 13.1 cat yields to, 13.1 cat waits outside, 13.1 cat runs to greet, 13.1 cat routes every | cN7FfF, emij30, OuFAs5, UzmqXA đạt 4/4 |
| tests/unit/cat-interaction.test.ts | 13.1 cat purr, 13.1 cat voice | JwMyK6, 7xr8G2 đạt 2/2 |
| tests/browser/companion.spec.ts | 13.1 hotfix keeps Call cat | SimCvh đạt 1/1 trên Chromium giả lập cảm ứng ngang, đồ họa Thấp |

Sau sửa đạt 15 ca unit và một luồng trình duyệt. `npm run typecheck`, ESLint tệp TypeScript thay đổi với `--max-warnings 0` và `npm run build` đều đạt. Hai gói JS vẫn trên 500 kB. Tổng JS và CSS tăng 2.390 byte, tăng 594 byte khi nén gzip mức 6 từng tệp so với `83def50`. Không thêm phụ thuộc hay tài nguyên đồ họa.

Chỉ kiểm thay đổi theo yêu cầu. Không chạy toàn bộ unit, E2E, D108 diện rộng hoặc benchmark. WebGL phần mềm Mesa llvmpipe. Chưa xác minh cảm ứng, loa và hiệu năng trên Android/iOS thật. Development Acceptance chờ review PR, Release Acceptance giữ PARTIAL.

# Bug vờn bướm · CAT-01–03, CAT-06, NAT-03, NAT-08

Gốc `80a7843` sau PR #50. [Cách quan sát và điều kiện](../../../../phases/13.3-living-nature.md). Dùng chuyển động trên bộ xương của Bug và cánh bướm hiện có, giữ nguyên lưới, âm thanh, phần thưởng và save.

| Nhìn theo | Hạ vai | Giơ chân | Bướm bay đi |
|---|---|---|---|
| ![Chờ bướm](watch.webp) | ![Chuẩn bị bật](crouch.webp) | ![Bướm né](swat.webp) | ![Bug ngồi nhìn](follow.webp) |

[Mobile Low khi vươn chân](mobile.webp) · [Mobile Low sau khi đáp](mobile-follow.webp).

## Điều kiện và kết quả

Kiểm tra trong bản dựng WebGL riêng. Dùng seed 53 và 9 giờ 42 phút, đặt Bug ban đầu cách hoa cúc khoảng 1,65 m trong đồng cỏ. Giữ máy ở bên cạnh, điều chỉnh góc và zoom để theo hành động. Không gán tư thế, chọn sẵn bướm hay ép kết quả ngẫu nhiên. Cùng một hoa ở (−30,99 m, 17,61 m) trên hai cấu hình. Clip desktop 6,7 giây, 30 khung/giây cố định, không thu âm. Các ảnh được chọn từ lượt kiểm cuối.

Bug đi khoảng 1,03 m, dừng trước bông hoa, hạ vai, bật nhẹ, duỗi chân rồi ngồi nhìn theo đúng con bướm vừa rời hoa. Bướm lượn lên trước mũi, né khỏi bàn chân và rời khung hình. Khi góc máy đổi, mục tiêu vẫn là cùng một cá thể. Không thu nhận, làm bị thương hay xóa bướm khi Bug vươn chân.

Số đo khi Bug vươn chân ở giây 0,20 của cú vờn, trên Chromium với Mesa llvmpipe. Cả hai cấu hình đều thấy hai con bướm. Số lệnh vẽ của Bug và nhóm bướm bằng lúc Bug đang quan sát trong cùng cảnh.

| Cấu hình | Bug và bóng | Nhóm bướm | Lượt vẽ chính |
|---|---:|---:|---:|
| High 1024 × 576 | 2 lệnh, 12.220 tam giác | 1 lệnh, 356 tam giác | 24 lệnh, 419.981 tam giác |
| Low cảm ứng giả lập 844 × 390 | 2 lệnh, 5.886 tam giác | 1 lệnh, 356 tam giác | 21 lệnh, 353.259 tam giác |

Tốc độ xuất video là thông số ghi hình. Chưa đo FPS hoặc chi phí CPU trên thiết bị thật.

## Kiểm tra có lọc trước khi sửa đường qua cổng

41 ca riêng biệt đạt. Phiên `bugplay` chạy theo lệnh dưới đây với từng cặp tệp và bộ lọc trong bảng. Cờ `--reason` lưu lý do từng lượt trong nhật ký. TypeScript và ESLint đạt trên 11 tệp mã và kiểm thử.

```bash
npm run test:targeted -- --session bugplay --workers 1 --suite "tests/unit/$file.test.ts" --name "$filter" --reason "$reason"
```

| Tệp | Bộ lọc | Lượt | Kết quả |
|---|---|---|---|
| cat-navigation | Bug butterfly | run-zFudx4 | 12/12, gồm lệnh gọi từ nhà, nhường đường, xác suất và ngắt chơi |
| cat-navigation | 13.1 cat runs to greet | run-veYXTH | 1/1 |
| cat-navigation | 13.1 cat waits outside | run-oNFk6a | 1/1 |
| cat-navigation | 13.1 cat approaches the pier | run-fjNppI | 1/1 |
| cat-model | cat model | run-Cogn9S | 14/14, gồm chuyển động chân ở 20 và 60 Hz |
| butterflies | 13.3 butterflies | run-QLdaQz | 12/12, gồm Auto, tạm dừng, Giảm chuyển động và tránh người chơi |
| butterflies | Bug | run-MnG4ts | 7/7 kiểm lại sau khi đồng bộ lúc né với cú vờn, đã tính ở dòng trên |

Lượt đầu `run-iZQkZm` có 7 PASS, 2 FAIL khi yêu cầu Bug tìm được đường trú mưa và về nhà ban đêm từ trong bãi rào. Cả hai ca đã dừng chơi, nhưng bộ tìm đường giới hạn số bước trả về trạng thái ngồi chờ. Tách ca bãi trống có đường về và thêm đối chứng cùng vị trí bãi rào với Bug không chơi. Lượt `run-lt5E99` đạt 10/10, sau đó bổ sung tình huống gọi từ trong nhà và bỏ qua một lần xét. Tại thời điểm này bộ tìm đường chưa thay đổi. Sau đó đã sửa đường qua cổng và thay ca đối chứng bằng hai ca bắt buộc Bug về đúng hiên. [Kết quả sau sửa](home.md).

Chỉ chạy targeted và kiểm tra hình ảnh liên quan. Không chạy full suite, full QA hay benchmark toàn game. Development Acceptance và Release Acceptance giữ PARTIAL. Hiệu năng, nhiệt độ và chuyển động trên thiết bị thật **UNVERIFIED**.

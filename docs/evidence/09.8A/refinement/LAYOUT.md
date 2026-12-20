# Mặt bằng D120 · Nội thất nhìn về hồ

[Phóng to](plan.svg) · [So sánh ảnh](review.html) · [Mốc D119](../LAYOUT.md) · [Tọa độ nguồn](../../../../src/world/cabin.ts) · [Collision](../../../../src/world/layout.ts) · [Tư thế](../../../../src/world/fixtures.ts)

![Mặt bằng 10 × 8 m với lối từ cửa tới ba ghế ăn và hai bên giường](plan.svg)

## Hệ trục và giao diện với 09.8B

Mét, (X, Z), chiều cao Y tính từ sàn. World cộng 0,48 vào Y. Yaw và pitch tính bằng radian. Nhìn ra hồ theo −Z, bên phải phòng là +X. Từ bến nhìn ngược, cửa ở trái kính. Vỏ nhà X −5…5, Z 2…10, cao 3,60, dốc 0,52. Tọa độ dưới đây thay phần tương ứng trong D119.

| Chi tiết | Tọa độ và liên kết |
|---|---|
| Kính cố định | Z 2, X −3,58…0,82, Y 0,56…3,06. Đố đứng rộng 35 mm ở X −2,89 / −1,63 / 0,52. Đố ngang Y 2,71. Dùng cùng tọa độ cho đố và vệt nắng. Proxy đặc chặn qua kính. |
| Mái hiên | Tâm (0, 0,08), Y 3,49, rộng 10,55, sâu 4,70, pitch −0,09. Mép cao Y ≈3,70, mép thấp ≈3,28. Đổi cả [vùng chắn mưa](../../../../src/world/shelter.ts). Xà ở Z −1,45 cao 3,048, cột X ±2,1 và ±4,8. Giữ trục bến và vườn. |
| Cửa H01 | Cắt X 1,18…3,18, cao 2,50. Tâm cánh đóng (2,18, 2,15), trục (3,10, 2,15), đầu tự do tới (3,10, 3,99). Nắm X −0,68, Y 1,17, Z ±0,104 trên cánh. Công tắc H04 (1, 2,18). |
| H02, H03 | Cửa sổ sau (−2,60, 9,77) trượt +1,64 theo X. Tủ (0,12, 9,50), ngăn kéo tiến từ Z 8,99 tới 8,43. |
| Lò H08 | (4,36, 4,04), yaw −π/2. Trục tay gạt cục bộ XYZ (0,72, 0,99, 0,49), đầu đồng cách trục 0,129, Z 0,503. Ống khói cùng trục lò. Đèn cũ ở (3,43, 4,04), Y 0,86. |
| H05 | Đệm kính (−1,38, 2,55). Mắt ngồi Y 1,36, X tùy điểm vào, hướng (0, −17). Bàn ăn (−1,73, 5,84), ghế dài X −0,97. Ba ghế lưng nan trên sơ đồ A/B/C ứng với `spindle-front`, `spindle`, `spindle-back`. X −2,515, Z 5,105 / 5,840 / 6,575, mỗi ghế 0,55 × 0,53. Mắt Y 1,23, yaw −π/2, pitch −0,24 khi không xoay thêm. |
| H07 | Bàn trà (2,86, 5,06), bàn ăn và bàn hiên dùng chung bốn mesh tĩnh. Khớp và trạng thái từng bộ độc lập. |

## Neo để dùng ở 09.8C

| Mốc | (X, Z) | Y | Vai trò |
|---|---|---|---|
| mattress | (2,62, 8,64) | 0,61 | 1,68 × 2,18, đầu +Z, proxy cao 0,84 |
| pillow | (2,23, 9,35) | 0,75 | Gối gần cửa sổ |
| hem | (1,99, 8,88) | 0,776 | Điểm trên nếp gấp chăn, u = 0,1875, v = 0,5 của dải viền. Có test đối chiếu vertex thật |
| lying | (2,23, 9,30) | 1,14 | Yaw 0,281, pitch 0,016. Trục ngắm cắt kính tại X ≈0,123, Y ≈1,262 |
| sitting | (1,95, 8,51) hoặc (3,29, 8,51) | 1,38 | Hướng tham chiếu 0,36 / −0,105. H06 nội suy từ hướng người chơi theo cung ngắn |
| feet / feetRight | (1,545, 8,51) hoặc (3,695, 8,51) | 0 | Chân chạm sàn. Tâm capsule đặt theo exits |
| exits | (1,35, 8,51) hoặc (3,89, 8,51) | 0 | Ưu tiên đường vào nếu còn trống, sau đó kiểm lại từng lối |

H06 do người chơi gọi. Mắt đi qua tư thế ngồi trong chuyển động dài 0,52 s mỗi chiều. Reduced Motion bỏ nội suy. Chưa thêm H17 hoặc thay đổi camera khởi động.

## Khoảng trống

- Sofa (2,56, 6,055) rộng 1,86, sâu 0,92, cao 0,89. Lối tới chân giường rộng 1,035 m, trước là 0,82 m. Đi ngang tại Z 7,11.
- Kệ 01–05 tại X 4,64, Z 5,66 + 0,51 × (n−1). Lối tới cạnh phải giường rộng 0,95 m, trước là 0,78 m. Từ mép tủ tới cạnh trái rộng 0,835 m. Kệ 06–12 vẫn tại Z 9,40, X −4,52 + 0,51 × (n−6). Cao 0,94 m. Giữ ID và bốn hướng xoay v6.
- Khoảng từ ghế nan tới mặt bếp rộng 1,055 m. Mọi số trên là khoảng giữa proxy, chưa trừ đường kính người 0,64 m. Kiểm thêm quẹt ngang, lùi và đổi hướng nhanh trên thiết bị thật.

# Mặt bằng 09.8A · Hồ ở phía −Z

[Phóng to sơ đồ](plan.svg) · [Xem trong game](review.html) · [Neo](../../../src/world/cabin.ts) · [Proxy](../../../src/world/layout.ts) · [Cánh và điểm nghỉ](../../../src/world/fixtures.ts)

![Mặt bằng nhà, đường đi hai chiều và khoảng quét](plan.svg)

## Quy ước

Tất cả độ dài tính theo mét. Vị trí ngang ghi (X, Z), chiều cao Y so với sàn, cộng 0.48 khi chuyển sang world. Yaw 0 nhìn −Z, yaw dương nhìn về −X. Kích thước ghi theo X × Z × Y, trừ khi ghi rõ trục. Tâm vỏ (0, 6), X từ −5 tới +5, Z từ 2 tới 10. Người chơi cao 1.80, bán kính 0.32, mắt đứng 1.65, tầm 2.50. Từ phòng nhìn ra, +X là bên phải. Từ bến nhìn vào, +X là bên trái.

## Mốc cho 09.8B

| ID | Tâm hoặc khoảng cắt | Liên kết hai mặt |
|---|---|---|
| `cabin-picture` | Z 2, X −3.58…0.82, Y 0.56…3.06 | Ô 4.40 × 2.50, chia 6, đố ngang Y 2.42. [Khung](../../../src/render/shell.ts) chỉ xây dưới bậu, hai bên và phía trên. Proxy đặc 0.20 m chặn người và ray tác vụ toàn ô. |
| `door` H01 | Lỗ rộng 2.00, X 1.18…3.18, cao 2.50. Cánh đóng tại (2.18, 2.15), 1.84 × 0.15 × 2.50 | Trục phải (3.10, 2.15), quay vào +π/2 trong 0.72 s, mép tự do tới (3.10, 3.99). Tay nắm hai mặt theo tọa độ cục bộ (X −0.68, Y 1.17, Z ±0.104), giữ mặt tới khi buông. |
| `switch`, `porch-light` H04 | (1, 2.18) Y 1.365 và (1.26, −1.80) | Cùng chế độ On/Off/Auto. Đèn mây trên bàn (−1.73, 5.84) Y 2.47. Giữ nguồn bến và lối mòn độc lập. |
| `porch-seat`, `window-seat` H05 | (3.70, 1.28) 1.76 × 0.74 và (−1.38, 2.55) 4.23 × 0.82 | Lối trống từ (0, 0) qua (2.18, 0) tới (2.18, 4.04). Mắt ngồi đọc sách (−1.07, 2.55) Y 1.23, hướng bến (0, −17). |
| `hearth` H08 | (4.36, 4.04), 1.02 × 2.06 × 1.72, yaw −π/2 | Miệng quay −X. Tay gạt cục bộ (0.72, 0.99, 0.49) theo XYZ, đòn dài 0.129. Tâm đèn lửa (3.43, 4.04) Y 0.86. Thân và nắp ống khói đồng trục, tâm nắp Y 6.35. |
| Xà, mái, hiên | Tường 3.60, dốc 0.52, đỉnh 6.20. Xà ngang Y 3.42 tại Z 2.22, 5.055, 8.835 | [Shelter](../../../src/world/shelter.ts) giữ mái dôi 0.66 hai bên, 0.73 trước sau. Mái hiên tâm (0, 0.08) Y 3.26, 10.55 × 4.70, pitch −0.18. Giữ che mưa, không dời hiên. |
| `window` H02 | Lỗ Z 10, X −3.40…−1.80, Y 1…2.30 | Khung trượt sau nhà, tâm (−2.60, 9.77) tới (−0.96, 9.77) trong 0.52 s, tay X −0.67, Y 0.65, Z ±0.099 theo cánh. |
| `drawer` H03 | Tủ (0.12, 9.50), 1.65 × 0.76 × 1.06 | Cánh rộng 1.38, cao 0.32, mép trước Z 8.99 → 8.43 trong 0.44 s. Tay ở giữa, Y 0.78, cách tâm mặt gỗ 0.103 về −Z. |

[Nhìn ra](main.webp) và [nhìn vào](threshold.webp) cho thấy cùng một ô kính, cửa đổi bên theo chiều nhìn. Ảnh ngoài chỉ dùng kiểm vị trí. Hai PNG gốc [trong](../../art-references/lakeside-cozy-cabin/interior.png) và [ngoài](../../art-references/lakeside-cozy-cabin/exterior.png) giữ nguyên trong hồ sơ tham chiếu.

## Mốc cho 09.8C

| Điểm | (X, Z) | Y | Hướng và giới hạn |
|---|---|---|---|
| `mattress` / `bed` | (2.68, 8.64) | 0.61 | 1.74 × 2.24. Đầu +Z, chân −Z, proxy cao 0.84. |
| `bedside.pillow` | (2.29, 9.35) | 0.75 | Gối trái, gần hướng cửa sổ. |
| `bedside.hem` | (1.96, 8.86) | 0.71 | Vùng tiếp xúc dự kiến trên viền chăn. Mesh `bed quilt` tách riêng, nếp tạo dao động cục bộ. Chưa gắn tay hoặc chuyển động H17. |
| `bedside.lying` | (2.29, 9.30) | 1.07 | Yaw 0.49, pitch 0.065 rad. Trục ngắm cắt kính khoảng X −1.60, Y 1.61. |
| `bedside.sitting` | (2.01, 8.51) | 1.38 | Đi qua điểm này khi đến từ trái, đối xứng qua X 2.68 khi đến từ phải. |
| `bedside.feet` | (1.59, 8.51) | 0 | Điểm chân chạm sàn, không đặt tâm capsule ở đây. |
| `bedside.exits` | (1.36, 8.51) và (4.00, 8.51) | 0 | H06 ưu tiên điểm vào, sau đó kiểm lại từng lối bằng walkable. Tủ đầu giường (4.23, 9.43), 0.62 × 0.60. |

[H06](pillow.webp) chuyển mắt qua ngồi rồi nằm trong 0.46 s, chiều dậy đảo ngược, Reduced Motion bỏ nội suy. Thử FOV 65°/90° với biên gần ở 844 × 390, mở tủ và đưa vật chắn vào từng lối. Không gọi H17 khi vào phiên, không đổi tiến trình farm.

## Nội thất, snap và đường kiểm

- `kitchen` (−4.36, 5.36), 1.03 × 4.44 × 0.95. Bếp nấu có gốc X +0.108 so với tâm bàn, yaw +π/2. `dining` (−1.73, 5.84), 1 × 2.14 × 0.78, ghế tựa X −2.59 và ghế dài X −0.92. `coffee-table` (2.86, 5.06), 1.12 × 1 × 0.52. Bộ trà dùng lại H07 ở hai bàn và trên hiên.
- `fireside` (1.23, 5.00), proxy 0.93 × 0.93. `sofa` (2.37, 6.24), 2.16 × 0.92. Giữa lưng sofa và cuối giường còn 0.82 m, dư 0.18 m so với đường kính người. Kiểm trên trục Z 7.11. Cạnh phải giường tới kệ rộng 0.78 m, dư 0.14 m. Đây là hai chỗ cần kiểm khi điều khiển bằng ngón tay.
- [Snap v6](../../../src/world/decor.ts) cao 0.94, giữ ID và chiều xoay. `shelf-front` giữ 01–05 tại X 4.58, Z 5.66 + 0.51 × (n−1). `shelf-side` giữ 06–12 tại Z 9.40, X −4.52 + 0.51 × (n−6). Mỗi vật có vỏ 0.40 × 0.40. Không viết lại save để đổi vị trí.
- Khay hoa là một vật tạm duy nhất, 0.78 × 0.38. Bốn neo (−2.84, 3.38), (−1.92, 3.38), (0.86, 3.48), (−0.94, 7.40). Ở neo thứ ba chỉ chấp nhận 90° và 270° để chừa cửa. Khi khay xoay dọc dưới kính, đi ngang ở Z 4.16 để chừa khoảng trống.
- Đi hiên → (2.18, 4.04) → (−3.36, 4.04) → (−3.36, 5.36). Trở lại Z 4.04 → X 0.18 → Z 7.11 → cạnh giường → quay ra. [Dấu vết](motion.json) ghi bàn phím và cần cảm ứng mô phỏng đến cạnh trái. [Unit](../../../tests/unit/decor.test.ts) kiểm đường thuận nghịch tới cả hai bên, kệ và cửa sau khi mở ngăn kéo.

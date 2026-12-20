# 09.8A · Nội thất nhà ven hồ

**VA-08A PARTIAL · Chờ chủ dự án duyệt mỹ thuật bản dựng.** [So ảnh và xem clip](review.html) · [Mặt bằng và neo](LAYOUT.md) · [Kết quả kiểm thử](TESTS.md) · [Hàng đợi máy thật](hardware.json)

| Mốc | Nội dung |
|---|---|
| Bắt đầu | Main sau [PR #11](https://github.com/longnv99/slow-life-farm/pull/11), `9807d7a`. Nhánh `phase/09.8a-interior-overhaul`. |
| Bản dựng | Runtime `dc705ed`, sửa vị trí test P06 tại `7427c36`. Hai bản chung dist, đã đối chiếu SHA-256 từng tệp. |
| Development Acceptance | Chủ dự án giao riêng A theo D85 trong khi VA-08 còn PARTIAL. Đã thực hiện bốn bước. Chờ xem hình, lối đi, tương tác và các lỗi còn mở. Dừng trước B, không đổi cách mở phiên. |
| Release Acceptance | Chưa đạt. Còn FAIL, môi trường bị chặn, kiểm phần cứng và kiểm tay. Không gộp kiểm tồn từ các phase khác. |

## Từ concept tới bản dựng

1. Đã xem trực tiếp [interior.png](../../art-references/lakeside-cozy-cabin/interior.png) để đặt tỷ lệ và bố cục, [exterior.png](../../art-references/lakeside-cozy-cabin/exterior.png) để đối chiếu chiều nhìn. Khảo sát tường cũ sau khung trang trí và cửa giữa, kiểm đường đi với proxy mới. Giữ vỏ và mái, mở ô thật ở tường trước, dời cửa, đổi hướng lò và trục khói. Giữ H02 ở tường sau. Tiếng tại ngưỡng và ánh hắt dùng neo mới.
2. Lùi giường vào góc sau sofa, kiểm tầm nhìn và hai lối xuống. Thử riêng góc kính, rèm rút, kệ sách, đệm và nắng. Lượt đầu lỗi biên dịch GLSL khi chèn tọa độ âm liền dấu trừ. Đã bọc giá trị và kiểm lại. Mẫu kế tiếp có đệm tối, mép khăn chìm. Chỉnh pháp tuyến cực, nâng đường rủ, thêm bóng áp sát và ánh cửa sổ. Xem lại dưới mưa và nắng xiên trước khi áp dụng sang cả phòng. Mẫu cận đầu chạy được ghi 221 material, 44 chương trình, 5.915.032 byte buffer ở thời điểm chụp. Đây là mốc thử riêng.
3. Xà lộ dưới mái, gỗ bo cạnh với UV theo thớ, đệm có đường viền và nếp, chăn có mép gập, ghế tựa con tiện, tủ xanh xô thơm, bát men, giàn đồng, chao đan, thảm và lò có vòm gạch. Sau lượt xem phòng, chỉnh hướng bóng trên thảm, tách bát quả và bình hoa khỏi khay trà, thêm đèn tường và thay bề mặt đá. Giữ 5 nguồn điểm của scene, dùng ánh bù cục bộ trên vật liệu. Không lấy pixel ảnh tham chiếu vào game.
4. Đưa model, điểm chạm, ray, collider, nguồn âm và các kịch bản thao tác về cùng mặt bằng. Tách chăn, cánh, ngăn, khay và vật cầm khỏi các cụm tĩnh. Giữ world v6, khóa snap, đồng hồ, quyết định cá và dữ liệu cũ. [H01–H16 và giới hạn](TESTS.md).

### Những điểm cần xem khi duyệt

- [Phòng](main.webp), [góc đọc](corner.webp) và [chiều ngược](threshold.webp) thể hiện bếp trái, cửa bên phải kính và lò ở phải phòng. Hệ mái hiên hiện hữu che một phần bầu trời. Bến và đường vườn hiện rõ hơn mặt nước từ trong phòng. Độ sâu xa, chất đá, lửa và độ mềm của đệm vẫn cách điệu hơn concept.
- [Tầm mắt H05](seat.webp) thấy đường ra bến giữa các đố kính. [H06](pillow.webp) nhìn qua cửa sổ với chăn ở tiền cảnh, lưng sofa che phần thấp. [Góc ngủ](bed.webp) gần kệ trống để dành diện tích cho đồ trang trí v6. Cần chủ dự án xem tính tự nhiên của tỷ lệ, nhất là lối hẹp sau sofa.
- [V6](v6.webp) vẫn thấy bếp ở tọa độ máy lịch sử. [Đèn bật, lò cháy](night.webp), [Auto, lò tắt](auto.webp), [đèn và lò tắt](off.webp) cùng góc và giờ. Đèn treo về 24 / 24 / gần 0, lửa về khoảng 1 / 0 / 0. Xem cả [tay gạt và vùng lửa](hearth.webp).
- [Clip](contact.webm) ghi các mốc chạm tay nắm cửa, kéo ngăn tủ và chuyển tầm mắt H06. 54 khung gốc, 15 khung/giây khi phát, ba đoạn riêng, không âm thanh. Đây là chuyển động theo tick, chưa chứng minh nhịp khung hoặc độ trễ trong thời gian thực.

## D91 · Nguồn và cách đối chiếu

Linux Cloud, Chromium 156.0.8078.79 WebGL2 ANGLE SwiftShader. Production qua Vite preview, Medium 1366 × 768 DPR 1, FOV dọc 70°, roll 0, HUD ẩn, seed 808, mô phỏng Đà Lạt 15/06/2026 UTC+7, mặt trời 05:30–18:15, gió 270° 1 m/s, khô. Hai bản cùng fixture SHA-256 `b57b95d0ec0f37dc1bda298ae80490bcdeca46504f62caf5d2a298297fabb316`. [cost.json](cost.json) ghi hash dist, PNG nguồn, view, projection, tick, trạng thái đèn, thời tiết, thông số mỗi lần submit. [SHA256SUMS](SHA256SUMS) dùng cho tệp review đã mã hóa. WebP chất lượng 91, không sửa nội dung khung.

| Đối chiếu | Mắt world XYZ | Yaw, pitch (rad) | Tick và trạng thái |
|---|---|---|---|
| [Phòng cũ](main-before.webp) → [mới](main.webp) | (−0.36, 2.13, 8.22) | 0, −0.085 | 185 · 17:08, cửa mở, đèn On, lò cháy |
| [Giường cũ](bed-before.webp) → [mới](bed.webp) | (−0.85, 2.13, 8.19) | −1.73, −0.29 | 495 · cùng trạng thái phòng |
| [V6 cũ](v6-before.webp) → [mới](v6.webp) | (0, 2.13, 4) | hướng về (−3.65, 6, h 1) | 185 · 21:00, cửa đóng, đèn On, lò cháy |

Không có cặp cũ cùng điều kiện cho mặt bằng mới nên chụp mốc trước tại main sạch. Ma trận, tick, trời, kích thước, AA và preset từng cặp đã kiểm bằng nhau. Giữ ba cặp, bổ sung hai chiều cửa, ghế, gối, ba trạng thái đêm, lò cận và nắng xiên Low theo AC. Giữ nguyên V1 và điểm vào mặc định. Không nhân các góc với mọi preset. [Low lúc 17:49](low.webp) dùng xem nắng riêng. Không so màu với 17:08.

### Tái hiện hình, độc lập với lượt đo

Từ gốc checkout với dependency và Chromium đã có, chạy tuần tự khi cổng 4173 trống. Để tạo Before, dùng cùng [replay.mjs](replay.mjs) trong checkout `9807d7a` ở cùng đường dẫn, build rồi truyền `before day,night`. Không thay đổi mã production. Chế độ chụp khóa nguồn thời gian, nạp fixture vào context riêng, đặt máy cho góc tĩnh, tiến mô phỏng qua subscriber và chỉ gửi các khung cần lưu. Hai tuyến đi không đặt lại vị trí người chơi.

```sh
npm run build
node docs/evidence/09.8A/replay.mjs final day,night,low
node docs/evidence/09.8A/replay.mjs take clip
node docs/evidence/09.8A/replay.mjs route walk,touch
ffmpeg -framerate 15 -i test-results/cabin/take/frame-%d.png -an -c:v libvpx-vp9 -threads 3 -crf 28 -b:v 0 -pix_fmt yuv420p test-results/contact.webm
```

## Chi phí trước → sau

Số liệu toàn cảnh tại khung ghi, không phải đỉnh toàn tuyến. Draw gồm bóng, gương nếu có và màn hình. Trong Three phiên bản này `info.reset()` chạy trước `shadowMap.render()`, do đó không cộng bóng hai lần. Ví dụ khung chính mới 30 bóng + 32 gương ngoài bóng + 81 màn hình. Tam giác cộng mọi pass đã gửi. Geometry, texture và chương trình là số Three đang quản lý tại tick đó. Buffer tính các lệnh cấp phát WebGL quan sát được, gồm index và instance.

| Góc Medium | Draw | Tam giác | Geometry / texture | Chương trình | Buffer, MB | texStorage2D, MB |
|---|---:|---:|---:|---:|---:|---:|
| Phòng | 131 → 143 | 1,599,959 → 1,678,399 | 77/15 → 87/17 | 41 → 49 | 4.71 → 9.30 | 18.70 → 19.14 |
| Cận kính | 97 → 96 | 1,036,842 → 1,107,512 | 82/17 → 91/19 | 42 → 49 | 5.40 → 9.99 | 24.64 → 25.08 |
| Cận giường | 127 → 144 | 1,761,973 → 1,849,103 | 98/28 → 107/30 | 55 → 60 | 7.66 → 12.39 | 26.79 → 27.22 |
| Bến nhìn vào | 125 → 124 | 1,115,282 → 1,194,930 | 101/30 → 110/32 | 55 → 60 | 7.74 → 12.47 | 27.49 → 27.92 |
| V6 | 72 → 77 | 970,802 → 1,049,468 | 69/16 → 72/18 | 38 → 43 | 4.98 → 9.02 | 24.29 → 24.73 |

- Low phòng 111 draw, gồm 30 lượt bóng, 1.125.218 tam giác. Medium cao nhất trong các khung lưu là 146 tại lò. Trần vẫn 120/220/350. Chưa kiểm đỉnh khi di chuyển, preset High, overdraw, shader compile, VRAM hay thời gian GPU.
- Material trong scene 215 → 229. Vải 128² tuyến tính và thảm 256² sRGB thêm 436.904 byte RGBA8 kể cả mip. Ước tính storage tính từng cấp mip với D24 ở 4 byte, chưa gồm padding của driver. Heap thô phòng 58.66 → 68.92 MB, dao động theo GC. Không suy ra leak hoặc bộ nhớ ổn định từ một khung.
- Dist 2.023.468 → 2.046.523 byte. JS thô 1.585.787 → 1.608.842 byte, gzip theo Vite 484.57 → 494.49 kB. Transfer theo Resource Timing 902.427 → 912.101 byte trong fixture. Còn cảnh báo chunk Lake lớn hơn 500 kB. Không tăng ngưỡng. Ảnh review, clip và PNG tham chiếu ở ngoài dist.
- Tĩnh gộp theo gỗ, vải, màu, phụ kiện và đèn. Thảm và chăn riêng. Không thêm pass, shadow map hay đèn điểm. Ẩn cụm chi tiết ở khoảng cách ngang từ tâm nhà ≥29 m và sau vách khi xa hơn 9 m, Z > 2.6. Ẩn bộ trà từ 16 m. Ở bến Z −17 vẫn giữ hình qua kính nên vẫn tăng tam giác. Culling giảm vẽ, dữ liệu đã tải còn trong bộ nhớ. Cần đo đổi preset, tháo scene, giật lần đầu/lặp lại và P2 trên GPU thật.

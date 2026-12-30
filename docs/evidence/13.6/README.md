# 13.6 · Gỗ mộc và biển hiệu

[Phạm vi](../../../phases/13.6-rustic-wood-signage.md) · [D171](../../DECISIONS.md#d171) · [So sánh tương tác](review.html) · [Dữ liệu và SHA-256 ảnh](cost.json)

Tải thư mục này rồi mở `review.html`. Chọn Desktop High hoặc Mobile Low và kéo vạch giữa. Bên trái là `3fb9e9a` sau PR #53. Bên phải là bản 13.6. Các góc cận bổ sung có ảnh mới riêng.

| Trước | Sau |
|---|---|
| ![Biển cũ](before/desktop-day-garden.webp) | ![Vườn rau](after/desktop-day-garden.webp) |
| ![Bến cũ](before/desktop-day-dock.webp) | ![Đai và dây](after/desktop-day-dock.webp) |

## Môi trường và cách đọc

Hai bản Vite production trong thư mục QA tách biệt, cùng bộ quan sát tạm thời để đặt góc máy và lấy WebP trực tiếp từ canvas sau lượt vẽ màn hình. Không có HUD HTML trong ảnh. Vòng ngắm và dấu góc tương tác của cảnh 3D vẫn có thể hiện. Dùng trang trại mới, môi trường V2 (10h) và V6 (21h), seed 808, seed sự kiện tự nhiên 53, bước thời gian 1/30 giây sau thức dậy. Các cặp dùng camera kiểm vật liệu ở Y thế giới 1,65 m (1,17 m trên sàn, thấp hơn mắt đứng mặc định 0,48 m), FOV 70°. Đọc ở khung thứ năm của từng góc sau khi font sẵn sàng. Đối chiếu ma trận, thời gian môi trường, góc nhìn, preset và renderer của từng cặp. Hoạt ảnh, động vật và khung bắt đầu có thể khác nhau.

Chromium 156.0.8078.79 headless trên Linux, ANGLE SwiftShader, DPR 1. Desktop High 1366 × 768. Mobile Low 844 × 390 mô phỏng cảm ứng ngang. Bộ đếm `renderer.info` phản ánh cảnh ở lượt vẽ màn hình, gồm hình học và texture đang có trên renderer. Không cộng pass bóng và phản chiếu vào số lệnh vẽ. Các bộ đếm tài nguyên phụ thuộc góc đã xem trước đó. Đây là mẫu QA, không dự báo tốc độ GPU.

## Kiểm tra có lọc

Mã renderer và test tại `d1445c4`. Áp dụng chỉ đạo T1/P0 targeted cho cả C và D. Runner gắn nhãn C cho mọi lệnh ở mode targeted. Dưới đây là kết quả cục bộ, 15 ca riêng biệt, 1 worker. Không chạy full suite, changed, delta, benchmark, typecheck hay lint riêng. Vite cảnh báo chunk lớn hơn 500 kB ở cả hai bản QA. Chunk Lake của hai bản có bộ quan sát tăng từ 314,16 lên 318,69 kB gzip.

Dùng `export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers` và tiền tố `npm run test:targeted -- --session wood136 --workers 1` cho từng hàng.

| Tham số | Lượt | Kết quả |
|---|---|---|
| `--suite tests/unit/graphics.test.ts --name "13.6 "` | run-RyaBuM · 6,05 s | FAIL khi kiểm đầu vào cuối lượt dù 5 ca unit đạt. Mốc thay đổi node_modules trùng lúc tạo .vite lần đầu, 16:38:51 UTC. |
| Cùng bộ lọc trên, thêm `--reason "Vitest created node_modules/.vite at 16:38:51 during run-RyaBuM. Recheck these five with a stable cache."` | run-Jsby7i · 6,79 s | 5 PASS. Kiểm nhóm biển, UV hai mặt, mặt ngoài và sàn trong phòng, độ cao bến và dây ở hai mức chi tiết. |
| `--suite tests/unit/graphics.test.ts --name "PF-02 retains all four rope spans"` | run-UMUWEh · 6,66 s | 1 PASS |
| `--suite tests/unit/graphics.test.ts --name "VA-08 weather batches"` | run-Lycj8H · 6,40 s | 2 PASS |
| `--suite tests/unit/graphics.test.ts --name "PF-03 ignores a late timber"` | run-UX6Rz2 · 6,81 s | 1 PASS |
| `--suite tests/unit/hands.test.ts --name "on its moving 3D frame before releasing"` | run-55EXaW · 6,67 s | 4 PASS, cửa cabin, hai cánh kho và cửa sổ |
| `--suite tests/unit/target.test.ts --name "P11 reads each sign"` | run-oiPDae · 5,60 s | 2 PASS, chuột và cảm ứng |

## Chi phí theo thiết kế

- **Biển** dùng chung một atlas 1024² cho 18 mặt chữ. Ước tính RGBA8 gồm mipmap từ 6 xuống 5,33 MiB nếu nạp hết, chưa tính canvas CPU. Một lưới cố định và năm lưới theo trạng thái cửa kính và chuồng. Từ 316 lên 1.200 tam giác nếu hiện toàn bộ. Gộp biển cố định giúp giảm lệnh vẽ ở khu nhà nhưng có thể tốn thêm một lệnh khi chỉ phần biên của nhóm nằm trong góc nhìn ra hồ. Mặt biển nhận bóng. Không đưa lưới biển mới vào lượt đổ bóng riêng, nên mất bóng của một số tấm lót cũ. Đinh tán, nét khắc được vẽ sẵn trên atlas.
- **Cầu** dùng một lưới dây gồm bốn nhịp, các vòng và sáu nút. Tam giác phần dây mới là 2.384 ở Low và 4.544 ở Medium/High. Dây cũ là 1.232 tam giác, chưa tính những vòng trụ rời. Tile vân xoắn 64² thêm khoảng 21,3 KiB gồm mipmap. Giảm chi phí đinh bằng đầu vuông trong nhóm hộp hiện có.
- **Gỗ và rào** dùng lại shader và ảnh thông, ba byte bổ sung cho mỗi ván trong nhóm có nhiều kiểu bề mặt. Không lấy thêm mẫu texture gỗ trong shader. Màu cạnh ở cửa động tính một lần. Đai, chốt, mũ cột và tay vịn làm tăng số tam giác kể cả khi các instance ở xa. Chi tiết xa dùng mipmap. Không thêm vòng cập nhật hoặc cấp phát theo khung hình trong mã game.

## Tự rà soát

- **WOOD-01** · Đọc được Vườn rau từ cả hai phía. Chữ Bến câu tối đi khi ở ngoài vùng đèn, dấu tiếng Việt và biểu tượng cá vẫn phân biệt được trên nền gỗ. Góc Nhà kính hơi sát mép trên, cùng khung với biển khóa. Dấu góc màu kem của tương tác giữ nguyên. Dùng `choose()` của game trên canvas atlas tách riêng trong Chromium, chờ font và kiểm khung mực của 15 nhãn ở cả 11 ngôn ngữ. Không thấy chữ vượt biên. [Tiếng Việt](atlas-vi.webp) và [tiếng Đức](atlas-de.webp) minh họa dòng đơn và dòng đôi. Cảnh 3D dùng tiếng Việt. Không kiểm cả 11 ngôn ngữ trong game.
- **WOOD-02** · Vân xoắn, ba vòng và nút buộc phân biệt được trên Low. Dây xỉn hơn dưới đèn để không lóa. Giữ một cột tại chân đèn, giảm số mặt dây và đầu đinh. Phần chân sẫm màu chia theo cao độ nước, góc đứng trên cầu che khuất phần lớn đoạn này. Ở [góc kỹ thuật bên ngoài cầu](after/mobile-day-waterline.webp), camera Y = 0,22 m, thấy dải gỗ sẫm rộng khoảng 13 cm phía trên mực nước trung bình. Mép chuyển màu thẳng, chưa mô phỏng thấm loang.
- **WOOD-03** · Loại cột chồng tại góc, giữ chuỗi lấy số ngẫu nhiên cho cảnh. Đầu đinh đồng nhìn thấy ở trụ giữa hiên. Phay thanh ngang rộng nhất vào 6 mm mỗi mặt để đặt đai và chốt trong bề rộng bao cũ 20 cm. Đầu cột cổng vát trong chiều cao cũ. Không sửa proxy va chạm hay điểm tay chạm.
- **WOOD-04** · Mặt tiền cabin giữ màu mật ong, kho đỏ nâu, nhà kính xanh, nhà gà vàng. Nhận thấy vân ở xà hiên, bề mặt cửa và cột. Chỉ chọn hướng ra ngoài cho tường dùng chung, giữ sàn và đồ trong phòng. Bảo toàn dữ liệu bố trí, cửa, tương tác, đồng hồ và save. Không chạy hồi quy nội thất hoặc lưu/tải.
- **Giới hạn** · Không có ảnh prototype 13.6 trong phiên. Đã đối chiếu mô tả, ảnh [cabin có sẵn](../../art-references/lakeside-cozy-cabin/exterior.png) và đèn 13.4. Tra cứu Astra `wood texture` cho Three.js không có kết quả phù hợp. Chưa kiểm độ khớp với ảnh đính kèm, cảnh mưa trong game, mọi chuồng đã mở, độ mượt khi di chuyển hoặc GPU thật. Development Acceptance PARTIAL chờ duyệt hình. Release Acceptance PARTIAL chờ QA phần cứng. Dừng ở PR, chưa merge hay triển khai lên máy chủ.

## Đối chiếu ở các góc chụp

Mỗi hàng có ảnh trước và sau. [Cận nút dây](after/mobile-day-knot.webp), [mặt sau biển](after/mobile-day-back.webp) và [cửa cabin](after/mobile-day-entry.webp) bổ sung ba góc Mobile Low để xem chi tiết.

| Góc | Lệnh vẽ | Tam giác | Hình học | Texture | Chương trình GPU |
|---|---:|---:|---:|---:|---:|
| High · 10h · Biển vườn [trước](before/desktop-day-garden.webp) / [sau](after/desktop-day-garden.webp) | 73 → 67 | 731 523 → 735 043 | 111 → 105 | 35 → 25 | 82 → 83 |
| High · 10h · Ván và dây [trước](before/desktop-day-dock.webp) / [sau](after/desktop-day-dock.webp) | 27 → 28 | 533 163 → 539 845 | 114 → 106 | 37 → 25 | 82 → 83 |
| High · 10h · Lan can [trước](before/desktop-day-rail.webp) / [sau](after/desktop-day-rail.webp) | 60 → 57 | 790 199 → 793 373 | 114 → 106 | 37 → 25 | 82 → 83 |
| High · 10h · Cabin [trước](before/desktop-day-cabin.webp) / [sau](after/desktop-day-cabin.webp) | 94 → 90 | 828 857 → 832 383 | 111 → 105 | 35 → 25 | 82 → 83 |
| High · 10h · Nhà kho [trước](before/desktop-day-store.webp) / [sau](after/desktop-day-store.webp) | 34 → 32 | 559 977 → 563 335 | 114 → 106 | 37 → 25 | 82 → 83 |
| High · 21h · Biển bến [trước](before/desktop-night-lake.webp) / [sau](after/desktop-night-lake.webp) | 31 → 30 | 603 883 → 610 559 | 95 → 90 | 23 → 19 | 78 → 77 |
| High · 21h · Đèn bến [trước](before/desktop-night-lamp.webp) / [sau](after/desktop-night-lamp.webp) | 22 → 23 | 511 767 → 518 447 | 95 → 90 | 23 → 19 | 78 → 77 |
| Low · 10h · Cầu câu [trước](before/mobile-day-pier.webp) / [sau](after/mobile-day-pier.webp) | 25 → 26 | 512 541 → 517 057 | 89 → 88 | 22 → 19 | 57 → 58 |
| Low · 10h · Sân gà [trước](before/mobile-day-coop.webp) / [sau](after/mobile-day-coop.webp) | 40 → 37 | 543 563 → 547 017 | 104 → 98 | 34 → 24 | 60 → 61 |
| Low · 10h · Chuồng vịt [trước](before/mobile-day-duck.webp) / [sau](after/mobile-day-duck.webp) | 26 → 27 | 429 627 → 433 039 | 109 → 103 | 34 → 24 | 62 → 63 |
| Low · 10h · Nhà kính [trước](before/mobile-day-glass.webp) / [sau](after/mobile-day-glass.webp) | 33 → 32 | 519 801 → 523 191 | 93 → 90 | 25 → 19 | 57 → 58 |
| Low · 21h · Biển vườn [trước](before/mobile-night-garden.webp) / [sau](after/mobile-night-garden.webp) | 71 → 65 | 690 657 → 694 183 | 113 → 103 | 35 → 24 | 58 → 57 |
| Low · 21h · Hiên [trước](before/mobile-night-porch.webp) / [sau](after/mobile-night-porch.webp) | 80 → 74 | 778 277 → 781 803 | 114 → 104 | 35 → 24 | 59 → 58 |
| Low · 21h · Quầy [trước](before/mobile-night-market.webp) / [sau](after/mobile-night-market.webp) | 81 → 76 | 653 061 → 656 467 | 116 → 104 | 37 → 24 | 59 → 58 |

Trên cả hai mức, 5/7 góc giảm 1–6 lệnh vẽ, 2/7 tăng 1. Low tăng 3.390–4.516 tam giác (dưới 0,9% ở các góc này), giảm 3–13 texture trên renderer. High tăng 3.174–6.682 tam giác, giảm 4–12 texture. Số chương trình GPU chênh từ −1 đến +1. Chưa đo thời gian GPU, bộ nhớ thực hay tốc độ khung hình.

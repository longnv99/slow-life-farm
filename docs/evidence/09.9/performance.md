# Chi phí bản tích hợp · số đo và giới hạn

[Ngân sách](../../PERFORMANCE_BUDGET.md) · [Theo từng khung](measurements.json) · [Kích thước và SHA-256](builds.json) · [Thử nghiệm D126](../09.8C/refinement/performance.md)

**Kết luận.** C không tăng draw, shadow, mirror hoặc chương trình so với B ở 30 cặp Low. Bớt 376 B buffer tại mỗi khung, bớt 4 tam giác ở V3 và V6. Còn ít dư địa ở Low khi mở thêm đối tượng, đặc biệt trước khi trình shader đã ấm. Đỉnh của sáu góc không phải đỉnh toàn game. Máy Cloud dùng CPU dựng WebGL, không kết luận đạt FPS máy thật.

## Toàn gói

Ba bản production cùng Node và khóa dependency hiện có. Byte thô là tất cả tệp dist. Cột JS dùng Node gzipSync mặc định từng chunk. Cột cuối ước lượng tổng khi nén riêng text và truyền nguyên WebP, chưa có header, cache hay độ trễ. Không đưa bất kỳ tài liệu, ảnh, clip, reference hoặc harness nào của review vào dist.

| Mốc | Chunk cảnh | Tổng B | JS gzip B | Ước tính truyền B |
|---|---|---:|---:|---:|
| A · aca5bf1 | Lake-Dx7u5AwA | 1.505.063 | 438.219 | 445.150 |
| B · b9a6e01 | Lake-BMUlOYlo | 2.078.232 | 501.745 | 921.691 |
| C · 7436568 | Lake-DXW5zdix | 2.078.540 | 501.913 | 921.857 |
| C trừ A | Thay đổi tích lũy | +573.477 | +63.694 | +476.707 |
| C trừ B | Riêng 09.9 | +308 | +168 | +166 |

Hai WebP 412.898 B là phần lớn mức tăng truyền tích lũy. Gói nằm trong mốc 20 MB ban đầu và 100 MB tổng asset về dung lượng tĩnh. Vite vẫn cảnh báo chunk lớn. Kích thước không xác nhận chi phí biên dịch hoặc thời gian vào game.

## Dữ liệu đồ họa

| Bản · số khung | Draw | Tam giác | Draw bóng | Geometry | Buffer MiB | Texture | MiB ước tính | Program | Heap MiB | Đoạn mưa |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A native · 6 | 81–175 | 975956–1760254 | 27–30 | 59–109 | 3.69–7.48 | 24 | 48.19 | 55 | 27.2–43.4 | 0 |
| B low · 30 | 62–106 | 1110278–1604533 | 29–33 | 79–101 | 7.58–10.32 | 29–33 | 18.29–23.65 | 67–70 | 43.3–73.0 | 0–94 |
| C low · 30 | 62–106 | 1110274–1604533 | 29–33 | 79–101 | 7.58–10.32 | 29–33 | 18.29–23.65 | 67–70 | 42.2–70.8 | 0–94 |
| C medium · 30 | 63–106 | 1155828–1637665 | 30–33 | 79–101 | 7.69–10.63 | 29–33 | 21.29–26.65 | 69–72 | 46.8–75.3 | 0–213 |
| C high · 30 | 62–109 | 1155828–1718545 | 30–33 | 81–102 | 7.84–10.63 | 29–33 | 49.29–54.65 | 77–80 | 47.5–88.4 | 0–213 |
| C touch · 6 | 64–113 | 1129366–1709891 | 29–33 | 81–103 | 7.88–10.67 | 29–32 | 18.29–23.65 | 67–70 | 62.0–80.0 | 0–68 |

- Chrome engine Linux, ANGLE llvmpipe, context mới cho mỗi góc × mức, DPR 1. Dùng một cảnh từ D91 qua bốn lần chuyển trời ở B và C desktop. Đếm draw, tam giác gửi cho Three renderer trong đúng khung chụp sau khi yêu cầu refresh bóng. Không phải tốc độ duy trì hay lượng pixel hiển thị sau culling. Mỗi ảnh có một lượt chính. Dựng lại phản chiếu khi cần, trước main. Shadow là số lệnh vào shadow map **đã nằm trong tổng**, không cộng lần nữa. Không có chuỗi hậu kỳ mới.
- C có một đèn mặt trời đổ bóng, cạnh bản đồ 512 / 1024 / 2048. Phản chiếu khi thấy hồ ở V1 và V4 desktop, đích 384 × 256 / 768 × 512 / 960 × 640. Mỗi lần chụp đều ghi kích thước đích nếu có. Trần draw 120 / 220 / 350. Đỉnh desktop 106 / 106 / 109 tương ứng 88,3% / 48,2% / 31,1% của trần tại mẫu. Ở V6 chạm 844 × 390, frustum rộng hơn. 65 lệnh ngoài màn hình gồm bóng và 48 lệnh main, tổng 113, chỉ còn 7 lệnh trước trần Low. Ưu tiên kiểm gương có thực sự đóng góp pixel trong cabin ở Phase 11, chưa cắt pass vì chưa đo độ che khuất qua kính.
- Buffer là tổng dung lượng cấp bằng bufferData còn sống đã quan sát trong WebGL2, gồm index, vertex, instance và dữ liệu động. Geometries/textures/programs là bộ đếm của renderer, không phải số vật thể độc nhất. Texture ước tính từ texStorage2D với mức mip thực, R8 1 B, RGBA32F 16 B, RG16F, RGBA8, sRGB8-alpha và depth24 quy ước 4 B/texel. Gồm texture gắn với target. Không tính bản sao driver, alignment, renderbuffer, ảnh giải mã CPU hoặc toàn VRAM. Heap là usedJSHeapSize lấy mẫu, có thể bị làm tròn hoặc GC.
- Hạt mưa là số đoạn trong drawRange, không suy số giọt lọt mái từ tổng toàn cảnh. Steady đặt lá và côn trùng về 0. Mức cấp phát tối đa 20 / 36 / 52. Trong [J01–J07](visual-matrix.md), đỉnh theo trace Low là 14 lá hoặc côn trùng ở J02, 96 đoạn mưa tại J04. J07 steady có 0 lá và tối đa 90 đoạn mưa. Không tăng pool để làm đẹp ảnh.

## Sáu mốc D91

| D91 · draw / tam giác | A gốc | B Low | C Low | C Medium | C High |
|---|---:|---:|---:|---:|---:|
| V1 | 114 / 975.956 | 105 / 1.604.533 | 105 / 1.604.533 | 105 / 1.637.665 | 108 / 1.718.545 |
| V2 | 174 / 1.760.254 | 95 / 1.511.772 | 95 / 1.511.772 | 96 / 1.568.432 | 96 / 1.568.432 |
| V3 | 175 / 1.344.346 | 85 / 1.127.166 | 85 / 1.127.162 | 89 / 1.271.178 | 88 / 1.389.890 |
| V4 | 110 / 983.372 | 82 / 1.328.605 | 82 / 1.328.605 | 84 / 1.359.133 | 84 / 1.359.133 |
| V5 | 81 / 1.333.856 | 64 / 1.273.916 | 64 / 1.273.916 | 65 / 1.322.222 | 64 / 1.386.214 |
| V6 | 89 / 985.360 | 77 / 1.110.278 | 77 / 1.110.274 | 77 / 1.155.828 | 77 / 1.155.828 |

A có cấu hình gốc riêng. Chỉ xem các cột A như mốc quy mô. Ở B/C cùng Low, 25/30 PNG sạch trùng byte. Năm khung khác là V6 có khay hoa. Giữ cùng lệnh vẽ dù thay hình khay, C08 đồng bộ âm nên không phát sinh pass. Không dùng chênh thời gian một khung để suy lợi ích của 376 B.

## Khởi tạo và vòng đời

| Bản · số khung | Scene ms | Main ms | HUD ms | Khoảng HUD s |
|---|---:|---:|---:|---:|
| A native · 6 | 3316.8 | 11470.3 | 11649.9 | 9.88–29.50 |
| B low · 30 | 3714.6 | 20230.2 | 20419.7 | 18.33–46.71 |
| C low · 30 | 3472.5 | 17914.6 | 18107.0 | 16.07–48.25 |
| C medium · 30 | 3294.7 | 19223.0 | 19440.7 | 17.57–28.59 |
| C high · 30 | 3622.5 | 21366.1 | 21751.8 | 20.36–28.98 |
| C touch · 6 | 3330.0 | 15668.2 | 15967.4 | 14.51–42.46 |

Thời gian tính từ navigation bằng đồng hồ thật lưu trước khi ghim tick. Created là lúc Three báo Scene, first là callback sau khi gửi main frame đầu, ready là lúc observer thấy footer với Animation OFF. Không đồng nhất với hiển thị pixel hoặc nhận input. Trung vị lấy mỗi góc D91 một lần trong context mới, không cân thứ tự cache, download, CPU và chụp log. Không dùng làm benchmark cold/warm. So sánh tối ưu khởi động trước đây theo [D126](../09.8C/refinement/performance.md) có định nghĩa A/B/C riêng.

Qua 108 giây mô phỏng sau D91 tại mỗi góc, số chương trình không tăng ở cả 18 context C desktop. Từ đầu đến cuối chuỗi, số geometry tăng 0–2, texture tăng 0–1. Mức tăng buffer lớn nhất ở V3. Low từ 9.940.039 B lên 10.301.695 B ở đêm rồi 10.305.279 B khi mưa và giữ nguyên tới đêm mưa. Medium và High tăng tối đa 370.104 B. Mẫu tăng ở lần dùng đầu không đủ kết luận rò bộ nhớ. Heap cuối so với đầu trong từng context dao động −34,86 tới +24,01 MiB. Chưa đo sau dispose bằng profiler hoặc chạy soak. Không coi 108 giây mô phỏng là 108 giây chạy benchmark.

### Một lần mở phiên theo thời gian thực

[Video không cắt](clips/live.mp4) · [Dấu thời gian của trang](clips/live.json) · [Cách đo](live.mjs). Chromium Low, 768 × 432, V2, context mới, quay bằng Playwright, đồng hồ trình duyệt tự chạy. Không tua tick, ghim trời hoặc bơm thao tác H17. Phần lớn clip là màn chờ tối. Video và performance.now() có gốc và phạm vi ghi khác nhau. Không lấy số giây trên thanh phát làm thời điểm navigation.

- Theo đồng hồ trang, farm:loaded 10,011 s, H17:start 51,440 s, H17:complete 64,681 s, observer thấy HUD 64,917 s. Có 11/21 khoảng giữa callback rAF trên 100 ms trong cửa sổ lấy mẫu quanh HUD. Dài nhất 40.431,7 ms trước H17. Hai khoảng 5.916,4 và 7.283,1 ms khi thức dậy che mất phần lớn chuyển động. Đây là rủi ro nghiêm trọng trong môi trường phần mềm.
- Trang nhận W ở 65,273 s, nhả ở 72,533 s. Hai mẫu trước và sau ghi tick 0 → 5, X/Z (1,35 / 8,51) → (1,33544 / 8,45675), có nền. Chưa đo thời gian từ ngón tay tới pixel.
- Lượt này có overhead quay, CPU chia sẻ với nén ảnh một luồng ưu tiên thấp ở đầu lượt trong khoảng 18 s. Không quy nguyên nhân cho riêng H17 hoặc sửa 09.9. Không coi là phép thử startup chuẩn hay bằng chứng FPS. Ở Phase 11 cần đối chiếu trên GPU thật, có và không có quay, ghi thời điểm compile, upload, khung đầu và chuyển quyền.

## Đường dẫn chi phí theo bước

| Bước | Bằng chứng riêng và lý do không cộng thẳng |
|---|---|
| 00 / 00A | [A](../09.0/PERF.md) · [Nền](../09.0A/README.md) · [Ổn định](../09.0A-stabilization/README.md) · Mốc GPU cũ khác máy và tải |
| 01–02 | [Mẫu](../09.1A/cost.json) · [Vòng hồ](../09.1B/cost.json) · [Thông](../09.2A/cost.json) · [Cỏ](../09.2B/cost.json) · [Hoa](../09.2C/cost.json) · [Gió và LOD](../09.2D/README.md) · [PA-01](../09.2D-PA01/cost.json) · LOD và instance thay cùng góc |
| 03–04 | [Kho](../09.3-store/README.md) · [Cabin](../09.3/cost.json) · [Rig](../09.3A/README.md) · [Hồ](../09.4/README.md) · Chia sẻ gỗ, tay và gương |
| 05–06 | [Luống](../09.5/README.md) · [Giỏ](../09.5A/README.md) · [Đàn](../09.6/README.md) · [Tiếp xúc](../09.6A/cost.json) · Tải thay theo lứa và số con |
| 07–08 | [Đèn](../09.7/README.md) · [Khí quyển](../09.7A/README.md) · [Mưa](../09.8/README.md) · Trạng thái sáng và pool khác nhau |
| 08A/B/C | [Phòng](../09.8A/refinement/README.md) · [Vỏ](../09.8B/refinement/README.md) · [Mở phiên](../09.8C/refinement/performance.md) · Các lượt chuẩn bị chịu ảnh hưởng cache |

**Chuyển kiểm tra ở 11.** Ưu tiên Low thật ở lúc dựng cảnh, mở HUD và khung H17 đầu, sau đó đi từ giường đến bến khi đổi mưa. Ghi main, shadow, target, upload, compile, heap đầu/cuối, p95/p99, mọi khung trên 100 ms và input sau Skip. Tách cold với reload, chạm với chuột và thiết bị yếu với Iris Xe. Kiểm lại khi đầy 60 ô và 16 con, stress, soak và dispose sau rời cảnh. Không ngoại suy kết quả WebGL phần mềm sang GPU hoặc tự thay đổi ngân sách.

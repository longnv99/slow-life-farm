# Kiểm kê và đề nghị duyệt · 09.0

[Ảnh chơi](review.html) · [Chi phí đo](PERF.md) · [Manifest nguồn](../../ASSET_MANIFEST.md) · [Hướng mỹ thuật](../../ART_DIRECTION.md)

## So với ảnh Đà Lạt do chủ dự án gửi ngày 17/12

Ảnh tham chiếu dùng cột gỗ và đèn bên trái đóng khung, bình và cẩm tú cầu làm tiền cảnh, đường đá dẫn tới bến giữa, luống và kính lệch phải, ba dải thông chuyển từ xanh đậm sang xanh lam. Bóng xiên nối chân vật với đất. Dễ nhận hồ vì có khoảng trời sáng, mép sậy và ảnh rừng phản chiếu liền bờ. Màu ấm tập trung ở gỗ và mặt hứng sáng.

Trong game, V1 giữ được trục đường đến bến, hoa hai bên và đèn. Khoảng cách lớn nhất nằm ở **cách chia lớp cảnh, tỷ lệ chi tiết và phản ứng vật liệu với ánh sáng**. V1 là sương sớm, dùng thêm [hiên quang 10 giờ](V1-day-clean-before.png) để tránh quy lỗi ánh sáng khác giờ. Vườn và kính thực nằm ở X≈14–17 m, ngoài khung V1. Không dời đích, thêm đạo cụ giả hay đổi FOV để khớp ảnh. Lấy nhịp bất đối xứng bằng cụm hoa, mép cỏ, mảng đất và bóng, giữ hành lang đi và hành lang nhìn. Bố cục công trình khác ảnh cần quyết định thiết kế riêng nếu muốn đổi.

**Tỷ lệ dùng chung** · mắt 1,65 m, cửa chuẩn 2 m, tầm với 2,5 m. Màu đối chiếu sRGB kem `#F5F1E8`, xô thơm `#A3B18A`, xanh rừng `#344E41`, gỗ `#BC9B78`, nắng `#DDAE72`. Dùng màu vật liệu gốc, so râm và nắng dưới cùng phơi sáng. Thử roughness theo thứ tự kính < men bình < gỗ < đất khô. Đất ẩm tối, bớt ráp nhưng không phản chiếu như hồ. Thử lại dưới trời quang, mưa và đèn, giữ nhận diện khi giảm hiệu ứng.

## Nguồn, quyền và chi phí

Đối chiếu [build](build.json) với public và [src/render](../../../src/render). Mã nguồn dưới đây tương đối với thư mục ấy, cùng phiên bản `aca5bf1`. **Nội bộ** áp dụng cho tất cả hàng hình, âm và SVG do Slow Life tạo, cho phép chỉnh trong dự án, không có ghi công bên thứ ba mới, chưa xác nhận quyền phân phối riêng hoặc duyệt art cuối. Chữ hệ thống không kèm tệp font. Tệp duy nhất trong public là [lake.svg](../../../public/lake.svg). Không có GLB, texture, audio rời hoặc decoder trong dist. Ảnh tham chiếu chỉ để định hướng, không lấy pixel, không coi là giấy phép. Chưa chọn nguồn ngoài. Mọi GLB/PBR đề xuất phải qua kiểm quyền sửa, phân phối, ghi công, hash, UV, trục và kích thước trước tích hợp. Giữ notice thư viện và điều kiện dữ liệu ở manifest.

Ưu tiên 1 là mẫu hoặc rủi ro đọc thao tác, 2 là độ sâu và đồng bộ, 3 là bảo toàn. Mức ưu tiên không đổi thứ tự roadmap. Chi phí là quy mô hiện tại hoặc ước tính dung lượng thô RGBA8 không mip, không cộng lặp tài nguyên dùng chung. Một mip chain đầy đủ khoảng ×4/3. Đỉnh draw ở [PERF](PERF.md) là **toàn khung**. Chi phí tăng thêm từng mẫu chưa đo.

| Nhóm và nguồn | Quyết định, ưu tiên | Lý do, giải pháp thử và nơi nhận | Chi phí hoặc giới hạn cần kiểm |
|---|---|---|---|
| P01-02 terrain.ts, traces.ts | Sửa 1 | V1 đất nhòe, lối như một mảng rộng. 09.1 giữ đường, thêm đá chìm, rìa cỏ và biến thiên hạt theo tỉ lệ mét | 2048² + 512² ≈17 MiB. Thử bản đồ xa nhỏ và chi tiết lặp gần trên Low |
| P00-02, P01-02 shore.ts, nature.ts, breeze.ts | Thay mẫu gần 1 | V1/V4 tán thông nhọn đều, hoa thành khối. 09.2 thử cành thông phân tầng, cẩm tú cầu có cụm nhỏ và lá mép cong. Giữ seed phân bố và dải núi, đổi nhịp chiều cao | Tán 256×640 ≈0,625 MiB. Instance, alpha test, kiểm overdraw hai chiều LOD |
| P00-01, P01-01 batch.ts, Deck.tsx, structures.ts | Sửa 1 | 09.3 thớ theo chiều ván, đầu cắt, vát cạnh và điểm nối tại hiên, mép bến. Giữ khung, kích thước, bảng | Gỗ 1024×512 ≈2 MiB, bảng 512×128 ≈0,25 MiB mỗi tấm. Gom vật liệu |
| P06-02, PB-03/04 structures.ts, garden.ts | Sửa 1 | 09.3/09.5 giữ pivot van, làm rõ giọt ngoài, mép kính và khô dưới mái. Đồng bộ van, tia và tay | 12 ô, tối đa 288 giọt tưới. Dùng lại pass kính, tránh chồng lớp trong suốt |
| 07A/C/D fixtures.ts, tea.ts, hearth.ts, kitchen.ts, decor.ts | Sửa 1 | V6 bếp chìm so với chén. 09.3/09.7 tạo viền sáng trên mặt làm việc và AO chân bàn, giữ nội thất, slot và bếp | Kiểm V6 và phòng đầy đồ riêng. Ưu tiên ánh sáng bake, tránh thêm đèn đổ bóng mỗi đồ |
| P00-03, P01-03, P04-02 sky.ts, Lake.tsx | Sửa 1 | V4 bảo toàn đường dây và màu phao, giảm đứt phản chiếu xa, tăng chuyển màu sát bờ. 09.0A xem gương khuất trước 09.4 | Gương RGBA8 ≈1,5 / 0,375 MiB chưa tính depth. Tách chi phí lệnh và pixel |
| P04-01, PB-05B tackle.ts, fishingRig.ts, landingRig.ts | Sửa 1 | 09.4 giữ phao, dây, guồng và socket. Tách độ bóng gỗ, kim loại, cải thiện thân cá cận cảnh khi kiểm bắt/thả | Kiểm C01–14, hai tay, gợn và cá. V4 chờ chưa bao phủ kéo cá |
| P02-01/02, P06-01 plants.ts, garden.ts | Sửa 1 | V2 hàng lá và quả chín lặp, rìa luống mảnh. 09.5 thêm góc lá, biến thiên tuổi, gân và độ nghiêng quả từ seed, giữ ẩm và stage | Đất 512² ≈1 MiB. 8 giống × 4 stage, 2 LOD, 60 ô tối đa, instance theo nhóm |
| PA-04, PB-01–06 handModel.ts, loft.ts, hands.ts, handMotion.ts | Thay thử mesh chung 1 | Đốt ngón và gốc ngón cái gãy cạnh trên nhiều cán. Xem đánh giá 09.3A bên dưới. Giữ hợp đồng socket, IK và nhịp | Hai tay động, kiểm byte buffer, CPU cập nhật và đỉnh upload. Không mặc định cần skeleton mới |
| P02-02 implements.ts, hoeRig.ts, wateringRig.ts, harvestBasket.ts, gardenRig.ts | Sửa 1 | 09.5 giữ outlet, trục cầm và mép cuốc. Thử men mờ, thớ quai, mối ghép và giỏ đan bake | Dùng chung atlas 512² thử ≈1 MiB mỗi bản đồ. Không đan từng sợi bằng mesh |
| P03-01/02 chickens.ts, structures.ts, careRig.ts | Thay mẫu gà gần 1 | V3 làm rõ mỏ, chân, cánh và tì đất. 09.6 giữ AI, slot, khớp, lượng thóc và thời điểm ăn | Bóng chân 64² ≈16 KiB dùng chung. So 3 gà và đàn đầy tải riêng |
| P06-02/03 parts.ts, livestock.ts, response.ts | Giữ 2 | Giữ logic và biến thể vịt, dê, cừu, bò, ao và đồ chăm. Chưa duyệt hình 4 loài còn lại. Đối chiếu mẫu gà trước khi áp dụng 09.6 | Culling 39 m, kiểm bước chân và 16 con. Không giảm đàn trên Low |
| PB-06, 08C lighting.ts, sky.ts, breeze.ts, traces.ts | Sửa 2 | 09.7/09.8 giữ đồng hồ, mưa và gió, phân lớp sương bằng tương phản xa, cân nắng và ánh đèn cục bộ | Bóng 2048 hoặc 512 hiện tại. Tránh DOF, bloom và volumetric toàn màn hình |
| P00-04, P01-04, P02-04, P03-04, P04-03, P05-01/02, P06-05, 07–08 src/ui | Giữ 3 | SVG, HUD, chữ hệ thống. 10 kiểm phím mắt còn lại và vùng chạm che dụng cụ, giữ tương phản phao | Favicon 318 B, icon inline, không tải font |
| P02-03, P03-03, P04-04, P06-04, P08D-01 src/audio | Giữ 3 | Web Audio nội bộ, giữ cue thao tác. Nghe thật và duyệt âm còn mở | Theo 08D khoảng 500 KiB PCM ở 48 kHz, chưa tính node |
| 08A/B src/core, src/ui/Weather.tsx | Giữ 3 | Dùng simulation trong audit. Dữ liệu Live Open-Meteo có điều kiện và ghi công riêng theo manifest, kiểm lại trước release | Không gọi mạng trong fixture. Không phát sinh chi phí dịch vụ |

## Ba mẫu chờ chủ dự án duyệt hướng

Các ảnh dưới đây là **hiện trạng**. Không có ảnh render giả định sau sửa. Mỗi cụm có đối chiếu quang 10 giờ, mưa đêm và mốc chính ở [bảng xem](review.html). Duyệt hướng thử trước khi đặt làm mẫu, chưa duyệt nhân rộng.

1. **A · Tay – bình – luống** · [Cầm](V2-a-carry.png) → [nghiêng](V2-a-tilt.png) → [tưới](V2-a-pour.png) → [thu](V2-a-return.png). Mốc ô 1,38 × 1,46 m. Giữ bình xanh, quai gỗ và hình dáng dâu đỏ, giảm độ bóng da, cho ngón cái tì tự nhiên và tay trái đỡ đáy có trọng lượng. Duyệt khi đọc ẩm 60/10, nhận ra dâu chín, thấy dòng chạm đúng vùng và không che ô khi thao tác.
2. **B · Cột – kính – van** · [Tiếp cận](V5-a-valve.png) → [xoay](V5-a-spray.png) → [nhả](V5-a-end.png). Cửa 2 m, pivot van cao 1,15 m. Giữ van cam tương phản, thử khung gỗ ấm và kính có cạnh bắt sáng mỏng. Đọc xuyên tới luống, nhận ra tay chạm và trạng thái tắt, phân biệt mưa ngoài với tưới trong.
3. **C · Máng – gà** · [Tới máng](V3-a-approach.png) → [mổ](V3-a-clean-before.png) → [ngẩng](V3-a-lift.png) → [kết thúc](V3-a-end.png). Máng 2,30 × 0,92 m cao 0,24 m. Thử một Bơ với mảng lông chuyển sắc, chân bám đất và mỏ tới thóc. Giữ nhịp mổ và phần ăn, kiểm thêm góc ngang trước kết luận xuyên hay hở.

## 09.3A · Nghiêng về phiên riêng, chốt sau 09.3

[Hạ bình](V2-a-lower.png), [nâng](V2-a-raise.png), [cuốc](V2-a-hoe.png), [giỏ](V2-a-basket.png), [lấy lực](V4-a-charge.png), [phao chạm](V4-a-splash.png) và [chờ](V4-a-clean-before.png). Lúc đổi, dụng cụ xuống dưới khung trước khi hiện cán mới. Giữ nhịp hạ 175 ms và nâng 235 ms. Ảnh rời chưa chứng minh toàn bộ chuyển động liên tục. Mẫu tưới cho thấy cả hai tay, ngón trái dưới đáy, phải trên quai. Mẫu chờ chỉ thấy tay phải. Tham chiếu [clip guồng PB-05B](../06B/PB-05B/after/cycle.webm) cho phối hợp, khác build.

Vùng gốc ngón cái có đường nối và khối nêm, đốt gập và đầu ngón gần giống nhau trên bình, cuốc và cần. Chỉnh offset từng cán không xử lý được hình khối lặp. Đề nghị thử một mesh bàn tay chung với nếp gập, mu bàn tay liền cổ tay và độ nhám da, giữ solver và các anchor. Kiểm nắm cán, tay trái đỡ bình và quay guồng ở cả hai viewport. Chỉ thay rig nếu thử mesh vẫn trượt hoặc xuyên. Chưa có bằng chứng lỗi logic hay đo độ xuyên 3D từ ảnh.

Nếu sau 09.3 chỉ cần chỉnh cục bộ, ghi quyết định phân bổ cho 09.3 cửa, lò và nắm, 09.4 cần/guồng, 09.5 tool và van, 09.6 chăm đàn. Nếu thay chung cần quyền riêng, dự toán roadmap thêm 2–4 phiên. Trước 09.4 phải chọn đường và người nhận. Cả hai đường giữ PA-04, PB-01–06, C01–14, F01–12, A01–14, H01–11 và kiểm đủ VA-03A ở 09.9.

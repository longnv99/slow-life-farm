# Ma trận và kết quả xem hình

[Phóng to và kéo so sánh](review.html) · [Nguồn camera](../../VISUAL_QUALITY.md) · [Số đo, hash và đường dẫn PNG](measurements.json) · [Build](builds.json)

## Phương pháp

- A `aca5bf1` là mốc trước overhaul. Dùng cấu hình gốc, không có bộ ba Low/Medium/High. Đối chiếu A → C chỉ mô tả kết quả tích hợp ở sáu bố cục D91. Không gán thay đổi hiệu năng cho một sửa đổi từ hai cấu hình đó. B `b9a6e01` là main sau PR #14. B → C `7436568` kiểm tác động 09.9 trên Low bằng 30 cặp. Không có bảng so B → C Medium hay High đầy đủ. Các lượt B thử rời không dùng làm baseline khác.
- Vite production, Chromium 156.0.8078.79 Linux, ANGLE OpenGL ES 3.2 Mesa llvmpipe LLVM 19.1.7. Cùng [save](../09.0/farm.json) kiểm validFarm, hash b57b95d0…fabb316, PRNG seed 900, môi trường mô phỏng 808, múi giờ Asia/Ho_Chi_Minh, ngày 15/06/2026. Bình minh 05:30, hoàng hôn 18:15, hướng 270° thổi +X. 1 m/s ngoại trừ V4 chuẩn 2, mưa 3. Không fetch thời tiết thật.
- Mắt trên nền 1,65 m, Y thế giới 2,13 m, roll 0, FOV dọc 70°, DPR 1. Desktop 1366 × 768. Bộ chạm 844 × 390 Low, giả lập Coarse, chỉ D91 của C. Bộ chạm dùng cùng tuyến input để căn máy. Đây không phải kết quả tương tác trên thiết bị thật.
- [Studio](studio.mjs) ghim mẫu trời ở đầu vào test, giữ đồng hồ mô phỏng trong trình duyệt và lấy mẫu bằng subscriber của View tối đa 5 tick/lần. [Ma trận](matrix.mjs) dùng hướng nhìn và phím di chuyển. P07 trước khi rời hiên ở B/C, H17 tắt animation, steady để giữ mắt. Cố định lò, đèn, cửa cho V6. V4 đặt đúng 20 m ở Charging chỉ cho D91 như VA-00. Không sửa solver hay trạng thái cá trong hành trình.
- Đích là **cùng tick**, không dùng ảnh cũ V5/V6 khác thời điểm. Mỗi ảnh kiểm tick, góc, FOV, tọa độ, trời và lỗi trang. Khóa frame khi chụp cả HUD và chế độ H. Nút điều khiển mà game giữ trong chế độ H còn trong ảnh. Ở các cặp B/C, view, projection, nông trại, đàn, đích, trạng thái cửa, lò, đèn, phase câu và clock đều khớp. Revision ghi nền bất đồng bộ có thể khác, không suy thời gian lưu từ ảnh.
- Sau D91, mỗi lượt đổi mẫu trời cách 1.620 tick, tức 27 s mô phỏng, dài hơn blend 14 s, wet 18 s và dry 26 s. Thứ tự 12:00 quang, 21:00 khô, 14:00 mưa, 21:00 mưa. V4 cất cần sau D91 để kiểm nước. Đàn vẫn tự ăn, trú, di chuyển hoặc ngủ. V5 mưa và V6 đêm có cả khung D91 và lần chuyển trời sau đó, không coi các ảnh khác tick như đối chứng.

| Góc và điểm nhìn (X,Z) → (X,Z,h) | Tick D91 | Khóa riêng | Điều cần xét |
|---|---:|---|---|
| V1 (0,0) → (0,−17,0) | 100 | 05:45 sương, đèn Auto | Bậc, lối đá, bờ và chiều sâu đồi |
| V2 (17,1 / −4,1) → (16,91 / −2 / 0,35) | 750 | 10:00, dâu chín, ẩm 60 và 10 | Vân đất, lá và tư thế nâng bình |
| V3 (23,8 / 5,3) → (22 / 7 / 0,25) | 1565 | 08:00, ba gà, Bơ ăn ở 1,067 s, độ cúi 0,998 | Mỏ, mép máng, bàn chân |
| V4 (0 / −18) → (0 / −38 / −0,4) | 653 | 18:05, Waiting ở 20 m, 0,533 s | Phao và dây trên nền phản chiếu sáng |
| V5 (14 / 10,8) → (14 / 15 / 1,1) | 900 | 14:00 mưa, 12 ô chưa mở van | Giọt trên kính và nền trong |
| V6 (0 / 4) → (−3,65 / 6 / 1) | 350 | 21:00 khô, đèn và lò bật | Giữ góc bếp cũ, thấy bếp, bàn, kệ và khay bên phải |

## Liên kết từng khung

Có 132 bản ghi cho A/B/C, 107 WebP riêng và 62 PNG gốc duy nhất cho 72 trạng thái HUD/ẩn HUD ở D91. Mỗi cột là một lượt riêng. Chữ V dẫn đến WebP đúng cấu hình. PNG D91 giữ ở `originals` với nhãn before/after. File trùng dùng chung đường dẫn, kể cả khi camera hoặc số đếm được ghi độc lập.

C desktop đủ 54/54 ô chính, 18 D91 và 18 đêm mưa. Sai số lớn nhất 0,02085 m và dưới 0,001°, không có lỗi trang.

| Góc | Cấu hình C | D91 | Ngày | Đêm | Mưa | Đêm mưa |
|---|---|---|---|---|---|---|
| V1 | Low | [V1 · 100](shots/C-V1-low-d91.webp) | [V1 · 1720](shots/C-V1-low-day.webp) | [V1 · 3340](shots/C-V1-low-night.webp) | [V1 · 4960](shots/C-V1-low-rain.webp) | [V1 · 6580](shots/C-V1-low-storm.webp) |
| V1 | Medium | [V1 · 100](shots/C-V1-medium-d91.webp) | [V1 · 1720](shots/C-V1-medium-day.webp) | [V1 · 3340](shots/C-V1-medium-night.webp) | [V1 · 4960](shots/C-V1-medium-rain.webp) | [V1 · 6580](shots/C-V1-medium-storm.webp) |
| V1 | High | [V1 · 100](shots/C-V1-high-d91.webp) | [V1 · 1720](shots/C-V1-high-day.webp) | [V1 · 3340](shots/C-V1-high-night.webp) | [V1 · 4960](shots/C-V1-high-rain.webp) | [V1 · 6580](shots/C-V1-high-storm.webp) |
| V1 | Low chạm | [V1 · 100](shots/C-V1-touch-d91.webp) | — | — | — | — |
| V2 | Low | [V2 · 750](shots/C-V2-low-d91.webp) | [V2 · 2370](shots/C-V2-low-day.webp) | [V2 · 3990](shots/C-V2-low-night.webp) | [V2 · 5610](shots/C-V2-low-rain.webp) | [V2 · 7230](shots/C-V2-low-storm.webp) |
| V2 | Medium | [V2 · 750](shots/C-V2-medium-d91.webp) | [V2 · 2370](shots/C-V2-medium-day.webp) | [V2 · 3990](shots/C-V2-medium-night.webp) | [V2 · 5610](shots/C-V2-medium-rain.webp) | [V2 · 7230](shots/C-V2-medium-storm.webp) |
| V2 | High | [V2 · 750](shots/C-V2-high-d91.webp) | [V2 · 2370](shots/C-V2-high-day.webp) | [V2 · 3990](shots/C-V2-high-night.webp) | [V2 · 5610](shots/C-V2-high-rain.webp) | [V2 · 7230](shots/C-V2-high-storm.webp) |
| V2 | Low chạm | [V2 · 750](shots/C-V2-touch-d91.webp) | — | — | — | — |
| V3 | Low | [V3 · 1565](shots/C-V3-low-d91.webp) | [V3 · 3185](shots/C-V3-low-day.webp) | [V3 · 4805](shots/C-V3-low-night.webp) | [V3 · 6425](shots/C-V3-low-rain.webp) | [V3 · 8045](shots/C-V3-low-storm.webp) |
| V3 | Medium | [V3 · 1565](shots/C-V3-medium-d91.webp) | [V3 · 3185](shots/C-V3-medium-day.webp) | [V3 · 4805](shots/C-V3-medium-night.webp) | [V3 · 6425](shots/C-V3-medium-rain.webp) | [V3 · 8045](shots/C-V3-medium-storm.webp) |
| V3 | High | [V3 · 1565](shots/C-V3-high-d91.webp) | [V3 · 3185](shots/C-V3-high-day.webp) | [V3 · 4805](shots/C-V3-high-night.webp) | [V3 · 6425](shots/C-V3-high-rain.webp) | [V3 · 8045](shots/C-V3-high-storm.webp) |
| V3 | Low chạm | [V3 · 1565](shots/C-V3-touch-d91.webp) | — | — | — | — |
| V4 | Low | [V4 · 653](shots/C-V4-low-d91.webp) | [V4 · 2273](shots/C-V4-low-day.webp) | [V4 · 3893](shots/C-V4-low-night.webp) | [V4 · 5513](shots/C-V4-low-rain.webp) | [V4 · 7133](shots/C-V4-low-storm.webp) |
| V4 | Medium | [V4 · 653](shots/C-V4-medium-d91.webp) | [V4 · 2273](shots/C-V4-medium-day.webp) | [V4 · 3893](shots/C-V4-medium-night.webp) | [V4 · 5513](shots/C-V4-medium-rain.webp) | [V4 · 7133](shots/C-V4-medium-storm.webp) |
| V4 | High | [V4 · 653](shots/C-V4-high-d91.webp) | [V4 · 2273](shots/C-V4-high-day.webp) | [V4 · 3893](shots/C-V4-high-night.webp) | [V4 · 5513](shots/C-V4-high-rain.webp) | [V4 · 7133](shots/C-V4-high-storm.webp) |
| V4 | Low chạm | [V4 · 653](shots/C-V4-touch-d91.webp) | — | — | — | — |
| V5 | Low | [V5 · 900](shots/C-V5-low-d91.webp) | [V5 · 2520](shots/C-V5-low-day.webp) | [V5 · 4140](shots/C-V5-low-night.webp) | [V5 · 5760](shots/C-V5-low-rain.webp) | [V5 · 7380](shots/C-V5-low-storm.webp) |
| V5 | Medium | [V5 · 900](shots/C-V5-medium-d91.webp) | [V5 · 2520](shots/C-V5-medium-day.webp) | [V5 · 4140](shots/C-V5-medium-night.webp) | [V5 · 5760](shots/C-V5-medium-rain.webp) | [V5 · 7380](shots/C-V5-medium-storm.webp) |
| V5 | High | [V5 · 900](shots/C-V5-high-d91.webp) | [V5 · 2520](shots/C-V5-high-day.webp) | [V5 · 4140](shots/C-V5-high-night.webp) | [V5 · 5760](shots/C-V5-high-rain.webp) | [V5 · 7380](shots/C-V5-high-storm.webp) |
| V5 | Low chạm | [V5 · 900](shots/C-V5-touch-d91.webp) | — | — | — | — |
| V6 | Low | [V6 · 350](shots/C-V6-low-d91.webp) | [V6 · 1970](shots/C-V6-low-day.webp) | [V6 · 3590](shots/C-V6-low-night.webp) | [V6 · 5210](shots/C-V6-low-rain.webp) | [V6 · 6830](shots/C-V6-low-storm.webp) |
| V6 | Medium | [V6 · 350](shots/C-V6-medium-d91.webp) | [V6 · 1970](shots/C-V6-medium-day.webp) | [V6 · 3590](shots/C-V6-medium-night.webp) | [V6 · 5210](shots/C-V6-medium-rain.webp) | [V6 · 6830](shots/C-V6-medium-storm.webp) |
| V6 | High | [V6 · 350](shots/C-V6-high-d91.webp) | [V6 · 1970](shots/C-V6-high-day.webp) | [V6 · 3590](shots/C-V6-high-night.webp) | [V6 · 5210](shots/C-V6-high-rain.webp) | [V6 · 6830](shots/C-V6-high-storm.webp) |
| V6 | Low chạm | [V6 · 350](shots/C-V6-touch-d91.webp) | — | — | — | — |

## Đối chiếu hai đường cơ sở

Sáu cặp A gốc và C Low trùng view, projection, tick, farm hash, trời và trạng thái câu. Đối chiếu mô tả dưới đây xét toàn bộ hình của từng build. Khác cấu hình gốc, không tách nguyên nhân thành tác động riêng của preset.

| Góc | A trước Phase 09 | C sau tích hợp |
|---|---|---|
| V1 | Thân thẳng, tán mảng lớn, đường đất lẫn nền | Lối đá hướng mắt ra bến, bụi hoa chia cụm, thông xa thành nhiều lớp qua sương |
| V2 | Đất hạt to, lá bè, cánh tay và quai bình phẳng | Ranh luống gỗ, lá cuộn, dâu có đài, ngón tay cong ôm quai, bóng phân biệt các tầng |
| V3 | Mép máng vuông, bờ rào đơn giản và chân gà mảnh | Thêm chi tiết ở góc máng, cổ, cánh, chân, cỏ thấp và đường đất. Bơ vẫn mổ cùng nhịp |
| V4 | Cột sáng hẹp và trắng, thông tam giác, máy câu trơn | Mặt nước có vùng vàng mềm hơn, bờ dày và nhiều lớp, guồng, khoen và phao rõ hình |
| V5 | Khung tối, vân đất đồng đều và ngưỡng kính gắt | Gỗ lên tông ấm, thấy mặt dưới xà, bầu trời và thông sau vách. Van vẫn giữa trục |
| V6 | Góc tối, ghế và bàn đơn giản cạnh mảng tường phẳng | Giữ camera, bếp và bàn trà sáng hơn, phân biệt gốm, gỗ, đồng, vải và đèn. Cửa dời theo D120 là thay đổi bố cục có chủ đích |

B → C chỉ [hai sửa P2](issues.md). V1–V5 có cùng pixel PNG sạch ở 25/25 cặp Low. V6 thay phần khay. C08 dùng cùng mesh và hiệu ứng, xem [đồ thị sự kiện](cue.svg). Tránh diễn giải ảnh phao chờ như minh chứng về âm khi đang kéo.

## Kiểm bằng mắt

- **V1 và đường bờ.** Đường đá giữ trục nhìn ra hồ. Thông cao đóng khung, thân xa hòa sương, các mảng xanh và lam phân lớp. Hoa tím tập trung hai bên thay vì chắn lối. Tỷ lệ lá gần và vân đất không lấn khung chính. Rìa xa có nhịp lặp của tán trồng theo dải. Chưa thấy lý do đổi mật độ hoặc thêm chi tiết. Ở đêm mưa, chụp đèn và đố gỗ vẫn có viền, đất tối hơn ván hiên.
- **V2 và V3.** Cùng chất gỗ nâu mật ở mép ô, máng và cọc, khác sắc xám của đá và quầng kim loại. Có khoảng thở giữa luống và hàng rào. Dâu đỏ và lá xòe là điểm nhìn, dễ tách khỏi đất ẩm khi nắng. Chi tiết vân lá giảm trong bóng đêm. Bơ ở sát mép máng trong D91, các lượt đêm nhìn về máng trống khi gà ngủ. Không lấy khung trống để chứng minh chân và mỏ.
- **V4.** Mặt hồ phản chiếu xanh của dải thông, mưa rút độ rõ trên mặt nước. Trăng sáng hơn đường bờ, không thấy cạnh đen lớn hay dải trắng mất chi tiết ngang bờ ở các ảnh chọn. Phao 20 m và dây nhỏ, nên xét ở 1:1 và chạm. Vệt cá vùng được kiểm bằng [đo tọa độ](cue.svg), độc lập với cảm nhận âm.
- **V5.** Vân mái, khung và nền phía sau kính còn tách nhau. Vệt sẫm ở chân luống không đủ để kết luận bị mưa lọt. Tách vùng vẽ mưa ngoài mái với điểm rơi bằng logic shelter. Ở đêm mưa, tay van khó nhận khi xem nhỏ, [V99-03](issues.md). Không tăng sáng toàn cảnh.
- **V6.** Nâu gỗ, xanh xám tủ, men sứ sáng và đồng trên tay nắm cùng bảng màu ngoại thất. Ánh ấm tập trung ở đèn, bàn và bếp. Bề mặt gỗ còn vân và mảng tối, mép cốc và bình bắt sáng rõ hơn đất, không có một lớp bóng đồng đều. Khay trước sửa giống thùng kín, nay có vành, đất và chân tựa. [D120](../09.8A/refinement/LAYOUT.md) giữ đố kính, cánh cửa, nệm, gối, mép chăn và lối ra. Không dời bếp để cải thiện V6.

## Giới hạn

Mỗi khung xác nhận một vị trí và trạng thái. Ảnh thu nhỏ không xác nhận vắng nhấp nháy theo thời gian, shadow acne, bóng tách chân, halo, z-fighting, culling sai trong mọi FOV hoặc va chạm trên mọi hướng. Chuyển giờ bằng fixture chỉ kiểm đáp ứng hình. Không kiểm API thời tiết thật, mọi tọa độ rìa bản đồ, tất cả lối tắt, lịch nông trại dài hoặc thao tác ngoài sáu góc trên mọi preset. [Bảng AC](acceptance.md) giữ các phần chưa xác minh.

## Tuyến chơi và tiếp xúc

Video Low, chọn khung từ thao tác thực trong trình duyệt. Mỗi khung gắn nhãn và tick trong JSON cùng tên. J01–J05 và J07–J10 dùng bàn phím, thao tác nhìn đi qua Input.look. Độ phân giải 768 × 432. Không gọi trực tiếp hành động thu hoạch, chăm, mở cửa, câu, thưởng hay thay state để đổi kết quả. Khóa bối cảnh ở đầu mỗi lượt. Khi kiểm chuyển trời chỉ cung cấp mẫu môi trường đầu vào. Không lấy thời gian phát hai khung/giây làm FPS hay input lag.

| Tuyến | Trình tự quan sát | Kết quả và giới hạn |
|---|---|---|
| [J01 · Sáng](clips/J01.mp4) · [Trace](clips/J01.json) | Giường → tay vén chăn → mở H01 → hiên → tưới, hái, cuốc, gieo | H17 đủ 300 tick trình bày, tick gameplay vẫn 0, farm trùng trước và sau, đứng ở (1,35 / 8,51). Ô 05 tăng từ 59,87 lên 99,87, +3 dâu, báo saved. Ô 02 được xới rồi gieo xà lách |
| [J02 · Chăm gà](clips/J02.mp4) · [Trace](clips/J02.json) | Đi hiên → sân → đổ thóc, gà ăn → vuốt → châm nước, gà uống → ổ | Ba gà, hai trứng có sẵn hợp lệ trước khi mở. Gắn bó [0, 0, 5], giỏ nhận đúng 2 trứng, intent nhặt báo saved. Không tăng tốc sản xuất |
| [J03 · Câu](clips/J03.mp4) · [Trace](clips/J03.json) | Animation OFF cạnh giường → cửa → bến → cần → 36 tick lấy lực → chờ → cá cắn → luân phiên kéo và nhả → giữ cá | 18:05. Ném thật 11,56 m. Cắn ở mẫu tick 2580, 17 lần cue struggle khớp XZ gợn ở tuổi 0. Hồi vân 42,5 cm, 1,15 kg. Caught → giữ → Idle, pending từ có sang không. Khác seed và cá của probe B/C |
| [J04 · Mưa](clips/J04.mp4) · [Trace](clips/J04.json) | Từ Z −7 lên hiên → cửa → tắt/bật đèn → ghế kính → khay → nằm, dậy → ngăn kéo, cửa sổ | Mẫu chân theo paving → porch → cabin, có nền đỡ. H12–14 từ (−2,84 / 3,38) xoay 90° đặt ở (−1,92 / 3,38). H03 và H02 đi từ 0 đến 1 rồi về 0 |
| [J05 · Đêm](clips/J05.mp4) · [Trace](clips/J05.json) | 21:00 ở bến, về cabin → nhóm lò → ngồi ghế lò → trà → tắt lò → nằm, dậy | Có cue pour, china, sip. Nhãn sip và return là mốc lấy mẫu dự kiến. Thực tế sip nằm ở đoạn cuối, quay khỏi bàn sau uống ngắt phần đặt cốc. Không xác nhận đủ chu trình tự kết thúc 4,93 s |
| [J06 · Phục hồi](clips/J06.mp4) · [Trace](clips/J06.json) | Cảm ứng giả lập 844 × 390. Thả cá chờ, Skip, cần ảo, P07, reload và Skip | Nút Skip chưa có khi cá chờ. H17 mỗi tài liệu mới đúng một lần. Từ (1,35 / 8,51) đi tới (1,08 / 7,53). P07 về (0 / 0) yaw 0 ở tick 39, không khởi động lại. Tải lại không còn cá chờ |
| [J07 · Vòng khép kín](clips/J07.mp4) · [Trace](clips/J07.json) | Reduced Motion → giường, phòng, cửa, bậc, hiên → bến → nhìn ngược → về cabin, ghế, giường, dậy | Giao quyền sau 51 tick trình bày, 0,85 s. Đổi mẫu mưa sau khi qua hiên. Ở tick 2810, H17 vẫn chỉ có một start và một complete, không dùng P07 thay đường về. Mọi mẫu có nền đỡ |
| [J08 · Năm loài](clips/J08.mp4) · [Trace](clips/J08.json) | Đàn 16 con. Đi tới, lùi, tiến lại, rồi lần lượt qua cừu, dê, bò, vịt, gà | Đoạn đầu từ Z xấp xỉ −5 tới 13,45, lùi về −4,75 rồi tiến tới 13,45. Tại các mốc không thấy mất cả đàn, lộ chân lơ lửng rõ hoặc cắt ngang hàng rào. Còn khoảng trống 106 tick giữa các mẫu xa, 16 tick ở cận cảnh, chưa loại được nhảy LOD ngắn hay trượt chân nhỏ |
| [J09 · Ba lượt câu](clips/J09.mp4) · [Trace](clips/J09.json) | Cùng góc bến, 12:00 nắng, 21:00 đêm, 14:00 mưa. Giữ 36 tick, nhả, nhìn phao rồi chọn tay không | Cả ba lượt ở Waiting tại 11,56 m rồi về Idle trước khi cắn. Tay thuận dọc cán, ngọn cần có quán tính, phao và đường dây khó đọc hơn trên mặt nước tối. Mẫu cuối có 92 đoạn mưa. Chỉ J03 có cá cắn, thu và giữ |
| [J10 · Bếp và kệ](clips/J10.mp4) · [Trace](clips/J10.json) | H09–H11 chọn salad, trộn, nhấc bát ăn. H15 mở sổ. H16 thử đặt vịt gỗ, thoát | Salad 0 → 1 → 0, sổ có salad. Trong Creative, nháp có 1 món ở ô 02. Thoát về game có 0 món. Chưa kiểm lại reload sau nháp, bán món và các công thức khác |
| [Thời gian thực](clips/live.mp4) · [Trace](clips/live.json) | Chromium desktop Low ở V2, mở game và nhận W | Chờ lâu trên CPU, chỉ đi được khoảng 5,5 cm giữa hai mẫu dù nhấn W hơn 7 s. Không thể đánh giá độ mượt đạt yêu cầu. [Xem phân tích startup](performance.md) |

### Đọc chuyển động

- **F01–F14.** Đối chiếu [ma trận gốc](../../INTERACTION_MATRIX.md), [mẫu cây](../09.5/catalog.webp) và [vườn 5A](../09.5A/review.html). Các cây khác nhau về tán, hoa, số quả và hình trên giỏ. Ở J01 có chuyển bình → giỏ → cuốc → túi, mỗi lần một công cụ. Tay phải giữ quai bình, tay trái đỡ giỏ, hai tay góp lực lúc cuốc. Tiếng và hình có mốc riêng. Theo [contact](../../../src/world/contact.ts), cuốc 0,48 s, nước 16/60 s, gieo 0,144 s, hái 0,24 s. Không dời thay đổi farm tức thời sang frame chạm. Xem trạng thái applied rồi saved trong trace. Ảnh không tự chứng minh commit bền qua reload.
- **A01–A14.** Cúi ăn, chuyển đầu, bàn chân và tay vuốt ở J02. So thêm [5 loài, tiếp xúc, hướng chân, tai, thân và ngắt cử chỉ](../09.6A/README.md). Giữ riêng bằng chứng cũ cho vắt sữa và xén. Không suy từ 3 gà ra mọi chu kỳ vật nuôi.
- **C01–C14.** J03 thấy tay phải nắm dọc cán, ngón ôm quanh tay nắm, cổ tay không bị xoay ngang ở khung đã xem. Tay trái vào núm quay, đi theo guồng khi kéo và nhả, chuyển sang đỡ cá. Khi kéo gần, phao và gợn dịch về mép dưới, đọt cần cong. Dây đi từ máy qua khoen, không thấy đứt đoạn lớn hay hai cặp tay trong các mẫu. FOV hẹp, đầu cần sát biên trên, lia nhanh, độ trễ và nhịp chuyển giữa hai mẫu vẫn cần duyệt. [V99-02](issues.md) tách rời âm thanh và cảm nhận trọng lượng.

### Cabin và các nhóm còn lại

- **H01–H06.** Cửa chính vào và ra ở J01/J03/J04/J05. J04 ghi H02/H03 và chuyển công tắc, kiểm H05 ghế cửa sổ. J05 kiểm ghế bên lò. H06 ghi cả vào và ra, mỗi 8 tick ở phần chuyển. Nằm tại X 2,23 và Z 9,30 hướng ra kính, đứng lại cạnh giường, không quay về hiên. Cả hai dùng lối trái. Chưa chứng nhận lại mọi ghế, cả lối phải khi vướng tủ hoặc mọi góc FOV.
- **H07/H08.** J05 bật lò rồi tắt qua cùng đích, phần rót nhìn rõ bàn và tay, thìa vào tách. Kiểm H07/hơi ấm bằng state và cue trong trace. Clip không xác nhận chất âm hoặc thời gian vang. So thêm [D120](../09.8A/refinement/README.md) cho đầu lò và khớp trà. Cần kiểm trục khói và mặt ngoài liên tục trên máy thật.
- **H09–H11 và H15–H16.** Trong J10, tay phải trộn, hai tay nhấc bát vào giữa khung khi thưởng thức. Món ăn không che đích trước lúc chọn. Sổ hiện đúng biểu tượng đã mở. Preview nằm trên kệ, người chơi cầm riêng mô hình trước khi đặt. Khi thoát, dòng phản hồi “Đã thay đổi bản nháp” còn hiện trong mẫu đầu, kệ đã trống.
- **H12–H14.** J04 tiến sát khay từ ghế cửa sổ. Preview màu xanh chỉ xuất hiện khi nâng và xoay, khay thật dừng trên sàn bên trái ghế sau đặt. Xem thêm [đối chứng góc bếp và số đo](issues.md). Đây là khay hoa, không suy đủ 12 món trong tủ.
- **P01–P12.** So động tác đi, quay, dốc, chặn vùng, reset, đổi slot, gợi ý và ngắt giữ với unit và các ca movement, fixtures, hands, fishing. Không kiểm P13 bằng mô phỏng. P13 phụ thuộc 10.1A ngoài phạm vi. Không đổi điều khiển.
- **I01–I14.** Tay và trang bị chỉ theo sát phần hiển thị công cụ, vật phẩm và giao dịch ở J01–03/06. Kho, bán, mua, mở rộng, cứu trợ và số lượng theo unit và ID hồi quy, chưa duyệt lại từng màn hình. Không mở rộng thành 10.3.
- **W01–W13.** So chuyển động cây, bóng bờ, đường ướt, cột hiên, ánh đèn, gió và che mưa. Trên khung chọn không thấy vệt mưa cắt rõ mặt bàn hoặc giường. Kính trong V5 còn nhìn thấy giọt ở ngoài. Quét mép mái ở tốc độ thật, nghe W04/W06/W08/W13, đăng ký vị trí, offline, thiết bị yếu và mọi tình huống W09–W12 còn giới hạn. Không lấy mẫu trời fixture thay kiểm API.

- **H17 và P07.** [J01](clips/J01.mp4) cho thấy mắt từ gối, tay tới viền chăn, chuyển ngồi và đứng. Không thấy cặp tay thứ hai hoặc mất HUD sau giao quyền ở các mốc. J03 tắt hoạt cảnh, J06 bỏ qua thật bằng tap, J07 giảm chuyển động. Không ghi giờ chơi hoặc thay đổi farm trong đoạn H17 của J01/J07. P07 không phát lại H17. Chưa xác minh việc khôi phục tab từ bfcache thật, gián đoạn hệ điều hành, mất context khi mở và mọi trường hợp quyền ghi. [Kiểm tiếp xúc dày hơn của D126](../09.8C/refinement/README.md) là mốc lịch sử, không đổi sang PASS của C.

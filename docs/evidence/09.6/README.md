# 09.6 · Animal Models & Animation · VA-06 PARTIAL

[So hình và xem năm clip](review.html) · [Bảng ảnh](contact.webp) · [Số đo](cost.json) · [Kiểm thử và máy thật](TESTS.md)

**Implementation** · Năm loài trên `99c4261`, từ main `d74400f`. **Development Acceptance** · [D111](../../DECISIONS.md) theo D85, chỉ đến PR này. **Art Approval** · Chủ dự án đã duyệt 09.5 và 09.5A, chưa duyệt 09.6. **Release Acceptance** · Chưa đạt.

## Khảo sát và lựa chọn

- [Gà](../../../src/render/chickens.ts) trước đây có nhiều khối giao nhau, chân nguyên khối xoay cả ngón và góc mổ cố định. [Thú](../../../src/render/livestock.ts) thu ngắn chân khi nằm. Lớp lông cừu cũ có 220 khối cầu. Giữ [Agent](../../../src/animals/ai.ts), đường đi, giới hạn xoay, nhịp tiếng, máng, ổ và các khớp mà tay đọc. Không sửa domain, hitbox, tần số AI, save, sản lượng hoặc thời hạn giữ.
- Thử gà trước, rồi bò trong bản production. Khung ngủ đầu tiên cho thấy mỏ hất lên, đổi thứ tự xoay cổ sang YXZ. Dịch ngực nhẹ khi mổ. Gối bò ban đầu quá gập khi đứng, nâng gốc chân trong giới hạn hai đoạn. Xem lại bước cuối ở máng, giới hạn điểm đặt móng phía trước và thêm bước thu chân lệch pha. Thay dải lông vịt xếp thành hàng bằng màu và gợn trên mặt cánh. Gắn râu dê sát cằm. Kiểm cả khi nằm, ăn và quay sang người chơi. Đây là đánh giá nội bộ.
- Giữ skeleton Three.js và một lần vẽ da mỗi con mỗi pass khi nhìn thấy. Clip đi theo thời gian cố định sẽ mất đồng bộ khi Agent dừng hoặc đổi hướng. Dùng chu kỳ theo quãng đường, đường cong chạm/nhấc, giải hai đoạn và chuyển tiếp theo thời gian active. Đã thử một track chân của AnimationClip qua AnimationMixer tách biệt, xem số đo bên dưới. Không thêm GLB. Clip bàn giao là bản ghi tư thế. Một đỉnh gắn một khớp nên vẫn có thể thấy đường nối khi bẻ góc lớn.
- [Bề mặt](../../../src/render/animalCoat.ts) nội suy tiết diện, nhuộm đỉnh, làm gợn lông và tạo mảng màu theo slot ổn định. Cừu có lớp lông riêng, thu về 78% sau lần xén đã ghi khi không còn sản phẩm chờ, dày lại theo progress đang có. [Vật liệu](../../../src/render/animalBatch.ts) truyền độ nhám từng vùng qua UV, chung một shader Standard, không thêm lượt fur. Trùng bộ đệm giữa cá thể thì dùng chung trong một vòng đời View. Thu hồi bằng disposeScene.
- [Chuyển động](../../../src/render/animalMotion.ts) giữ chân trụ theo tọa độ sân, đặt lại theo cung xoay, hạ hông theo tầm với. Lọc vị trí hiển thị để có đoạn giảm tốc, giữ đích logic. Đầu gà có đoạn giữ rồi đuổi theo bước. Vịt chuyển trọng lượng ngang, dê chú ý nhanh, cừu trễ nhịp, bò có chu kỳ nhai, tai và đuôi riêng. [Phản ứng](../../../src/render/response.ts) đọc trạng thái, thời gian và vị trí tay. Giảm rung bỏ bớt dao động phụ. Ngủ, nghỉ và trú vẫn do AI chọn chỗ. Giải độ cao theo mặt thức ăn/nước và góc mõm, dùng gợn sẵn có ở ao vịt. Chưa kiểm mọi vị trí lệch khi tranh máng.
- [PB-05A](../../../src/render/careRig.ts) giữ mốc vuốt 320 ms, trứng 360 ms, châm 370 ms, chuẩn bị thu 360 ms, 3 nhịp sữa trong 2 giây hoặc 5 nhịp len trong 3 giây. Tay bám khớp đầu và thân, hiệu chỉnh quỹ đạo theo mặt lông và núm vú trước, giữ phía tiếp cận, vị trí dọc và đích gameplay. Giữ giới hạn tầm với của VA-03A. Phần len chỉ hiện khi saved. Không dùng tín hiệu hình để trao thưởng.

## Kiểm tra chuyển động

Ở [bản trước khi chỉnh tư thế nghỉ](landing-before.json), thử một AnimationClip gà lặp với VectorKeyframeTrack và AnimationMixer ở nhịp 0,31 m / 0,72 m/s. Track có 4 mốc, chân lùi đều trong 55% đầu chu kỳ rồi nhấc và đưa tới. So với chân thứ nhất của rig tính theo quãng đường ở 60 Hz trong 6 giây, bỏ giây đầu và các bước không trọn. Đo độ dời tuyệt đối theo Z giữa mẫu đầu và cuối trong khoảng pha 0,10–0,49, lấy giá trị lớn nhất trong từng nhóm.

| Tốc độ giả lập | Clip giữ tốc độ phát | Giải chân theo quãng đường |
|---|---:|---:|
| 100% | < 0,001 mm | < 0,001 mm |
| 70% | 32,4 mm | < 0,001 mm |
| 40% | 64,8 mm | < 0,001 mm |

Đây là thử nghiệm đầu vào thẳng độc lập. Không thay tốc độ AI. So khớp pha theo hình học giữ tốt điểm trụ, chưa so với retime clip hay đo trượt ngón khi xoay chân. [Unit](../../../tests/unit/bonding.test.ts) còn kiểm khớp khi xoay trên cả năm loài.

Đo tiếp tất cả đỉnh da mỗi năm tick với từng tư thế dài 3 giây trên cá thể đầu. Trước khi chỉnh, bầu vú dê xuống dưới nền 113 mm, bò 56 mm khi nằm. Tách điểm gắn dưới thân, thu lên khi nằm, giảm góc gập cổ dê để hàm không chạm đất và nâng đích gặm 14 mm. Giữ tư thế đứng khi vắt. [Bản cuối](landing.json) ghi mỗi cặp theo mm từ nền và chỉ số xương của đỉnh thấp nhất. Đây là kiểm tra mẫu trên nền phẳng, chưa bao hết góc chuyển và mặt sàn chuồng.

## Chi phí

Bộ đệm riêng biệt trên CPU, đếm một lần theo typed array. Số tam giác là tổng nếu cùng một LOD. Đàn 16 vẫn đủ 5 gà, 3 vịt, 3 dê, 2 cừu và 3 bò.

| Chỉ số | Bò trước | Bò sau | Đàn trước | Đàn sau |
|---|---:|---:|---:|---:|
| Skin / xương | 1 / 10 | 1 / 21 | 16 / 143 | 16 / 267 |
| Tam giác gần | 8.120 | 11.480 | 186.340 | 195.604 |
| Tam giác giữa | 8.120 | 11.480 | 186.340 | 180.344 |
| Tam giác xa | 8.120 | 5.772 | 186.340 | 83.536 |
| Byte hình học | 340.076 | 464.756 | 8.325.812 | 4.424.248 |
| CPU pose, trung vị ms | 0,0160 | 0,0191 | 0,2125 | 0,2411 |

Node 24, Linux Cloud, SSR hai cây mã, chạy thẳng theo vận tốc cấu hình. Mỗi mẫu 240 bước 1/60 s, bỏ 3 mẫu đầu, giữ 7 mẫu. Gồm animate, cập nhật ma trận và skeleton, không gồm AI, Response.update, nộp WebGL hoặc GPU. Dao động lớn, chưa kết luận chênh lệch thời gian trên máy đích. Bò đơn lẻ tốn thêm bộ nhớ. Cả đàn tăng 124 xương và khoảng 5% tam giác cận, giảm 47% byte hình học và 55% tam giác xa. Texture xương và heap cần đo riêng.

| Main pass đã dựng | Draw trước → sau | Tam giác trước → sau | Chương trình / texture đang cấp phát |
|---|---:|---:|---:|
| V3 Medium | 67 → 67 | 651.945 → 649.065 | 35 / 23 → 35 / 23 |
| Đồng cỏ Medium | 34 → 34 | 402.393 → 392.205 | 32 / 20 → 32 / 20 |

Đếm renderer.info sau render riêng camera chụp, gồm cả cảnh, không cộng lượt khởi tạo, bóng hoặc gương. Góc đồng cỏ (−29, 14,5) hướng (−28,6, 24, 0,86), đủ 16 actor nhưng chỉ 4 skin vào khung Medium. Kết quả needsPass tại góc khuất ghi trong JSON, không suy ra số lượt vẽ gương khi lia liên tục. Chưa xác minh P2, độ trễ, đỉnh RAM/VRAM, stress hoặc soak.

Các so sánh trên lấy bản `1db0fec`. [Đo riêng sau sửa tư thế](pose-final.json) trên `99c4261` xác nhận số skin, xương, tam giác và byte hình học không đổi, CPU pose trung vị 0,0279 ms cho một bò và 0,3206 ms cho đàn. Hai lần đo khác thời điểm, không có cặp đối chứng cùng tải ở lượt cuối. Không suy ra tỷ lệ chậm GPU từ các số này.

## Nguồn hình

- Production Vite `Lake-oYZogZd3.js` → `Lake-Q9ei-Lg9.js`. Linux Cloud, Chromium 156.0.8078.79, SwiftShader. Harness chẩn đoán ngoài dist đọc View qua hook React/Three, dừng rAF, đặt fixture và camera rồi gọi flock.update và render trực tiếp. Tắt HUD và rig tay cho ảnh so con vật. Đây là khung kiểm tra hình, không phải hành trình E2E. Ghi WebP trực tiếp, không sửa nội dung.
- V3 Medium cùng fixture đã kiểm validFarm, seed 808, `?env=V3`, khô 08 giờ, thóc 3. Bơ tại ô food[0], hướng +Z, mổ ở bước 64 × 1/60 s sau mốc 10 s. Hai gà còn lại ở (22,18; 6,1) và (21,4; 8,1). Camera (23,8; 2,13; 5,3) nhìn (22; 0,73; 7), 70°, canvas 1366 × 768 DPR 1 sau khởi tạo nhỏ. Cùng ma trận và hash save. Mock của game dùng 17/12/2026, gió theo seed và giờ mặt trời mặc định. Chưa khớp toàn bộ mốc tham chiếu tháng 6 của VISUAL_QUALITY. Ảnh cận dùng camera thấp 42° để xem mặt và chân.
- Clip MP4 640 × 360, 108 mẫu trong 7,2 s. 15 hình/giây là tần số lấy mẫu. Dựng trực tiếp rig ở bước 1/60 s với đích máng thật, chế độ đặt trước và cue pet tổng hợp. Giữ nền camera tĩnh, vẽ lại đàn và bóng mỗi khung. Không đánh giá che khuất với vật tĩnh, tiếng, tay, input hay giao dịch từ các clip này. Không phải số đo FPS.

Đồng cỏ sau sửa, cùng khung hình Low 34 draw / 386.481 tam giác, High 34 / 392.205. Ba preset trả needsPass=false ở góc khuất. Với Low và High, lấy mẫu camera quanh bò tại Z = 20, 11, −4, −25, 11, 20 m. Actor hiển thị, giảm từ 11.480 xuống 5.772 tam giác, ẩn, rồi trở lại 11.480. Dải trễ Low giữ mức xa khi quay về Z = 11. Chưa xác minh độ êm của cả tuyến trên phần cứng.

Ảnh cận dùng con đầu mỗi loài ở sân và đồng cỏ (tọa độ kiểm tra trong fixture), không cần mua hoặc sửa save thật. Clip gà và vịt tái dùng lượt `50d2887` trước tinh chỉnh bước thu. Clip cừu và toàn bộ ảnh sau dùng `1db0fec`. Dựng lại clip dê và bò trên `99c4261` (Lake-DtRFsHXp.js) sau khi chỉnh tư thế nghỉ. Xem bản cuối khi kiểm chân dừng hẳn, không dùng clip cũ để đóng lỗi. Tệp JSON ghi hash từng ảnh, video và nguồn hai ảnh V3.

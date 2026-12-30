# 13.1 · Bốn hoạt động khi nghỉ

[Phạm vi 13.1](../../../phases/13.1-black-cat-companion.md) · [Toàn bộ bằng chứng](README.md) · [Số đo](habits-cost.json)

## Xem chuyển động

[Clip cận cảnh · 21 giây](habits.mp4) dùng cùng mô hình, chất liệu, xương và hàm cập nhật tư thế của game. Bối cảnh studio, chọn trực tiếp các tư thế theo thời gian để nhìn rõ từng khớp. [Clip trong cabin · 9,7 giây](knead.mp4) dùng cảnh mưa trên cấu hình Thấp, góc nhìn thứ nhất. Hai clip không có tiếng. [Tiếng meo và ngáy](voice.mp4) ở clip riêng của bản trước.

| Trong clip cận cảnh | Điều cần quan sát |
|---|---|
| 0–3,5 giây | Ngửa cằm, tai hơi hạ xuống, mắt khép khi miệng mở rộng nhất. Ngáp không phát tiếng meo. |
| 3,5–8 giây | Sau giấc ngủ, chân trước lần lượt đưa về phía trước, ngực hạ thấp, chân sau giữ vị trí. Vai nâng lên rồi hai chân mới rút về. |
| 8–14,75 giây | Hai lần liếm mu chân phải rồi vuốt từ dưới tai xuống má. Lặp lại nhẹ và nhanh hơn. |
| 14,75–21 giây | Chân trước luân phiên co, bàn chân chịu lực hơi bè ra. Thân nghiêng theo nhịp rồi cuộn vào đuôi. |

![Nhào đệm giữa hai đầu gối](knead.webp)

Trong game, người chơi có thể đứng dậy giữa chừng. Nếu đã ngủ, Bug vươn vai sau khi đáp xuống sàn. Lời gọi trong lúc xuống ghế được xử lý sau khi tiếp đất. Vươn vai trong clip studio minh họa lúc thức dậy trên sàn.

Bộ ghi tạm dùng bản Vite production với điểm quan sát ở vòng vẽ. Khởi tạo quan hệ đã nhận nuôi, đặt người chơi trước ghế, ngồi bằng phím E, mở radio, điều chỉnh góc nhìn bằng kịch bản ghi hình, cuối cùng gửi lệnh vuốt đầu. AI tự tới ghế, nhào đệm rồi ngủ. Không đổi camera trong game. Hình 960 × 540 lấy từ canvas, không gồm giao diện HTML. Trong 175 khung 99–273, mèo nhào đệm ở 48 khung 129–176, cuộn ở 177 rồi ngủ từ 204. Radio báo đang phát ở 174/175 khung. Tại khung 216, bài Peace chạm cuối ở 172,095 giây. Khung 217 báo đang chờ phát lại ở giây 0, không có lỗi. Đến khung 218 bài đã phát tiếp. Lượt vuốt bắt đầu sau đó ở khung 235. Không thể kết luận về độ liền tiếng trên máy thật từ phép lấy mẫu này. Đồng hồ mô phỏng 18 hình/giây trong cabin và 24 hình/giây ở studio. Đây là tốc độ phát clip. Không dùng thời gian ghi bằng WebGL phần mềm để đánh giá điện thoại.

## Kiểm tra có lọc

Base thay đổi `0cb0f63` trong PR #46. Dùng tiếp phiên `cat131`, T1/P0, một worker. Mỗi dòng chạy `npm run test:targeted -- --session cat131 --workers 1 --suite <tệp> --name '<bộ lọc>' --reason '<lý do theo thay đổi>'`. Lần bổ sung này có 17 ca unit và một luồng cảm ứng trên Chromium. Các lượt kiểm trước giữ riêng trong [báo cáo 13.1](README.md).

| Tệp | Bộ lọc | Lý do | Lượt | Kết quả |
|---|---|---|---|---|
| tests/unit/cat-model.test.ts | cat model | Thêm khớp lưỡi, chuyển tư thế trên cùng xương và LOD, kiểm điểm chạm ở 20 và 60 Hz | cXKfYs | 11/11 |
| tests/unit/cat-navigation.test.ts | 13.1 cat habits | Ngáp ở hiên, rửa mặt, thức dậy, gọi khi đáp xuống, hủy đến ghế | vwa901 | 4/4 |
| tests/unit/cat-navigation.test.ts | 13.1 cat waits before joining | Bắt buộc nhào trước khi ngủ và vươn vai sau khi xuống sàn | yCo4Sd | 1/1 |
| tests/unit/cat-interaction.test.ts | 13.1 cat reserves | Thời điểm có thể vuốt, dùng tay và trả quyền uống trà | WIx9xL | 1/1 |
| tests/browser/companion.spec.ts | 13.1 landscape Low | Chromium 844 × 390, chạm, góc nhìn, radio, vuốt, trà và đứng dậy | rPwYaX, 5gDcEA | Lần đầu lỗi, kiểm lại đạt 1/1 |

Lượt `rPwYaX` dừng tại `Obstructed button` ở bước Vuốt ve sau khi xoay góc nhìn. Ảnh lỗi không thấy thanh điều khiển trong khi cây trợ năng vẫn liệt kê nút. Chỉ sửa ca này để chạm lên cảnh, chờ thanh điều khiển hiện đủ rồi kiểm điểm giữa trước mỗi lần chạm. Giữ điều kiện tự ẩn, kiểm đổi hướng, nút không bị che, chạm thật qua Playwright và trạng thái trà, radio. Không thay mã giao diện hay thời gian chờ của game. Lượt `5gDcEA` đạt trong 223,5 giây, kể cả điểm thân thiết 40 → 55, uống trà, radio vẫn phát và trở về HUD khi đứng lên. `npm run test:report -- --session cat131` giữ lại cả hai lượt.

Đã chỉnh đường liếm để lưỡi chạm mu bàn chân, giữ lượt rửa mặt trong nhà khi mưa, ngừng chạy tới ghế nếu người chơi đã đứng dậy và ghi nhớ lời gọi khi đang nhảy xuống. Typecheck đầu báo TS2345 vì khai báo bàn chân là Group. Sửa kiểu thành Bone, chạy lại `npm run typecheck`, ESLint tệp đó và `npm run build` đều đạt. ESLint đã kiểm các tệp TS, TSX, MJS thay đổi với `--max-warnings 0`. Build còn hai gói JS lớn hơn 500 kB. Không chạy toàn bộ unit, E2E, D108 diện rộng hay benchmark theo yêu cầu.

## Chi phí tăng so với Bug trước khi thêm bốn động tác

| Chỉ số | 0cb0f63 | Có bốn hoạt động |
|---|---:|---:|
| JS + CSS, byte | 2.028.480 | 2.032.464 |
| JS + CSS gzip, byte | 613.475 | 615.110 |
| Lưới và ảnh lông, byte | 258.944 | 258.944 |
| Bộ đệm đỉnh và chỉ mục, byte | 474.328 | 474.328 |
| Số xương | 49 | 50 |
| Ma trận xương thô, byte | 3.136 | 3.200 |
| Ma trận sau khi đệm, byte | 4.096 | 4.096 |
| Tam giác gần / giữa / xa, gồm bóng tiếp xúc | 12.220 / 5.886 / 1.100 | 12.220 / 5.886 / 1.100 |
| Lượt vẽ mèo mỗi lượt dựng cảnh, gần / giữa / xa | 2 / 2 / 1 | 2 / 2 / 1 |

Tổng JS + CSS tăng 1.635 byte gzip khi nén từng tệp production ở mức 6. So với main `bfc2f5f`, tổng tăng 18.666 byte gzip. Video và ảnh review nằm ngoài build.

Đối chiếu trực tiếp dữ liệu mô hình trước và sau ở ba mức chi tiết trong Three.js r187. Lấy mẫu từng động tác tại 0, 0,9 và 1,8 giây. Lượt vẽ suy ra từ các phần lưới đang hiển thị cho một lượt dựng cảnh, trước khi xét khung nhìn. Các mẫu giữ nguyên đối tượng hình học, vật liệu, xương và ảnh lông trong suốt phiên. Khớp lưỡi dùng lại đỉnh cũ. Không thêm bộ hẹn giờ, tìm đường, React state, ảnh hay bóng động. Mức xa bỏ chuyển động ngáp, liếm và nhào chi tiết. Giữ nhịp cập nhật của Mobile Low cùng cơ chế bỏ qua khi ngoài khung.

Chưa đo thời gian CPU hay GPU trên phần cứng thật, độ mượt khi thay đổi LOD liên tục hoặc phiên chơi dài. Cần kiểm trên Android cấu hình thấp và iOS trước phát hành. Giữ các [mục đang mở](../../KNOWN_ISSUES.md).

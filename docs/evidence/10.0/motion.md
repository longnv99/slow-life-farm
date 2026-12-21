# 12 · Một lựa chọn đang thay đổi nhiều hiệu ứng

**UX20 · P2 · 10.2**. [App](../../../src/ui/App.tsx) chỉ giải thích bước chân, tiếp đất, câu và góc mở. Người muốn giữ góc nhìn ổn định đang phải chấp nhận H17 tĩnh, lửa đứng và không nhận yêu cầu rung khi cá cắn. Thức giấc vẫn ghi “bật”. Đây là hệ quả của một cờ dùng chung, không có bằng chứng mất giao dịch.

## Từ hệ điều hành đến HUD

[Desktop](measurements/steady-desk.json) 1366×768 và [touch](measurements/steady-touch.json) 844×390. Playwright mô phỏng prefers-reduced-motion. Dùng Space/click hoặc tap cho menu và Skip. V2, Low, đồng hồ dựng 60 Hz, cùng createFarm. Không bắt người chơi đổi OS. Đơn vị thời gian sau là **giây trình diễn**. Xem [Wake](../../../src/world/wake.ts).

|Hồ sơ|Nguồn mặc định và nhãn|Chỉ đổi Giảm rung rồi reload|Kiểm riêng dữ liệu v1|
|---|---|---|---|
|Desktop, no-preference|Trống → tắt. [Tay và chăn](screenshots/desk-empty-153.webp), Y mắt 1,61 → 1,85 → 2,13 trong 5 s|Lưu true, wake true → “bật”, FOV động tạm ngưng, Y 2,13 tĩnh, HUD sau 0,85 s|Chỉ sensitivity và steady=true → tĩnh, Space kết thúc. Tắt wake → HUD thời điểm 0. Thiếu steady → false|
|Touch, reduce|Trống → bật. Đứng tĩnh khi sáng lên, HUD sau 0,85 s|Lưu false, wake true → “tắt”, [đẩy chăn](screenshots/touch-reload-153.webp), ngồi rồi đứng, đủ 5 s|steady=false → động, tap Skip kết thúc. Tắt wake → HUD thời điểm 0. Thiếu steady → true|

Các thuộc tính atBoot (desk) và applied (touch, tên cũ của probe) chỉ đọc cờ lúc studio bắt canvas. Sau đổi trong trang phải xem saved.data, label và trạng thái render thực. FOV động gốc tắt, chỉ đo nhãn “tạm ngưng”, chưa thử khi dynamicFov bật. Settings sai có fallback theo [faults](measurements/faults.json). Không suy ra migration đã chạy.

## Lò H08

Di chuyển bằng WASD, A tại hearth, cố định góc và giờ. Hai mẫu cách 45 tick mỗi chế độ, chỉ đổi cờ trong Pause giữa hai cặp. So cả hai chiều. fire=true, flame.visible=true, nhiệt gần 1 ở cả tám mẫu. Thay đổi độ sáng rất nhỏ khi tĩnh là phần nhiệt còn tiến dần tới 1.

|Máy và trạng thái|Thời gian shader|Cường độ PointLight|Hạt trang trí chung|Ảnh|
|---|---|---|---|---|
|Desktop bật|1 → 1|3,520 → 3,520|0 → 0|[a1](screenshots/desk-fire-a1.webp) · [a2](screenshots/desk-fire-a2.webp)|
|Desktop tắt|8,73 → 9,48|3,625 → 3,534|9 → 7|[b1](screenshots/desk-fire-b1.webp) · [b2](screenshots/desk-fire-b2.webp)|
|Touch tắt|7,47 → 8,22|3,391 → 3,407|5 → 7|[a1](screenshots/touch-fire-a1.webp) · [a2](screenshots/touch-fire-a2.webp)|
|Touch bật|1 → 1|3,520 → 3,520|0 → 0|[b1](screenshots/touch-fire-b1.webp) · [b2](screenshots/touch-fire-b2.webp)|

[hearth](../../../src/render/hearth.ts) cố định time=1 và flicker=0. [ambient](../../../src/render/ambient.ts) trả về trước khi phát khói. Bộ đếm gồm cả lá và côn trùng. Khi tắt, ở gần lò Low năm phần tử đầu là khói, Y đầu đổi 8,03→8,57 trên desktop. Không suy số hạt bằng số khói, không gọi lò đã tắt.

## Đối chứng khác

[Bốn lần](measurements/pair.json) cùng đường và tick, cả hai cỡ. Điều hướng bằng phím, ném bằng E hoặc CDP touch. Chặn vibrate để đếm, ghi lệnh âm, không đo motor hay nghe loa.

- Đi và đáp ở desktop, Y mắt mẫu đi 2,138→2,130 m khi bật, 6 tick sau đáp 2,257→2,280. Khi nhảy cùng 2,553. H06 tick 10 cùng amount 0,288 nhưng mắt 1,964→1,620. Tick 65 cùng 1,620. Chuyển tư thế hiển thị bị rút ngắn.
- Cả bốn tới Waiting và Bite, đều gọi âm Bite. Touch khi tắt gọi vibrate(55), khi bật không gọi. Desktop không gọi ở cả hai. [Lake](../../../src/render/Lake.tsx) còn chặn haptic tiếp xúc. Không suy mọi cue, lực và thời lượng kéo đã kiểm.
- Đổi sang cuốc và đổi mưa vẫn chạy. Khi mưa, cờ rain đúng cả hai, số đoạn đo ở desktop 66 và 68, chưa đủ kết luận mật độ. Agent đầu cùng tọa độ và mode tại mẫu, không chứng minh toàn đàn giống nhau. Hạt trang trí về 0 khi bật.
- Chỉ từ mã, [breeze](../../../src/render/breeze.ts) giảm gain gió còn 0,28 và phản ứng cỏ còn 0,45, [tay](../../../src/render/handMotion.ts) giảm chuyển động phụ, [gà](../../../src/render/chickens.ts) bỏ extra, [phao](../../../src/render/tackle.ts) bỏ nhấp nhô phụ, vẫn có tín hiệu cắn. Lake gán ringGain 0,42 nhưng phép quét material chỉ đọc 1. Chưa xác minh uniform đúng của mặt nước. Chưa đo biên độ tay/cây theo pixel.

**Bàn giao** · Theo [10.2](../../../phases/10.2-shell.md#motion), tách camera, Thức giấc, môi trường, lửa/khói, tay và dụng cụ. Chế độ giảm chuyển động toàn cục có Theo hệ điều hành/Bật/Tắt. Khi có hiệu lực, hạn chế chuyển động phụ và giải thích, không ghi đè lựa chọn từng nhóm. Giữ mức giảm đã lưu khi chuyển từ steady cũ, revision settings và world v6. Kiểm lại FOV động cả hai giá trị, không khởi động lại H17, không tự tắt rung thiết bị theo camera, clip và máy thật ở gate tương ứng.

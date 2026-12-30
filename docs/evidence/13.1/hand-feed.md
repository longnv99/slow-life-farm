# 13.1 · Rải hạt cho Bug bằng tay

[Nghe tiếng hạt rơi và Bug nhai trong cabin, 5,3 giây](hand-feed.mp4) · [PR #47](https://github.com/longnv99/slow-life-farm/pull/47)

| Tay phải nâng hạt ở 0,30 giây | Hạt trượt qua các ngón ở 0,57 giây |
|---|---|
| ![Lòng bàn tay khum lại trước mặt Bug](hand-cupped.webp) | ![Các ngón tay mở ra, vài hạt đã rời tay](hand-scatter.webp) |

## CAT-01 và CAT-06

Chọn bàn tay, nhìn xuống Bug trên sàn, mở bảng chăm sóc rồi chọn **Cho ăn**. Cổ tay nghiêng, các ngón duỗi dần. Mười hạt rời tay từ giây 0,48 đến 0,678, nảy nhẹ rồi lăn trước mõm. Bug cúi đầu và ăn hai hạt mỗi nhịp. Bữa ăn vẫn dài 2,6 giây. Kho đồ, quan hệ và bản lưu giữ nguyên.

[Tay](../../../src/render/careRig.ts) và [hạt](../../../src/render/cat/kibble.ts) dùng thời gian ăn của Bug. Hạt còn trong tay đi theo bàn tay sau khi tính xong tư thế. Hạt đã thả giữ điểm xuất phát khi người chơi quay nhìn. Nếu chuyển sang dụng cụ giữa chừng, hạt còn lại rơi từ vị trí cuối và tay nhường chỗ cho dụng cụ. Nếu tay vẫn bận sau 0,25 giây đầu, bỏ qua phần rải trong lượt đó để tránh chồng thao tác.

Dùng lại tay hiện có và một `InstancedMesh` tối đa 200 tam giác của PR #47. Không thêm lưới, vật liệu, bóng hay lượt vẽ riêng cho động tác tay. Tái sử dụng ma trận đổi hệ tọa độ và mười vị trí thả. Khi quay lưng, hạt còn trên tay vẫn được cập nhật, xương mèo ngoài khung tiếp tục được bỏ qua. Khi hạt đã rơi, áp dụng lại kiểm tra tầm nhìn thông thường.

## Âm thanh bữa ăn · Từ `ee2310d`

[Hiệu ứng bữa ăn](../../../src/audio/catMeal.ts) dùng một tệp MP3 mono 12.716 byte, giải mã một lần khi cần. Cả nắm hạt dùng chung một tiếng rơi ngắn theo mốc chạm đất đầu tiên, kể cả khi chuyển dụng cụ làm rơi hạt sớm. Trên cỏ và đất, tiếng rơi nhỏ hơn trên gỗ và đá. Năm tiếng nhai khác nhau bắt đầu khi hàm khép lại. Tắt SFX, tạm dừng, đi xa hoặc ngắt bữa ăn đều dừng tiếng đang phát. Nếu tệp tải chậm, bỏ qua những nhịp đã qua. Nếu tải lỗi, thử lại ở bữa sau.

Trong Chromium giả lập chạm ngang 844 × 390, Low, người chơi ở `x=1.70, z=4.90`, Bug ở `x=1.70, z=2.60`. Mở bảng rồi chạm **Cho ăn**. Ở 2,30 m, ngoài ngưỡng âm thanh cũ khoảng 2,24 m, Web Audio ghi nhận đủ 6 lần phát. Chỉ bữa ăn dùng tầm tương tác 2,50 m. Mô phỏng tiến từng khung 1/30 giây. Thời điểm dưới đây tính từ đầu bữa ăn.

| Sự kiện | Mốc hình ảnh (giây) | Lệnh phát trong game (giây) |
|---|---|---|
| Hạt đầu chạm gỗ | 0,905 | 0,933 |
| Hàm mở tối đa rồi khép | 1,100 · 1,410 · 1,720 · 2,030 · 2,340 | 1,133 · 1,433 · 1,733 · 2,067 · 2,367 |

Clip giữ nguyên luồng hình H.264 của bản trước. Dùng lại 159 khung thời gian đã ghi để dựng âm thanh bằng `FarmAudio` và `OfflineAudioContext` trong Chromium. Mức tổng 80, môi trường 75 và SFX 70. So với cùng nền mưa trước khi thêm hiệu ứng, mức RMS riêng của tiếng nhai thấp hơn nền khoảng 8,9 dB trong 1,5 giây nhai. Bản AAC xuất ra đạt đỉnh −7,3 dBFS. Đã nghe lại clip. Chưa kiểm độ trễ âm thanh và mức nghe trên loa điện thoại thật.

Phiên `crunch47` dùng `npm run test:targeted -- --session crunch47 --workers 1 --suite tests/unit/<tệp>.test.ts --name '<bộ lọc>' --reason '<lý do>'`. Đạt 9/9 ca qua 4 lượt. ESLint và kiểm tra kiểu TypeScript theo tệp đạt trên 9 tệp TS/TSX thay đổi.

| Tệp | Bộ lọc | Lượt | Đạt |
|---|---|---|---:|
| cat-interaction | `13.1 meal audio` | `En38HC` | 5 |
| cat-model | `13.1 meal audio` | `Q5j4zb` | 1 |
| cat-model | `13.1 greeting and kibble scatters` | `4dAbUc` | 1 |
| cat-interaction | `13.1 hotfix audio` | `eAjmR6` | 2 |

## Kiểm thử động tác tay · Từ `6fbd30b`

Phiên `hand47` dùng `npm run test:targeted -- --session hand47 --workers 1 --suite tests/unit/<tệp>.test.ts --name '<bộ lọc>' --reason '<lý do>'`. Mã lượt bỏ tiền tố `run-`.

| Tệp | Bộ lọc | Lượt và kết quả |
|---|---|---|
| cat-model | `13.1 feeding hand` | `EaYLKu` đạt 4. Sau khi khum tay sớm hơn và thêm ca cất dụng cụ, `wHy4Ru` đạt 5 |
| cat-model | `13.1 greeting and kibble scatters` | `6Xdxvs` lỗi kỳ vọng độ cao. `Y88QfU` đạt 1 sau khi tính tỉ lệ 1,16 của mô hình vào kỳ vọng |
| cat-model | `13.1 greeting and kibble reuses` | `9EQEGO` đạt 1. Sau khi tách cập nhật xương ngoài khung, `hqlAWg` đạt 1 |
| cat-model | `13.1 feeding hand keeps the handful` | `97bIfz` đạt 1 khi quay lưng, hạt chạm đất và nhìn lại |
| cat-interaction | `13.1 cat responds to a fresh hand press` | `tToE8b` đạt 1 |
| cat-navigation | `13.1 cat habits let a sheltered cat` | `2lINe2` đạt 1 khi kết thúc bữa và rửa mặt |

Đạt 9 ca riêng biệt sau kiểm lại. `npm run test:report -- --session hand47` ghi 9 lượt gồm 8 lượt đạt và 1 lượt lỗi ban đầu. Tổng số 15 ca đạt có tính lượt lặp. ESLint với `--max-warnings 0` và kiểm tra cú pháp, kiểu bằng TypeScript API theo `tsconfig.json` đạt trên 7 tệp TS/TSX thay đổi.

## Cách quay và giới hạn

Chromium, Vite, Low, WebGL phần mềm. Đặt Bug trong cabin cách người chơi 1,08 m. Mở bảng bằng E rồi nhấn **Cho ăn**. Ảnh dùng chạm giả lập ở 844 × 390. Clip dùng chuột ở 1280 × 720, đánh dấu con trỏ trong bảng và ẩn HUD sau khi chọn. Điều khiển góc nhìn xuống nhẹ trong lúc ghi. Mô phỏng tiến từng khung 1/30 giây, âm thanh môi trường được dựng lại từ mã âm thanh của game theo cùng đồng hồ. Không điều khiển tay, hạt hay tư thế Bug từ công cụ ghi.

Chỉ kiểm luồng cho ăn theo yêu cầu. Không chạy toàn bộ unit, E2E, QA diện rộng, build phát hành hoặc benchmark. Chưa kiểm thiết bị thật. Tốc độ phát của clip không phải số đo FPS.

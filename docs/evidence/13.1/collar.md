# 13.1 · Chuông vòng cổ của Bug

[Nghe Bug chạy từ hiên vào cabin và nhảy lên đệm, 8,8 giây](collar.mp4) · [PR #47](https://github.com/longnv99/slow-life-farm/pull/47) · Từ `16864c0`

## Cách chuông phản ứng với chuyển động

- **Đi bộ.** Tích lũy 4,6–7,09 m đi bộ cho mỗi tiếng nhỏ. Đứng yên, xoay tại chỗ hoặc bị chặn đều không cộng quãng đường.
- **Chạy.** Sau 0,32 m chạy đầu tiên, các tiếng cách nhau khoảng 1,62–2,03 m khi chạy liên tục. Có ít nhất 0,52 giây nghỉ giữa các tiếng trên mặt đất. Hai âm đơn xen với một âm đôi và cao độ thay đổi nhẹ.
- **Nhảy lên hoặc xuống.** Lúc bật chân phát một tiếng đôi. Lúc chạm đệm hoặc chạm sàn có thêm một tiếng nhỏ hơn. Đồng bộ với lúc bắt đầu và kết thúc pha bay ở 15% và 85% cú nhảy.
- **Vị trí.** Âm thanh lệch trái phải theo hướng nhìn và nhỏ dần đến im hẳn ở 6 m. Trong nhà dùng kênh hiệu ứng. Ngoài hiên, chuông còn chịu ảnh hưởng của cửa và vị trí người nghe.

[Trình phát](../../../src/audio/catBell.ts) dùng một [MP3 mono](../../../src/audio/ginger-bell.mp3) dài 1,32 giây, 11.180 byte. Tải khi Bug ở gần và hiệu ứng đang bật. Tái sử dụng bộ đệm trong phiên âm thanh. Khi tắt tiếng, tạm dừng hoặc rời tầm nghe, dừng âm hiện tại và bỏ qua quãng đường đã đi trong khoảng đó.

## Kiểm thử có lọc

Phiên `bell47` dùng `npm run test:targeted -- --session bell47 --workers 1 --suite tests/unit/cat-interaction.test.ts --name '<bộ lọc>' --reason '<lý do>'`. Đạt 6/6 ca qua 3 lượt. ESLint và kiểm tra kiểu TypeScript theo tệp đạt trên 4 tệp TS/TSX thay đổi.

| Bộ lọc | Lượt | Đạt |
|---|---|---:|
| `13.1 collar` · Đi và chạy ở 20/60 Hz, nhảy hai chiều, vị trí, ngắt tiếng và bộ đệm | `pnH5gi` | 4 |
| `13.1 hotfix audio keeps cabin purr` · Kênh hiệu ứng trong và ngoài cabin | `ClPiBh` | 1 |
| `13.1 meal audio stops on mute` · Đường tắt hiệu ứng dùng chung | `SVG8UV` | 1 |

## Đối chiếu trong game

Chromium giả lập chạm ngang 844 × 390, Low, WebGL phần mềm. Đặt Bug đã nhận nuôi cạnh đèn hiên, mở cửa và chạm **Gọi mèo**, sau đó ngồi ghế cửa sổ. Ghi lệnh phát trên đúng bộ đệm chuông. Đồng hồ mô phỏng tiến từng khung 1/30 giây, chỉ vẽ một số khung để kiểm tra hình ảnh.

| Hoạt động | Số lần phát | Mốc quan sát |
|---|---:|---|
| Chạy đến ghế | 5 | Quãng đường tích lũy 1,346 · 3,008 · 4,038 · 5,620 · 7,282 m |
| Bật chân và chạm đệm | 2 | 17,1% và 85,5% cú nhảy |
| Ngồi, nhào đệm, cuộn tròn và ngủ | 0 | Không phát thêm sau khi lên đệm |

Clip dùng lại hình ảnh trong game từ lần quay gọi Bug của PR #47. Dựng lại âm bằng `FarmAudio` và `OfflineAudioContext` với vị trí, góc nhìn và đồng hồ đã ghi. Tính quãng đi trên mặt đất từ chênh lệch vị trí giữa các khung, bỏ qua đoạn bay. Hai tiếng lúc nhảy ở giây 6,17 và 6,70. Đã nghe lại bản phối trong tiếng mưa ở mức tổng 80, môi trường 75, hiệu ứng 70. Không có mẫu vượt ngưỡng trong bản phối.

Chỉ kiểm chuông và đường âm thanh liên quan theo yêu cầu. Không chạy bộ kiểm thử đầy đủ, QA diện rộng, build phát hành hay benchmark. Chưa xác minh âm lượng trên loa và tai nghe điện thoại thật.

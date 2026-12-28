# D152 · 11.6A · UI Polish & Weather Hotfix

Xuất phát từ main `32a6b88` sau PR #32. Đối chiếu 7 ảnh trong Slow-Life-11.6A-UI-Weather.zip. Chỉ kiểm sáu nhóm theo yêu cầu chủ dự án, kể cả bước D.

## Nguyên nhân và xử lý

App đặt WeatherService ở trạng thái không hoạt động tại menu và khi tạm dừng. Callback định vị trước đây chỉ gọi update, nên điều kiện active chặn request. Nhấn lần nữa bị chặn vì đã ở local. Nay sau khi có tọa độ, lấy một mẫu hoặc dùng lại mẫu cùng vùng còn hạn 15 phút. Có thể thử lại sau lỗi. Không bật lịch thăm dò khi dừng. Vùng làm tròn 0,1° chỉ trong RAM, tách cache Đà Lạt. Giữ timeout 8 giây, hủy phản hồi cũ, chỉ hiển thị Live sau dữ liệu hợp lệ.

## Phạm vi

Chromium Cloud với SwiftShader. Geolocation, đồng hồ và Open-Meteo giả lập. Không dùng GPS hay dữ liệu cá nhân thật. Không chạy full QA, D108 diện rộng, changed, final, toàn bộ unit/E2E hay benchmark. Chưa kiểm máy thật, trình duyệt khác, giao diện quyền hệ điều hành, tương phản cao và mạng thực. Giữ nguyên pending và kết quả lịch sử D149–D151.

## Kết quả targeted

Lệnh chung `npm run test:targeted -- --session weather116a --workers 1 --suite <tệp> --name "<lọc>" --reason "<phạm vi>"`. Với browser thêm `--review`. Kết quả dưới đây là các ca trực tiếp, runner ghi diagnostic hoặc partial, không phải full PASS.

| Tệp và lọc | Kết quả | Nội dung |
|---|---|---|
| tests/unit/weather.test.ts · 11.6A | 5 qua, 7 ngoài bộ lọc · 5vzdPP | Xin quyền, định vị, hủy khi đổi chế độ, cache, không polling lúc dừng, API thiếu, HTTP không an toàn, từ chối, timeout, offline, 503 và thử lại |
| tests/browser/weather.spec.ts · 11.6A 1366 | 1 qua · h3oC85 | 1366×768, Space, lấy dự báo tại menu rồi dùng cache cùng vùng trong Pause |
| Cùng tệp · 11.6A 844 và 11.6A 390 | 1 qua mỗi lượt · gBHG8H, ORCgb7 | 844×390 chạm và 390×844 click, ẩn phím, đổi vùng khi pause lấy mẫu mới, farmClock không đổi |
| Cùng tệp · 11.6A German | 1 qua · vlYuDp | Chuỗi dài và 1.234.567 Münzen ở ba kích thước. Sau đó tách kiểm tra thông báo khỏi HUD để kiểm lại riêng |
| Cùng tệp · 11.6A settings | 1 qua · DK5ani | Đo 6 px, cuộn chuột, Space bật/tắt, viền focus theo rãnh 28 px trong nút ít nhất 44 px, nhãn tiếng Việt và 3 xu dọc |
| Cùng tệp · 11.6A location status | 2 qua · u2oFyR | Kiểm riêng phản hồi Live tiếng Việt và từ chối tiếng Đức sau chỉnh cách xưng hô và giữ vùng chạm liên kết ở cả ba kích thước |

Ba lượt đầu trên Chromium đều kiểm đủ thẻ có dữ liệu ở Vườn, Đàn, Cá, Bếp và biên phần tử con. Ảnh 01 lấy từ video ban đầu 7ElMlu. Lượt đó dừng vì đo sau khi hoạt cảnh đã hết. Lượt kiểm đầu vào dùng cách VA-08C giữ khung hình lúc nút hiện trên SwiftShader, không đổi thời lượng game. Bộ lọc unit đầu clSHcz dùng dấu | bị hiểu theo nghĩa đen, chọn 0 ca. Lượt rzUMTw dừng ở liên kết tài liệu chưa có đích. Cả hai được sửa trước các lượt có kết quả trên.

## Đối chiếu ảnh sau sửa

| Ảnh gốc | Ảnh sau sửa |
|---|---|
| 01 | [Phím Space](01-space.webp) |
| 02 | [HUD](02-hud.webp) · [Đơn vị dài](de-hud.webp) · [3 xu](390-hud.webp) |
| 03 | [Túi](03-bag.webp) · [Ngang](844-bag.webp) · [Dọc](390-bag.webp) |
| 04 | [Kỷ lục Cá](04-fish.webp) · [Ngang](844-fish.webp) · [Dọc](390-fish.webp) |
| 05 | [Đàn](05-herd.webp) · [Ngang](844-herd.webp) · [Dọc](390-herd.webp) · [Vườn](844-garden.webp) · [Bếp](390-kitchen.webp) |
| 06 | [Cài đặt](06-settings.webp) · [Dọc](390-settings.webp) |
| 07 | [Menu](07-menu.webp) · [Dọc](390-menu.webp) · [Từ chối](de-denied.webp) · [Cache](07-cache.webp) · [Pause ngang](844-paused.webp) · [Pause dọc](390-paused.webp) |

Ảnh Pause và cache ghi trong các lượt kiểm luồng trước khi khôi phục chiều cao liên kết riêng tư. Ảnh menu và từ chối là lượt kiểm cuối. Chromium headless có thể ẩn thanh cuộn trong ảnh. Phép đo CSS và cuộn chuột ở Cài đặt kiểm riêng hành vi này, chưa xác minh kéo thanh trên hệ điều hành thật.

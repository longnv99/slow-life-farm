# 11.7 · Góc cửa sổ và radio

[Điều khiển và thêm nhạc](../../../phases/11.7-lakeside.md) · [Ảnh thực tế](review.html) · [Font](fonts.json)

Nhánh `codex/11-7-lakeside-relaxation`, phiên `lake117`. Bắt đầu từ `0cc448c`. Sau khi Cloud kết nối lại, rebase lên `25c973952dfb347735dc06bd50aa930726371ec3` của main. Đã giữ thay đổi 11.6B ở Lake và batch. Không sửa runner hay ngưỡng, không chạy full QA, D108 diện rộng, changed, final, delta, toàn bộ unit/E2E hoặc benchmark. Giữ hàng đợi và các mục chưa xác minh D149–D153.

## So với ba prototype

Ảnh từ App, PlayRequest và renderer thật trong bản Vite cục bộ. Trang chụp riêng đặt người chơi ở cửa sổ, bỏ qua cảnh thức dậy và dùng bộ thời tiết có sẵn. Không đưa trang này vào bản phát hành. Chromium Cloud dùng WebGL phần mềm Mesa llvmpipe. Ảnh V4 chụp trước rebase, V1, V5 và V6 sau rebase. Không dùng ảnh trong ZIP làm nền.

- [01 · Cửa sổ](01-window-radio.webp) chụp lúc 18 giờ 05, V4, Medium, 1366 × 768. Đứng tại x = −1,34, z = 4,26, yaw = 0, pitch = −0,244. Giữ khoảng nệm giữa. Khăn và hai gối ở trái. Gỗ, loa dệt, kim, núm đồng và đèn là hình học 3D ở đầu phải cùng tách và đĩa.
- [02 · Mưa](02-seated-rain.webp) và [khi ẩn HUD](02-quiet.webp) chụp từ ghế lúc 14 giờ, V5, Medium, 1366 × 768. Lần đầu cắt mất mặt dò đài và nút che tách. Đã lùi điểm nhìn, chỉnh độ cao và chuyển hai hành động lên góc phải. Tâm kính thoáng. Hồ nhìn qua hiên và lối xuống bến hiện có, nên phần mặt nước nhỏ hơn trong mẫu.
- [03 · Bảng nhạc](03-player.webp) giữ cảnh V5 sau lớp kính mờ. Tên bài là dữ liệu thử. Hai nguồn WAV 30 giây dùng lại giữa các hàng. Khi thiếu bìa, tất cả dùng cùng ảnh hồ. Kiểm tra riêng với 16 mục, bìa lỗi và tệp hỏng trên Chromium.
- [Bình minh](dawn.webp) dùng sương V1. [Đêm](night.webp) dùng V6, Low và giảm chuyển động, Chromium cảm ứng giả lập. Ảnh [ngang](mobile-wide.webp) và [dọc](mobile-tall.webp) chụp khi đổi hướng cùng bảng chơi nhạc. Đèn hiên, đèn bến, lửa và tiếng mưa dùng trạng thái game. Low và nhập cảm ứng giảm mật độ giọt và bỏ trượt. Tùy chọn giảm hiệu ứng thiên nhiên cũng bỏ trượt.
- [Nhấp trà](sip.webp) chụp ở V5 sau khi phát bài thử, đóng bảng, đợi ẩn HUD và dùng phím đầu để hiện lại. Khi đứng dậy, đồng hồ nông trại trong bộ nhớ đã tăng từ 0 lên 5. Từ vị trí chụp z = 4,26, đi ngang gặp ghế bên lò tại x ≈ 0,60.
- [Ra hiên](porch.webp) là lượt riêng sau rebase, V5 Low, 720 × 400. Từ ghế, chọn bài thứ hai, đóng bảng, uống trà, đứng dậy, bước lên lối đi z ≈ 4,18 rồi đi sang phải, mở cửa bằng E và đi ra bằng W. Khi mặt đất là `porch`, HUD và hotbar đã trở lại, còn đúng một nguồn Web Audio, bản thử vẫn phát ở giây 27,82 và `farmClock` trong bộ nhớ tăng từ 0 lên 7. Trang chụp bắt đầu ở cửa sổ. Kết quả này không thay thế ca đi liên tục từ giường và đọc IndexedDB bên dưới.

## QA chọn lọc

Lệnh cho từng dòng là `npm run test:targeted -- --session lake117 --workers 1 --suite <tệp> --name "<lọc>"`. Ghi lý do sửa và kiểm lại bằng `--reason`. Riêng xObG9J thêm `--review`. Runner dùng Chromium Cloud với SwiftShader. Các lượt trước rebase là bằng chứng theo thời điểm, không coi là kết quả của bản sau rebase.

| Tệp | Bộ lọc | Lượt và kết quả |
|---|---|---|
| tests/unit/lakeside.test.ts | 11.7 | 2JMi4m qua 9 ca. JO5uE7 sau chỉnh camera qua lại 9 ca, ca mới đi thẳng vướng sofa. Bao gồm JSON, tua, đổi bài, lặp, ngẫu nhiên, lỗi, hẹn 15/30/60 phút với đồng hồ giả lập, hủy, mute, ID, dọn tài nguyên, hướng, cửa, hai phía ghế, ghế thường, trà và đèn. |
| tests/unit/lakeside.test.ts | 11.7 walk | VDsZvU qua 1 ca sau khi đi lối giữa x = 0. Dùng move, Interaction, FarmSession và vật cản thật theo tick. Từ giường đến ghế rồi ra hiên, game clock tăng và còn một nguồn audio mô phỏng. |
| tests/browser/lakeside.spec.ts | 11.7 panel | yTmnpE qua ca player. NtuMWb qua lại player và phát hiện 2 nút Phát khi đang mở bảng. Đã bỏ nút Phát của mini trong khi bảng mở. Thử hai WAV PCM qua HTTP Range, xác minh currentTime, một MediaElementAudioSourceNode, đo tín hiệu tại master qua AnalyserNode trước, trong và sau mute. Kiểm playlist trống, lỗi, nhớ ID và âm lượng, không tự phát khi tải lại. Kiểm phạm vi nút tại 844 × 390, 390 × 844, 360 × 640, 740 × 360. |
| tests/browser/lakeside.spec.ts | Mouse Look releases | jsQgjN sau rebase qua 1 ca. Nhả khóa chuột, Esc trả focus, giữ HUD khi dùng phím, tự ẩn sau thao tác chạm, phím đầu chỉ đánh thức, nhấp trà và đứng dậy độc lập. |
| tests/unit/fixtures.test.ts | VA-08A H05 | Lvtf9L sau rebase qua 7 ca ghế, góc nhìn và lối ra. |
| tests/unit/i18n.test.ts | every catalogue | fEunvh sau rebase qua 1 ca đối chiếu khóa và chuỗi. Ba bộ font CJK thêm 10 ký tự và giữ nguyên cmap cũ. |
| tests/browser/lakeside.spec.ts | 11.7 rainy | xObG9J FAIL trong hành trình từ giường, hết 360 giây. Sau rebase, sửa đường đi, dùng đúng một nút Phát và theo dõi nút trà kể cả lúc HUD ẩn. DdH4cK FAIL do hết 360 giây lúc xác nhận cửa. Đã đi tới ghế, ngồi, đổi bài, tua, đóng và mở lại, ẩn và hiện HUD, nhấp trà, đứng dậy và thấy lại hotbar. Ảnh chụp trạng thái DOM khi dừng có chữ “Mở · Cửa nhà”. Ca này chưa thực hiện xong đoạn qua cửa, kiểm nguồn cuối và đọc đồng hồ từ IndexedDB. |

### Lịch sử và giới hạn

HAIDXk qua 7 ca H05 trong Vitest nhưng runner không chấp nhận vì đầu vào hoặc dist thay đổi. vkVgHP không mở được preview do khóa Vite của tiến trình đã dừng. dpTI8Q không tua được quá 0,3 giây khi máy chủ thử không hỗ trợ Range. Sau đó fixture trả HTTP 206 và kiểm trực tiếp currentTime. 1Zv7PS dừng do thiếu trang evidence liên kết từ hướng dẫn, đã tạo trước lượt kế tiếp. Phiên chụp cũ dừng sau 120 giây chờ khung nhấp trà.

Không suy ra chất lượng nghe hoặc hiệu năng phần cứng từ Web Audio và Chromium Cloud. Chưa kiểm playlist chính thức, âm thanh trên loa và tai nghe thật, thiết bị di động thật hay từng câu ở mọi kích cỡ. Giữ yêu cầu kiểm lại liền mạch trên GPU với cùng bộ lọc và ngưỡng. Development và Release PARTIAL.

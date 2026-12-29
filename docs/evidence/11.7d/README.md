# 11.7D · Radio nhìn từ lối đi và ghế cửa sổ

29/12/2026 · `feat/11-7d-radio-music` từ `main` tại `b680f25` sau PR #39 · Phiên `radio117d` · H05, H07

**Chốt 14 bài** · [Nén 12 MP3, kiểm tra phát nhạc và dung lượng](compression.md). Bản dựng còn 68,72 MB, không thêm `fma-006`.

**Điều khiển trong game** · [Ảnh trước và sau khi bỏ viền focus, kiểm tra bàn phím và cảm ứng](focus.md).

**Bìa cho danh sách hiện tại** · [14 minh họa, ảnh trên desktop và điện thoại ngang, QA khi chọn bài](covers.md).

**Cập nhật sau khi đăng nhập FMA** · [14 bài đã nhập và kiểm trên bản dựng](music.md). Các kết quả dưới đây ghi nhận lần kiểm hướng máy tại `8d5b81c`, trước khi thêm nhạc.

## Hướng máy

Góc Y của radio đổi từ −1,68 sang −1,24 rad, xoay 25,21° về phía lối đi. Thân máy, loa, núm, đèn, vùng chọn và khung ngắm cùng dùng [góc cố định](../../../src/world/cabin.ts). [Bóng tiếp xúc](../../../src/render/interior.ts) dùng phép xoay ngược để tính khoảng cách theo hai trục của máy. Hệ số được tính khi thiết lập vật liệu. Không thêm lượt vẽ hoặc texture.

Từ kích thước vỏ 0,64 × 0,254 m và tỷ lệ 0,84, góc vỏ gần nhất cách mép trong khay 4,61 cm. Chân máy cách mép trong ít nhất 11,02 cm, đã tính bán kính chân. Đáy chân vẫn ở cao độ 0,704 m. Vị trí, kích thước, ghế, khay, tách, camera và thao tác giữ nguyên.

## Ảnh từ bản production

| Màn hình | Đứng chính diện ghế | Ngồi bên trái và nhìn radio |
|---|---|---|
| Desktop 1366 × 768 | ![Từ lối đi trên máy tính](desktop-front.webp) | ![Từ đệm trái trên máy tính](desktop-seated.webp) |
| Cảm ứng ngang 844 × 390 | ![Từ lối đi trên điện thoại ngang](landscape-front.webp) | ![Từ đệm trái trên điện thoại ngang](landscape-seated.webp) |

- Từ lối đi có thể thấy lưới loa, hai núm và hông gỗ. Khi ngồi, mặt số và loa nằm trọn trong khung. So với [lối đi](../11.7b/landscape-approach.webp) và [góc ngồi](../11.7b/landscape-radio.webp) của 11.7B. Vị trí đứng của ảnh cũ lệch trái, chỉ dùng để tham khảo.
- Khung ngắm nhận riêng [radio](desktop-focus.webp), [tách trà](desktop-tea.webp) và ghế. Không đổi UI, camera, cách xử lý xoay màn hình, logic phát nhạc, gameplay hoặc save.

## QA targeted

Chỉ chạy T1/P0 cho phần thay đổi theo yêu cầu. Mỗi dòng dùng `npm run test:targeted -- --session radio117d --workers 1 --suite <tệp> --name "<lọc>" --reason "<mục tiêu>"`. Không chạy full, changed, final, delta hoặc benchmark.

| Tệp | Lọc | Lượt | Kết quả | Thời gian CLI |
|---|---|---|---|---|
| `tests/unit/lakeside.test.ts` | `11.7 standing targets` | `MlDMwh` | FAIL ở kiểm tra đầu vào sau 2 ca Vitest đạt | 1,77 s |
| `tests/unit/lakeside.test.ts` | `11.7 tea` | `XEXJxl` | 2 PASS | 2,05 s |
| `tests/unit/lakeside.test.ts` | `11.7 standing targets` | `tZ4JM3` | 2 PASS | 1,74 s |
| `tests/unit/lakeside.test.ts` | `11.7 window lens keeps case` | `hkw0oZ` | 4 PASS | 1,41 s |
| `tests/browser/lakeside.spec.ts` | `11.7 first radio focus` | `crJCIi` | 1 PASS · Chromium Mesa | 47,35 s |

Vitest tạo `node_modules/.vite` và `.vite-temp` ở lượt đầu. Mốc sửa thư mục `node_modules` thuộc đầu vào runner. Sau khi cache ổn định, chỉ chạy lại nhóm bị ảnh hưởng với `--reason "Verify unchanged sources after Vitest created node_modules/.vite on MlDMwh"`. Tổng 8 ca unit đạt, không đếm trùng.

- Kiểm hướng mặt máy từ lối đi và đệm trái, vỏ trong lòng khay, góc đèn và vùng chọn. Từ phía cửa chọn riêng radio, tách và ghế.
- Chiếu các góc vỏ, núm và tách ở FOV 65°, 70°, 90° trên 1366 × 768, 844 × 390, 390 × 844 và 360 × 800.
- Trong lúc nhấc và trả trà, kiểm 37 thời điểm ở mỗi tổ hợp 5 góc quay và 4 góc cúi. Tâm tách cách hình chữ nhật bao máy và núm trên mặt khay hơn 14 cm, đủ chỗ cho cả quai.

### Kiểm trên bản dựng

Chromium 156.0.8078.79, Playwright 1.66.0, V5 mưa, Low. Dùng `--suite tests/browser/lakeside.spec.ts --name "11.7D tray" --review` với kịch bản chụp tạm, chạy tuần tự. Đi từ giường ra ghế bằng điều khiển trong game. Đứng gần x = −1,43 m, ngắm tâm ghế rồi radio, mở và đóng bảng, ngắm tách và ngồi ở đệm trống. Kéo chuột hoặc vuốt 319 px sang phải, 90 px xuống, chọn Uống trà và chờ đặt tách lại. Góc ngồi sau khi kéo trên cả hai khung là yaw −1,6464 và pitch −0,425 rad. Kiểm bằng ảnh và clip, không dùng lượt `--review` để đóng gate.

- `qVHQ9e` · SwiftShader, 713,29 s cho CLI. Playwright hoàn thành kịch bản cảm ứng ngang trong 339,15 s. Đã xem các khung hình lúc [nhấp trà](landscape-sip.webp), nhấc tách và đặt lại, tách đi phía trước máy. Bốn ảnh chính, ảnh chọn vật và ảnh trà ngang lấy từ lượt này. Desktop đã ghi được góc đứng và ngồi, sau đó FAIL khi chụp lúc uống trà do hết 360 s. Runner giữ mobile UNVERIFIED vì đây là lượt review.
- `PWrJP2` · Chỉ kiểm lại `11.7D tray desktop` với Mesa. FAIL sau 4,58 s trước khi chạy Playwright do khóa Vite từ lượt trước. Đã kiểm PID 3416 ở trạng thái defunct và cổng 4173 trống, rồi chuyển khóa cũ vào log của `qVHQ9e`.
- `T6q79J` · Vẫn chỉ chọn `11.7D tray desktop` với `--review` và giới hạn 360 s. Mesa llvmpipe, WebGL 2, `hardware: false`, cùng bản dựng. Playwright đã hoàn thành trong 110,70 s. [Ảnh nhấc tách trên desktop](desktop-sip.webp) và clip cho thấy tách ở phía trước máy, sau đó trở lại đĩa. Runner `--review` trả mã 2, UNVERIFIED, tổng 117,56 s. Dùng Chromium hệ thống với `EGL_PLATFORM=surfaceless`, `LIBGL_ALWAYS_SOFTWARE=1`, `--use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist` cho cả probe và trình duyệt. Giữ nguyên cấu hình dự án.
- `crJCIi` · Sau khi gỡ kịch bản chụp tạm, ca Chromium của dự án kiểm hai lần ngắm radio và mở bảng. Cả hai lần ngắm đều không phát sinh biên dịch shader, tạo texture hay yêu cầu playlist mới. Ca này dùng playlist rỗng giả lập để đếm yêu cầu.

### Nhạc trước khi đăng nhập FMA

Cả [15 mục trong manifest](../../ASSET_MANIFEST.md) có ID và URL nguồn riêng biệt. Đường tải chính thức đều yêu cầu đăng nhập. Không thêm bài, 0 byte MP3. Bản dựng và nguồn có cùng `/music/playlist.json` rỗng. Trên hai màn hình, game mở bảng trống và chỉ yêu cầu JSON trong `/music/`. Không giả lập phản hồi trong lượt chụp.

**UNVERIFIED** với playlist có nhạc. Chưa có MP3 để kiểm giải mã, thời lượng, nội dung trùng, MIME, Range 206, phát, tua, chuyển bài hoặc số tệp tải trước. Khi có bản tải chính thức và bằng chứng CC0 cho cả hai quyền, kiểm lại từng ID theo thứ tự từ `fma-001` trên build có nhạc và xác minh tệp đã push.

## Nghiệm thu tại bước xoay radio

**Development Acceptance** · Đủ bằng chứng để duyệt riêng phần xoay và bóng trên Cloud. Khi chụp chưa nhập nhạc. Xem [danh sách đã chốt](compression.md). Không thay đổi phạm vi 11.7C.

**Release Acceptance** · PARTIAL. Chưa xác minh cảm ứng, hiệu năng GPU và âm thanh trên thiết bị thật. Giữ các tồn đọng và điều kiện phát hành trước đó.

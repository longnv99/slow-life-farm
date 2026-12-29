# 11.7C · Chuyển hướng trên điện thoại

[Video trong game, 21 giây](rotation.mp4) · [Xem cả bộ ảnh và video tại máy](review.html) · [Yêu cầu](../../../phases/11.7C-landscape.md) · [D159](../../DECISIONS.md#d159) · [Chuẩn QA](../../QUALITY_ASSURANCE.md#mobile-landscape)

**Development Acceptance** · Targeted T1/P0 từ `main` tại `b680f25` (PR #39), phiên `rotate117c`. Chỉ xét chức năng chờ xoay và khôi phục. Không thay đổi luật chơi, dữ liệu lưu, giá vật phẩm hoặc thông số camera.

**Release Acceptance** · PARTIAL. Android Chrome và iOS Safari trên máy thật vẫn UNVERIFIED. Trước phát hành cần thử thanh trình duyệt, vùng khuyết, đổi chiều liên tục khi giữ ngón, focus trong hộp thoại và quyền tự phát tiếp âm thanh. Dừng phát hành nếu gặp mất tiến trình hoặc ghi thưởng lặp. Không thay đổi trạng thái các gate cũ.

## Bằng chứng

| Khi mở dọc | Đang kéo ở hiên nhà | Đang ngồi bên cửa sổ |
|---|---|---|
| ![Mở dọc](launch.webp) | ![Chờ xoay ở hiên nhà](porch-portrait.webp) | ![Chờ xoay khi đang ngồi](portrait.webp) |

| Trước khi xoay | Quay về ngang |
|---|---|
| ![Hiên nhà](porch-before.webp) | ![Cùng góc nhìn ở hiên](porch-after.webp) |
| ![Ngồi khi trời mưa](seat-before.webp) | ![Vẫn ngồi cùng vị trí](seat-after.webp) |

Ảnh WebP từ game chạy trên bản build production. Ở ghế cửa sổ, các nút đã tự ẩn trước khi xoay. Ảnh sau chụp khi nhấn Tab để hiện lại các nút. Video ghi trực tiếp bằng Playwright ở hiên nhà, trích liên tục từ giây 34,8 đến 55,8 của lượt `CiwG8c`. Khung 720×400 chuyển sang 390×844 lúc 7,84 giây và về ngang lúc 10,64 giây trong clip. Ngón tay nhả trong lúc chờ. Lần kéo mới đổi góc nhìn ở cuối clip. Giữ tốc độ 25 hình/giây, căn giữa trên nền tối thay viền xám của bộ ghi. H.264, 800×800, không tiếng. [Mã kiểm tra tệp](SHA256SUMS).

## Kiểm tra đúng phạm vi

Chromium 156.0.8078.79, Playwright 1.66.0 trên Cloud với WebGL2 SwiftShader, một worker. Mô phỏng cảm ứng và thay đổi kích thước màn hình. Radio dùng nguồn WAV thử cục bộ có hỗ trợ đọc từng đoạn. Không dùng bản nhạc từ bên ngoài.

Lệnh chung cho từng hàng bên dưới, thay hai giá trị trong ngoặc bằng tệp và bộ lọc tương ứng. Thời gian tính cả runner.

```sh
npm run test:targeted -- --session rotate117c --workers 1 --suite <tệp> --name "<bộ lọc>" --reason "<mục tiêu của lượt>"
```

| Tệp | Bộ lọc | Kết quả | Mục tiêu |
|---|---|---|---|
| `tests/browser/scene.spec.ts` | `11.7C` | 2 PASS · `8wFjVj` · 8,34 s | Mở dọc, chặn phím và chạm, giảm chuyển động, xoay lặp khi mở Cài đặt, trả focus, giữ document. Miễn trừ desktop rộng 390, tablet 600 và 768, cửa sổ 390 trên tablet 820. |
| `tests/browser/i18n.spec.ts` | `11.7C translations` | 1 PASS · `ljdSah` · 5,03 s | Hai dòng đúng theo 11 ngôn ngữ, vừa màn hình 320×568. |
| `tests/unit/fishing.test.ts` | `11.7C rotation` | 1 PASS · `yxlZ5X` · 1,40 s | Giữ lực câu đến khi nhấn lại, thả và hủy chủ động. |
| `tests/browser/fishing.spec.ts` | `11.7C casting` | 1 PASS · `DVF1Jh` · 91,61 s | Giữ Pause chủ động, ra bến câu, xoay lúc lấy lực, nhả tay phía sau lớp chờ, ném khi nhấn lại, xoay khi chờ cá và hủy câu. |
| `tests/browser/lakeside.spec.ts` | `11.7C portrait seat` | 1 PASS · `PomJEs` · 220,17 s | Tọa độ và góc nhìn ghế 11.7B, nhiều lần xoay, một canvas. Radio đang phát tiếp tục đúng điểm, radio đã dừng vẫn dừng. Một nguồn âm và giữ focus. |
| `tests/browser/controls.spec.ts` | `11.7C phone canvas` | 1 PASS · `vfP9KX` · 64,20 s | Không đổi kích thước bộ đệm WebGL, không nhận cú kéo cũ, phím tắt và Esc. Kéo lại được khi về ngang. |

`npm run test:report -- --session rotate117c` ghi 11 lượt trong 962,25 giây, gồm 6 lượt PASS với tổng 6 ca Chromium và 1 ca unit, 3 lượt FAIL ban đầu và 2 lượt UNVERIFIED để thu hình. Kiểm tra riêng trang xem lại ở chiều rộng 375 và 1024 px, đủ 7 ảnh và MP4 dài 21 giây.

Bốn hàng đầu chạy trước tinh chỉnh bộ đệm hình ảnh. Hai hàng cuối kiểm trực tiếp bản đã tinh chỉnh. Theo yêu cầu targeted-only, không chạy lại các luồng ngoài thay đổi, toàn bộ unit, E2E, changed/final/delta hay benchmark. Không suy kết quả cho toàn bộ Mobile V3.3 hoặc các phase khác.

## Tự kiểm và xử lý lỗi

- `J631oL` FAIL sau khi hai ca mở game qua Playwright. Vite tạo cache làm đổi dấu vết đầu vào. Chạy lại cùng hai ca khi cache ổn định ở `8wFjVj`.
- `1QreB9` FAIL ở bước hủy sau khi khôi phục do hai nút trùng tên. Giới hạn truy vấn trong HUD câu đang hoạt động. `DVF1Jh` qua cả bước hủy.
- `2mWJUm` FAIL khi thanh thao tác ghế tự ẩn trong lúc chụp. Dùng Tab để đưa focus trở lại trước khi mở radio. Hai lượt có thêm `--review` là `D2JAqk` (ghế) và `CiwG8c` (hiên nhà) qua Playwright nhưng runner ghi UNVERIFIED, exit 2. Chỉ dùng để xem hình và video.
- Video đầu có lúc nền chưa lấp đầy màn hình, sau đó bị phóng thoáng qua. Khi chờ xoay, giữ bộ đệm theo kích thước ngang gần nhất, chỉ cắt phần hiển thị của canvas cho vừa nền mờ. Kiểm lại bằng clip và ca giữ ngón ở hiên.
- ESLint trên các tệp TypeScript đã đổi đạt với `--max-warnings 0`. Đối chiếu TypeScript với base cho các tệp này và mã được nhập không có lỗi mới. Còn TS2345 tại `src/ui/Garden.tsx:256` trên cả hai bản, liên quan đến số trứng có thể là `undefined`. Giữ nguyên phần ngoài phạm vi này.

## Chi phí thay đổi

| Hạng mục | Trước | Sau |
|---|---|---|
| Khung hình | Canvas đổi kích thước theo viewport | Giữ canvas và camera khi xoay dọc trên điện thoại. Ngừng mô phỏng và chỉ vẽ khi cần. |
| Giao diện | Chơi được ở tư thế dọc | Một hộp thoại, hình SVG nội tuyến, nền mờ và chuyển động CSS có chế độ tĩnh. Không thêm thư viện. |
| Ba phông chữ con | 261.708 byte | 262.088 byte, thêm 4 ký tự. [Nguồn, phiên bản và SHA-256](fonts.json). |

Ảnh và clip nằm ngoài bản game. P0 không đo FPS hay suy ra hiệu năng thiết bị từ SwiftShader.

# 11.7F · The Last Tram và hai nút trên màn hình chính

[Clip 10 giây có âm thanh](mobile.mp4) · [Quyết định D161](../../DECISIONS.md#d161) · [Nguồn âm thanh](../../ASSET_MANIFEST.md)

Chạm nốt nhạc để phát, chạm biểu tượng sóng âm màu vàng để tạm dừng. Clip ghi hình và âm thanh từ đầu ra của game ở 844 × 390. Khi đổi từ tiếng Việt sang tiếng Anh, nhạc vẫn phát.

| Màn hình | Trước | Sau |
|---|---|---|
| Điện thoại ngang 844 × 390 | ![Nút ngôn ngữ cũ](mobile-before.webp) | ![Hai nút khi nhạc đang phát](mobile-playing.webp) |
| Desktop 1366 × 768 | ![Menu cũ](desktop-before.webp) | ![Hai nút khi nhạc tắt](desktop-after.webp) |

[Điện thoại ngang 480 × 320](narrow-after.webp) · Kiểm thêm ở 568 × 320. Trên cả ba kích thước điện thoại, mỗi nút có mặt tròn 38 px trong vùng chạm 44 × 44 px. Hai vùng chạm cách nhau 4 px. Ảnh từ bản production V2 chưa có bản lưu, DPR 1.

## QA theo phạm vi thay đổi

Base `c4edab0` sau PR #42. Kiểm T1/P0 trên Chromium 143.0.7499.0, Playwright 1.66.0 và SwiftShader. Dùng Chromium headless có WebGL2 và MP3 thay cho bản tải mặc định bị lỗi. Chỉ chạy các ca dưới đây với một worker, không chạy toàn bộ suite hoặc benchmark.

```sh
npm run test:targeted -- --session tram11f --workers 1 --suite tests/browser/menu-music.spec.ts --name "11.7F playback"
npm run test:targeted -- --session tram11f --workers 1 --suite tests/browser/menu-music.spec.ts --name "11.7F recovery"
npm run test:targeted -- --session tram11f --workers 1 --suite tests/browser/i18n.spec.ts --name "switch all languages"
npm run test:targeted -- --session tram11f --workers 1 --suite tests/browser/scene.spec.ts --name "11.7E"
```

| Phạm vi | Kết quả | Kiểm tra |
|---|---|---|
| Phát nhạc | 2 PASS | Chưa chạm chưa tải, đo tín hiệu trên âm lượng Tổng, tắt tiếng, lặp, đọc thư, hủy Chơi mới, vào game, nút cảm ứng, ẩn trang và xoay dọc |
| Khôi phục | 2 PASS | Lỗi giải mã và thử lại, dừng từ bên ngoài, nhấn nhanh hai lần, lỗi ghi bản lưu đầu tiên |
| Ngôn ngữ | 2 PASS | Đổi mọi ngôn ngữ ở 1280 và 844 px, nhãn truy cập, trả focus và lưu lựa chọn |
| Thư | 2 PASS | Tab qua hai biểu tượng tới chữ ký, mở và đóng thư trên desktop và điện thoại ngang |

Lượt chọn cả bốn ca nhạc được runner hoãn trên máy dùng SwiftShader. Lượt lọc bằng dấu gạch đứng không chọn được ca do runner so khớp chuỗi nguyên văn. Hai lượt theo nhóm riêng dùng `--reason` để ghi lý do, chạy đủ bốn ca trên Chromium mô phỏng. Đã thao tác lại trên bản production sau cùng ở cả bốn kích thước, không thấy lỗi trang hoặc yêu cầu tới thư mục radio.

Build và ESLint các tệp thay đổi đạt. `tsc --noEmit` vẫn báo TS2345 tại `src/ui/Garden.tsx` dòng 256, cột 44. So sánh cùng cấu hình trên base cho đúng một lỗi giống hệt. Không thay đổi Garden.

## Chi phí trước và sau

| Chỉ số | Trước | Sau |
|---|---:|---:|
| Độ rộng cụm nút ở 844 × 390 | 294 px | 92 px |
| Độ rộng cụm nút ở 1366 × 768 | 306 px | 106 px |
| JavaScript đầu vào chưa gzip | 543.558 B | 546.278 B |
| CSS đầu vào chưa gzip | 173.130 B | 173.866 B |
| MP3 menu trong bản dựng | 0 B | 1.441.242 B |
| Yêu cầu MP3 menu trước khi bật | 0 | 0 |
| Thư viện mới | 0 | 0 |

Checkout cho QA chỉ lấy mã và tài nguyên cần dùng cho menu. Không tính tổng dung lượng dist hoặc thử phát 14 tệp radio. Giữ nguyên cả cây `public/music`. Ảnh và clip QA nằm ngoài dist.

**Development Acceptance** · Sẵn sàng review riêng cho màn hình chính. **Release Acceptance** · PARTIAL. Thiết bị Android và iOS thật cùng chất lượng điểm lặp khi nghe trên máy thật còn [UNVERIFIED](../../KNOWN_ISSUES.md).

# 11.7G · Thư gửi Zuly theo ngôn ngữ game

[D162](../../DECISIONS.md#d162) · [Nguồn phông và ký tự mới](fonts.json)

Chọn English ở 844 × 390

| Trước · Thân thư vẫn là tiếng Việt | Sau · Thân thư chuyển sang tiếng Anh |
|---|---|
| ![Trước khi dịch](before-844-en.webp) | ![Thư tiếng Anh](844-en.webp) |

[Tiếng Nhật](844-ja.webp) · [Tiếng Thái](844-th.webp) · [Tiếng Đức ở 480 × 320](480-de.webp) · [Tiếng Pháp trên desktop](1366-fr.webp)

Ba đoạn thư đổi ngay khi chọn ngôn ngữ. Lời đề tặng, lời chào, lời kết, con dấu và chữ ký giữ nguyên. Bản tiếng Việt dùng nguyên văn. Không thêm công tắc, dữ liệu lưu hoặc yêu cầu tới dịch vụ dịch thuật.

## Kiểm tra phần thay đổi

Base `ab7c574` sau PR #43. Playwright 1.66.0, Chromium headless 143.0.7499.0, SwiftShader, một worker. Các ảnh lấy từ bản production, DPR 1, giảm chuyển động.

```sh
npm run test:targeted -- --session zuly117g --workers 1 --suite tests/unit/i18n.test.ts --name "every catalogue has the same nonempty entries"
npm run test:targeted -- --session zuly117g --workers 1 --suite tests/browser/i18n.spec.ts --name "switch all languages"
npm run test:targeted -- --session zuly117g --workers 1 --suite tests/browser/scene.spec.ts --name "11.7E"
```

- Bảng dịch đạt 1/1. Cả mười tệp chỉ thêm ba mục. Bản tiếng Việt lấy trực tiếp từ mã nguồn.
- LANG-03 đạt 2/2 ở 1280 × 720 và 844 × 390. Mở thư sau mỗi lần đổi ngôn ngữ, đối chiếu cả ba đoạn, thuộc tính lang, phông, dấu Đà Lạt, lời kết, chữ ký và focus. Kiểm lại riêng hai ca sau khi cân dòng tiếng Nhật.
- 11.7E đạt 2/2. Kiểm nguyên văn tiếng Việt, mở và đóng thư bằng phím hoặc cảm ứng, xoay màn hình, giảm chuyển động và giữ nguyên bản lưu.
- Đối chiếu giao diện ở 844 × 390 và 480 × 320 với cả 11 ngôn ngữ. Không tràn ngang, không phải cuộn để thấy chữ ký. So sánh tập ký tự với bản gốc và kiểm phông thực tế trong Chromium. Kiểm lại tiếng Nhật ở cả hai cỡ và 1366 × 768 sau chỉnh dòng.

| Chi phí bản production | Trước | Sau |
|---|---:|---:|
| JS đầu vào, gồm bản tiếng Anh | 546.278 B | 546.764 B |
| CSS đầu vào | 173.866 B | 173.953 B |
| Tổng 9 tệp JSON ngôn ngữ | 493.028 B | 498.129 B |
| Tổng WOFF2 | 481.052 B | 484.192 B |

Build và ESLint tệp đã sửa đạt. Chạy `tsc --noEmit` vẫn còn TS2345 tại `src/ui/Garden.tsx` dòng 256 như trước PR. Chỉ kiểm phần thiệp và đổi ngôn ngữ, không chạy toàn bộ suite hay benchmark.

**Development Acceptance** · Sẵn sàng review phần thiệp. **Release Acceptance** · PARTIAL. Kiểm tra trên điện thoại thật còn [UNVERIFIED](../../KNOWN_ISSUES.md).

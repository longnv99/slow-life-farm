# Nhật ký cá · PR #56

[Giao diện cũ](../desktop-collection.webp) · [Chọn màn hình](../review.html) · [Quy tắc lưu](../../../FISHING.md)

| Bản dựng Vite, Chromium 156 | Danh sách | Sau khi chọn cá |
| --- | --- | --- |
| Desktop High 1280 × 720 | [9 loài](desktop-collection.webp) | [Biến thể và kỷ lục](desktop-detail.webp) |
| Mobile Low 844 × 390 | [6 loài mỗi màn hình](mobile-collection.webp) | [Chọn biến thể](mobile-detail.webp) |

Ảnh chụp trong cabin ban ngày ở V2, DPR 1, SwiftShader. Dùng save kiểm thử có 9 loài và 12 biến thể, đặt camera cạnh sofa rồi mở nhật ký bằng bộ điều khiển của game. Chọn cá và mở chi tiết bằng chuột hoặc cảm ứng mô phỏng. Bản đầu chia nhầm trang chi tiết thành các cột của danh sách. Đã tách bố cục, thu vây cao vào ô và cuộn phần vừa mở vào tầm nhìn.

## Kiểm tra theo yêu cầu

Từ `dd57a67`, T1/P0, phiên `fishbook`. Hai ca dịch và một ca trình duyệt đều PASS lần đầu. Static, typecheck, ESLint trên các tệp TypeScript thay đổi và build đều đạt. Vite vẫn cảnh báo kích thước chunk. Hai bản xem ảnh đã tải đủ 17 ảnh.

```sh
npm run test:targeted -- --session fishbook --workers 1 --suite tests/unit/i18n.test.ts --name "every catalogue"
npm run test:targeted -- --session fishbook --workers 1 --suite tests/unit/i18n.test.ts --name "Fishing Overhaul"
npm run test:targeted -- --session fishbook --workers 1 --suite tests/browser/fishing.spec.ts --name "Fish journal" --project chromium
npm run test:report -- --session fishbook
```

- Chromium 667 × 375 và 926 × 345 kiểm 29 loài, cá chép cũ chưa rõ dạng, ẩn dạng chưa bắt, hai kỷ lục thuộc hai cá thể khác nhau, 20 lượt gần nhất, đổi trang, chạm, Enter, Escape và khôi phục vị trí cuộn.
- Rà bố cục riêng với trang trống, đủ 30 loài và 90 dạng, tiếng Việt, Đức và Indonesia, gồm máy tính bảng 768 × 1024. Đã cập nhật điểm bấm và bộ chọn trong G05, 07D và 11.6A. Không chạy lại toàn bộ các hành trình này hoặc full regression.
- Giữ nguyên world v7 và bộ dựng hình. Chỉ tạo ô cho loài đã biết, dùng lại atlas hiện có. Không đo lại FPS khi thay giao diện tạm dừng. [Số đo tại sofa](../README.md) thuộc lượt triển khai bể. Chưa kiểm trên thiết bị thật.

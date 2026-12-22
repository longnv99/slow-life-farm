# Mobile V3.3 · Thẻ luống

[Trước và sau](review.html) · [Nút thao tác](../actions/review.html) · [Bộ mẫu](../review.html)

So với `fe7f962` trên nhánh `fix/mobile-ui-cozy-glass-v3-3`. Trước sửa, lề của thẻ cộng với khoảng trống trong vùng chạm khiến dấu đóng xa mép phải hơn mép trên. Dòng đầu và thân thẻ đều ghi độ ẩm. Chữ thân thẻ gần bằng tên cây.

Ở giao diện gọn, cả thẻ thao tác và thẻ chi tiết dùng lại cancelGold. Hình tròn 20 px cách hai mép 6 px tính cả viền. Vùng chạm 44 × 44 px nằm trọn trong thẻ. Giữ tên cây 13 px, độ ẩm ở đầu thẻ, tình trạng đất cạnh thông tin bón phân. Phần chi tiết dùng cùng dữ liệu và quy tắc tính đang có. Không đổi công cụ, điều kiện nhổ, thưởng, lưu hay renderer.

## Kiểm trực tiếp trên bản production

Chromium 156 giả lập cảm ứng, V2 Low, WebGL2 SwiftShader. Đi tới luống dâu trong bản lưu thử, chạm kính lúp, đổi kích thước khi đang xem. Đo theo CSS px. Ảnh trước dùng bằng chứng đã có. Ảnh sau là bản chụp mới.

| Màn hình | Khung chi tiết | Chữ chi tiết | Cách trên và phải | Cuộn thừa |
|---|---|---|---|---|
| 667 × 285 | 179,5 × 155,5 | 11 | 6 và 6 | 0 |
| 844 × 320 | 238,1 × 156,4 | 11,2 | 6 và 6 | 0 |
| 926 × 345 | 262 × 160 | 12 | 6 và 6 | 0 |
| 390 × 844 | 258 × 160 | 12 | 6 và 6 | 0 |

Ở 667 × 285, thẻ trước cao 164 px. Sau sửa, chạm vào giữa dấu × đóng thẻ chi tiết, mở lại, chạm dấu × đóng thẻ thao tác. Nút Nhổ cây và Quay lại vẫn 44 × 44 px. Cả bốn khung chỉ hiện một giá trị độ ẩm. Trường hợp nội dung dài hơn vẫn cuộn riêng. Chưa kiểm hết mọi loại cây. Thư viện ảnh tải đủ 8 ảnh và không tràn trang ở 390 px và 1440 px.

## Kiểm tự động

Session `mv33plot`, một worker. Bước C, 7 ca P10 của target.test.ts đạt. Bước D, T2 Standard, P1 garden, dự kiến 29 ca mới. Tệp CSS nén gzip tăng từ 22,98 lên 22,99 kB, JS đầu vào từ 142,68 lên 142,72 kB, Lake vẫn 371,94 kB. Không có asset hay vòng lặp mới. Chưa đo trên GPU thật.

```sh
npm run test:changed -- --session mv33plot --base fe7f962 --task fix --scope ui --route garden --workers 1
```

D kết thúc sau 1.640,69 giây, mã 1. Static, chiến lược 83/83, typecheck, lint, 302/302 unit và build đạt. Chromium thực thi 28 ca vì runner dừng nhóm đi bộ, 26 PASS gồm cả 5 ca UI, 2 FAIL. Còn 36 BLOCKED_ENVIRONMENT và 33 DEFERRED_HARDWARE. Hai ca PB-02 và P08 vẫn hết 12 giây tại walk trước thao tác chính. Không thay ngưỡng hoặc đổi phân loại.

**Development Acceptance · PARTIAL.** Có thể review giao diện. Giữ Draft, chưa đề nghị merge. Kiểm trước 8 ca ưu tiên trong [hàng đợi của bản sửa](hardware-mv33plot.json) trên Windows với GPU thật. Trường head là HEAD trước commit, source là checksum đầu vào đã kiểm.

**Release Acceptance · PARTIAL.** P1 garden, Safari iPhone, Chrome Android và các nghĩa vụ của lượt trước còn mở. Kiểm chữ, chạm góc khi xoay máy, toolbar và khả năng đọc ở mức chữ 200% trong Phase 11 hoặc trước phát hành.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.1/mobile-v33/plot/hardware-mv33plot.json test-results/hardware-mv33plot.json
npm run test:hardware -- --queue test-results/hardware-mv33plot.json --workers 1
```

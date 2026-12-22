# 10.1 · Các nút trên thẻ cây và khi câu cá

[Ảnh trước và sau](review.html) · [Bộ mẫu V3.3](../review.html) · [Kiểm tra gốc](../README.md)

Ngày 22/12/2026, nhánh `fix/mobile-ui-cozy-glass-v3-3`, bản đối chiếu `229f127`. Yêu cầu mới của chủ dự án thay nhãn trên nút ở 04, 05 và các thẻ liên quan. Dùng lại ảnh WebP của game. Không đổi logic, nguồn dữ liệu hay lệnh điều khiển. Các nút có tên truy cập tiếng Việt và vẫn hiện chữ trên desktop. Giữ nội dung câu hỏi, hậu quả nhổ cây, hướng dẫn và thông báo lỗi.

## Kiểm trên Vite production

Chromium 156 trên Linux, cảm ứng giả lập, ANGLE SwiftShader, V2 Low. Cùng kiểu bản lưu thử và cách đi đến luống, bến như lượt ban đầu. Chụp ảnh sau thao tác thực, kiểm tên truy cập, chữ hiển thị, ảnh đã tải, kích thước nút và tràn nội dung. Ảnh mới chụp với cần di chuyển ở bên trái. Ảnh luống trước đó đã đảo tay. Thời gian, trạng thái, độ căng và góc nhìn có thể khác.

| Trạng thái | Kết quả quan sát |
|---|---|
| Xem cây, 926 × 345 và 667 × 285 | Hai nút 44 × 44 px. Trên màn thấp, vùng thông tin tăng từ 60 lên 74 px, phần cuộn thừa trên luống dâu giảm từ 33 xuống 0 px. Chạm quay lại rồi mở lại được. |
| Xác nhận ở 667 × 285 | Hộp 410 × 203 px, hai vùng chạm 72 × 50 px. Mũi tên giữ cây dâu. Mở lại và chạm chậu cây có dấu × thì luống về Đã xới. |
| Câu ở 926 × 345 | Chờ và cá cắn đều 230 × 50 px. Bấm × trong thẻ trở về Idle, ném lại, chạm giữ cuộn dây chuyển từ Bite sang Reeling, gửi touchCancel. Hai loại nút có vùng chạm 44 × 44 px. Ảnh thu dây 230 × 74 px, trước đó 230 × 89 px. |
| Kết quả ở 926 × 345 và 390 × 844 | Từ hai bản lưu có cá chờ nhận. Kiểm giữ cá khi còn chỗ, mở kho khi túi đầy, xoay dọc, trở về và thả cá. Không dùng các lượt này để xác nhận trọn một lần bắt cá từ lúc quăng. |
| Desktop và khung hẹp | Bổ sung kiểm thử SAVE-01 chuyển qua 667 × 285 rồi về desktop ở hai trạng thái túi. Tên truy cập còn nguyên, ảnh ở màn hẹp và chữ trên desktop, cất đồ, tải lại và nhận đúng một cá. |

| Chi phí gzip theo Vite, kB | 229f127 | Sau chỉnh |
|---|---:|---:|
| CSS | 22,85 | 22,98 |
| JS đầu vào | 142,47 | 142,68 |
| Lake | 371,94 | 371,94 |

Không thêm tài nguyên, vòng vẽ hay phép đo mỗi khung. Cảnh báo kích thước chunk Lake vẫn có. Chưa đo FPS phần cứng.

## Kiểm tự động

- C · G02 G06 trong fishing.test.ts và SAVE-01 deposit trong inventory.spec.ts đều PASS ở lượt riêng. Dùng một worker, cùng session `mv33icons`. Kiểm thư viện ảnh qua HTTP cục bộ ở 390 px và 1500 px, ảnh tải đủ, không tràn trang, xem lớn và đóng được.
- D · T2 Extended, P1 garden, SwiftShader nên chưa đo P1. Kế hoạch 30 ca Chromium, không có ca trình duyệt dùng lại. Dùng lại bản build từ C.

```sh
npm run test:changed -- --session mv33icons --base 229f127 --task fix --scope ui,farm,fishing --perf P1 --route garden --workers 1
```

D kết thúc sau 1.641,53 giây, mã 1. Test chiến lược 83/83, typecheck, lint, 397/397 unit và build đều đạt. Trong 115 ca Chromium, 27 PASS, 2 FAIL, 44 BLOCKED_ENVIRONMENT và 42 DEFERRED_HARDWARE. Thực thi 29 thay vì dự báo 30 do runner dừng nhóm di chuyển. Cả 5 ca giao diện đã chạy đều đạt. Báo cáo tổng còn tính thêm lượt riêng SAVE-01 và G02 G06.

PB-02 thu hoạch bằng chuột và P08 giữ chuột sau khi chọn cần vẫn FAIL ở `walk` trong support.ts, hết 12 giây trước thao tác chính. [Đối chứng](control.json) cũng không hoàn tất. Không thay ngưỡng, không kết luận kết quả các bước chưa tới.

## Bàn giao

- **Development Acceptance · PARTIAL.** Đã triển khai, cho phép review hình. Giữ Draft và chưa đề nghị merge. Kiểm lại hai lỗi và 8 ca ưu tiên trong [hàng đợi 91 ca](hardware-mv33icons.json) trên Windows với GPU thật. Hàng đợi ghi HEAD trước commit và checksum bản nguồn đã kiểm. Không dùng kết quả cũ để thay cho hàng đợi này.
- **Release Acceptance · PARTIAL.** P1 garden 30 giây và các nghĩa vụ ở [D135](../README.md) còn mở. Safari iPhone, Chrome Android, toolbar, vùng an toàn, VoiceOver và TalkBack đều UNVERIFIED. Kiểm riêng khả năng hiểu dấu nhổ cây và trả cá, chạm giữ, hủy chạm và bắt trọn lượt khi đến Phase 11 hoặc trước phát hành.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.1/mobile-v33/actions/hardware-mv33icons.json test-results/hardware-mv33icons.json
npm run test:hardware -- --queue test-results/hardware-mv33icons.json --workers 1
```

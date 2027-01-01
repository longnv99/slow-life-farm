# Slow Life trên Màn hình chính

[D178](../../DECISIONS.md#d178) · [11.7C](../../../phases/11.7C-landscape.md) · [Xem ảnh và clip cục bộ](review.html) · [Video chuyển nông trại, 10,6 giây](transfer.mp4)

## Chơi trên iPhone

1. Mở game trong **đúng trình duyệt và địa chỉ đã chơi**. Chạm biểu tượng tay cầm ở menu → **Chuyển nông trại → Xuất bản lưu**. Kiểm tra đã có tệp JSON trong Tệp trước khi chuyển. Giữ lại tệp và bản gốc.
2. Trong Safari, chạm **Chia sẻ → Thêm vào Màn hình chính**. Bật **Mở dưới dạng ứng dụng web** nếu có rồi chọn **Thêm**. Mở biểu tượng Slow Life, xoay ngang. Cửa sổ ứng dụng không có thanh địa chỉ Safari. iOS vẫn quản lý các chỉ báo hệ thống.
3. Nếu thấy đúng nông trại, chọn **Tiếp tục**. Khi ứng dụng chưa có nông trại, chọn **Nhập bản lưu** ngay ở menu. Chọn JSON, đối chiếu xu, đất và vật nuôi rồi xác nhận. Nếu đã có tiến trình khác ở đích, xuất tệp của đích trước khi quyết định thay thế.
4. Vào nông trại khi có mạng lần đầu để game tải tài nguyên chơi ngoại tuyến. Nếu vẫn thấy giao diện cũ, lưu rồi đóng các cửa sổ game trước khi mở lại.

**Hai kho có thể độc lập.** Tệp mang theo tiến trình nông trại, không bao gồm bộ ảnh và cài đặt máy. Sau khi chuyển, tiếp tục chơi ở một nơi và xuất lại bản mới khi muốn đổi nơi chơi. Không tự đồng bộ. Gỡ ứng dụng hoặc xóa dữ liệu trình duyệt có thể xóa tiến trình cục bộ.

Nếu vẫn chơi trong tab, Safari có thể có mục **Ẩn thanh công cụ** trong menu trang. Trình duyệt hỗ trợ Fullscreen API có nút **Toàn màn hình**. Game chỉ yêu cầu khi chạm. Trên Android, **Cài Slow Life** hiện khi trình duyệt cấp lời mời cài. Luôn có đường dẫn qua **Cài đặt → Đồ họa** trên mobile.

| Trước trên main | Sau trên mobile |
|---|---|
| ![Menu trước](before.webp) | ![Nút tay cầm](after.webp) |
| ![Hướng dẫn trên iPhone](guide.webp) | ![Xuất bản lưu từ trình duyệt](export.webp) |
| ![Lần đầu mở ứng dụng riêng](empty.webp) | ![Xác nhận tệp trước khi nhập](confirm.webp) |
| ![Cài và toàn màn hình khi hỗ trợ](fullscreen.webp) | ![Mở trong nhà gỗ ngoại tuyến](offline.webp) |

## Kiểm tra phần ảnh hưởng

Đối chứng `c0ea279` trên main sau #62 và bản game `f3331fa`. Build production, Chromium 156 Linux Cloud với SwiftShader. Mô phỏng màn hình cảm ứng, nhận diện iPhone, cờ standalone và sự kiện cài. Các thao tác tải JSON, nhập qua input, xác nhận, ghi IndexedDB, đổi toàn màn hình Chromium và mở lại ngoại tuyến chạy trong trình duyệt. Clip chỉ ghi game, tự chọn tệp qua Playwright. Không chứa bản lưu người dùng.

| Phần kiểm tra | Kết quả |
|---|---|
| UI-04, UX-02, U04 | Kiểm manifest và giải mã đủ bốn PNG. Lời mời cài dùng một lần. Xử lý từ chối, cài xong, vào và thoát toàn màn hình. Xoay dọc chặn input rồi xoay ngang trả lại bảng và focus. |
| SAVE-04, REL-01 | Hai hồ sơ độc lập. Xuất nông trại có 781 xu và 13 trứng. JSON lỗi và hủy không tạo bản lưu. Nhập thành công khớp toàn bộ dữ liệu, giữ nguồn. Nhập lại cần xác nhận thay thế, hủy giữ đích. Luồng cũ xuất và khôi phục qua hồ sơ riêng đạt. |
| Cập nhật và mở lại | Tạo nông trại bằng build cũ trên cùng origin. Đổi build khi tab vẫn mở, kiểm từng HTML trỏ đúng JS trong cache của nó. Đóng tab cũ, kiểm bản lưu gốc, cấu hình, tệp xuất và cache ngoài game. Ngắt mạng, vào từ `/`, chọn Tiếp tục, mở Tiện ích → Game Mode → Quay lại. Canvas cũ vẫn gắn khi đổi 844 × 390 → 844 × 293 → 844 × 390. |
| UI-01 và bản dịch | Bảng hướng dẫn Safari ở 11 ngôn ngữ × 844 × 390, 667 × 285 và 568 × 268. Không tràn ngang. Nút đạt tối thiểu 44 × 44 CSS px, tâm nhận chạm. Nội dung dài cuộn riêng. Thử thêm vùng an toàn giả lập 59 px hai bên và 21 px dưới ở 844 × 285. |
| Desktop | So PNG menu và Cài đặt → Đồ họa ở 1366 × 768 và 640 × 380. Cả bốn cặp có 0 pixel khác sau khi ổn định. Lần đầu lệch 61 pixel ở góc bo hộp thoại lớn, tái hiện khi so hai ảnh của chính main ở thời điểm khác nhau. Đợi 800 ms và đối chiếu lại cả hai build, hình học và chữ khớp. |

### Lệnh và lịch sử kiểm tra

Dùng một worker. Chạy từng bộ lọc ở bảng dưới với `npm run test:targeted -- --session gameMode --workers 1 --suite <tệp> --name "<bộ lọc>"`.

| Tệp | Bộ lọc |
|---|---|
| `tests/browser/inventory.spec.ts` | `PWA SAVE-04`, `REL-01 SAVE-04 export`, `UI-01 compact home` |
| `tests/browser/scene.spec.ts` | `PWA UI-04`, `Home Screen offline launch`, `portrait boot, blocked input` |
| `tests/unit/i18n.test.ts` | `every catalogue has the same` |

`npm run test:report -- --session gameMode` ghi 11 lượt Chromium đạt, gồm các lần kiểm lại và bộ lọc trùng, tổng cộng **7 ca trình duyệt riêng biệt và 1 unit**. Lần đầu Vite dừng trước khi chạy test do khóa của PID 25967 đã ở trạng thái zombie. Giữ FAIL của lượt đó, tách khóa sau khi kiểm PID và chạy lại có `--reason`. Build, typecheck, ESLint trên JS/TS thay đổi và `git diff --check c0ea279` đạt.

Ở lần thử nâng cấp đầu, trang cũ vẫn mở khi worker mới đang chờ. Kiểm riêng phát hiện HTML từ HTTP cache cũ trỏ đến JS vắng trong cache mới. Đã tải mới các tệp tên cố định khi cài và yêu cầu xác thực lại trang khi có mạng. Kiểm lại với hai phiên bản cùng tồn tại và sau khi đóng tab đạt. Đã sửa cả đoạn mô phỏng đọc localStorage trên about:blank. Thu gọn hộp chuyển, chỉnh nút tay cầm và chỉ nhắc Tiếp tục ở menu.

Chạy `npm run test:plan -- --session gameMode --task fix --base c0ea279 --scope ui --workers 1 --perf P1 --route porch --conditions gm` với `--baseline` trước sửa và bỏ cờ này sau sửa. A dự kiến T2/P1. D đề xuất T3/P1 do thay đổi `vite.config.ts` trong phần tạo danh sách cache. Theo yêu cầu chỉ QA phần ảnh hưởng, không chạy changed, delta, full regression hoặc benchmark rộng. Không dùng kết quả có lọc để đóng gate phát hành.

### Chi phí

| Phép đo | main | Game Mode | Chênh lệch |
|---|---:|---:|---:|
| Tổng byte trong dist | 73.886.503 | 73.950.349 | +63.846 |
| JS toàn build, gzip mức 6 | 760.500 | 763.184 | +2.684 |
| CSS toàn build, gzip mức 6 | 50.810 | 51.223 | +413 |
| Tài nguyên ở menu, byte | 1.688.554 | 1.698.445 | +9.891 |
| Số mục cache của game sau khi vào cảnh | 112 | 117 | +5 |

Cộng `encodedBodySize` của Resource Timing ở menu từ hồ sơ mới trên máy chủ tĩnh local trước khi vào cảnh, không gồm request điều hướng. Nén gzip từng tệp riêng. Chuyển bản lưu từ menu không khởi tạo 3D. Không đổi renderer hoặc vòng lặp. Chưa đo GPU, RAM hoặc thời gian tải máy thật.

**Development Acceptance** đạt trong phạm vi thay đổi, có thể gộp nếu CI và review đạt. **Release Acceptance** PARTIAL. Cài từ Safari, bộ chọn Tệp, bộ nhớ khi hệ điều hành dọn ứng dụng, vùng khuyết thật và trình cài Android còn UNVERIFIED. Giữ yêu cầu kiểm thiết bị trước phát hành.

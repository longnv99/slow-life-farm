# 10.1A · Điều khiển góc nhìn bằng chuột

[Quyết định D136](../../DECISIONS.md#d136) · [Phạm vi và AC](../../../phases/10.1A-mouse-look.md) · [Chi phí](performance.md) · [QA](tests.md) · [Ma trận](matrix.md) · [Hàng đợi](hardware-look101a.json)

**Cách dùng.** Trong Cài đặt → Điều khiển → Góc nhìn bằng chuột, chọn **Nhìn tự do**. Nhấp trái lên cảnh sau khi thức dậy. Lần nhấp đó chỉ xin quyền. Khi thấy “Nhìn tự do · Esc để thả chuột”, rê để xoay, dùng WASD và Shift để di chuyển, E hoặc chuột trái để tương tác ở tâm, chuột phải để hủy. Esc trả con trỏ cho các nút HUD, ví dụ chọn hạt hoặc xoay vật trang trí. Khi đã tự do, Esc tiếp tục theo thứ tự fullscreen và các lớp giao diện hiện hành.

Chọn **Kéo để nhìn** để luôn dùng con trỏ và giữ chuột khi xoay. Đây là mặc định cho máy mới và cấu hình cũ. Khi quyền bị từ chối, kéo hoặc click bình thường ngay trong phiên. Nhấp **Thử lại** nếu muốn xin lại. Khi trình duyệt thiếu API, dùng Kéo. Không yêu cầu toàn màn hình. Không lưu quyền, tư thế hay trạng thái khóa.

## Minh chứng production

[Xem ảnh và video cùng trang](review.html) · [Trước](before.webp) · [Sau](settings.webp) · [Kích hoạt và di chuyển](mouse-look.mp4) · [Thoát, trở lại, Túi và Kéo](inventory.mp4) · [Ngắt và quăng cần](fishing.mp4)

Ảnh tab Điều khiển tại menu chính, 1366 × 768 DPR 1, cùng Chromium, không có thế giới đang chạy. Chỉ thêm lựa chọn chuột và chỉnh khoảng cách của tab. Video từ lượt C `--review`, không tính thêm PASS. Các lần rê và click trong clip do Playwright điều khiển. Không suy độ mượt hay độ trễ vật lý từ video.

| Clip C | Khoảng cắt từ WebM | Nội dung |
|---|---|---|
| [Vào khóa và xoay](mouse-look.mp4) · `run-0rPLZo` | 100–180 s · 5× | Xin quyền, rê, nhấp tiếp theo, Shift và W+A rồi W+D, Esc. |
| [Túi](inventory.mp4) · `run-IFGMmW` | 94–190 s · 4× | Fullscreen, thoát, xin lại, I lúc đang giữ, tiếp tục và chuyển về Kéo. |
| [Câu cá](fishing.mp4) · `run-UuTHsr` | 125–167 s · 3× | Chọn cần, khóa, ngắt chuẩn bị bằng Esc, vào lại và chủ động quăng, hủy. |

Các đoạn trên ghi trong quá trình phát triển, V2 Low và thức dậy nhanh. Tệp MP4 chỉ cắt, tăng tốc và mã hóa lại để rà thứ tự thao tác. Ảnh Sau chụp từ build cuối. Xem kết quả lượt D riêng trong [QA](tests.md).

## Ai nhận đầu vào

| Phần | Trước | Sau |
|---|---|---|
| Thiết bị | Cài đặt v1, nhạy chuột và vuốt độc lập | Thêm boolean `controls.mouseLook` có kiểm kiểu, đọc thiếu là false, cùng revision. World v6 giữ nguyên. |
| [App](../../../src/ui/App.tsx) | Gắn adapter trong layout effect khi HUD sẵn sàng | Một [PointerLook](../../../src/input/pointerLock.ts) theo vòng đời cảnh. Menu, H17, pending, save lỗi, tạm dừng và mất context đều không có quyền nhận gameplay. |
| [Adapter](../../../src/input/browser.ts) | Dùng capture, tính khoảng kéo, click dưới 5 px | Tách lần xin khóa trước khi tạo drag hoặc hold. Khi khóa dùng duy nhất pointermove tương đối, không capture. Khi kéo vẫn dùng chênh lệch clientX/Y và ngưỡng cũ. |
| [Input](../../../src/input/input.ts) → [vòng chơi](../../../src/render/Lake.tsx) | Cộng delta, preview rồi tiêu thụ ở tick. Khóa câu riêng. | Không nhân dt hay lọc mới. Xóa phím, lệnh, nhảy, chạy, timer 160 ms và giữ khi ngắt. Dừng Charging trước xử lý nhả. Thả chuột giữ được đồ đang chỉnh cho HUD. |
| [Tương tác](../../../src/world/interaction.ts) | Chọn theo tâm, xác minh aimId, slot, trạng thái và quyền ghi | Cùng đường lệnh. Kiểm đích lúc nhả hoặc bắt đầu quét và kiểm lại ở tick. Không sửa giao dịch, đồng hồ, thưởng hay vật lý. |

## Vòng đời P13

| Trạng thái | Cách vào | Cách ra |
|---|---|---|
| Unlocked | Cảnh mới, đóng panel hoặc trình duyệt trả chuột | Chỉ pointerdown chính từ chuột có `isTrusted` trong cảnh đang nhận input mới xin quyền. Không tự khóa sau H17, đổi tab hoặc đóng menu. |
| Requesting | Đã tiêu thụ thao tác xin quyền | Đối chiếu `document.pointerLockElement` qua sự kiện hoặc Promise. Không cho gửi yêu cầu chồng. |
| Locked | Phần tử khóa đúng là vùng chơi | Esc được xử lý trước Pause. Nếu trình duyệt nuốt phím, pointerlockchange vẫn dọn input. Touch, blur, UI, tab ẩn, pagehide, mất WebGL hoặc tháo cảnh cũng trả chuột. |
| Releasing | Đang trả chuột hoặc hủy lúc chờ | Không áp delta. Thả ngay quyền đến muộn, trở về Unlocked khi đã nhả. |
| Denied | Exception, Promise bị từ chối hoặc pointerlockerror | Báo tiếng Việt, dùng Kéo. Thử lại bằng thao tác mới. |
| Unsupported | Thiếu API xin hoặc trả khóa | Dùng Kéo và giữ thao tác cảm ứng. |

**Development Acceptance · PARTIAL.** Phạm vi D136 đã triển khai. Chủ dự án xem [kết quả và giới hạn](tests.md) trước khi quyết định. Dừng ở 10.1A.

**Release Acceptance · PARTIAL.** Giữ toàn bộ FAIL, UNVERIFIED và hàng đợi trước, kể cả [D135](../10.1/mobile-v33/final/README.md). Không cộng kết quả giữa các phiên hoặc thiết bị. Kiểm lại tại Phase 11 hoặc trước phát hành.

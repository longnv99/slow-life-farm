# 11.6 · UI Final Refinement

Base main a651f27 sau PR #33. Đối chiếu prototype Đồ họa do chủ dự án cung cấp. Thay tám vị trí trong Cài đặt và Bếp bằng CozySelect, dùng chung icon nét tròn và trạng thái tương tác. Giữ HTML select để trình duyệt quản lý bàn phím, cảm ứng, nhãn trợ năng, cuộn và hướng mở trong lớp trên cùng. Trình duyệt chưa hỗ trợ base-select giữ danh sách hệ thống. Không thêm thư viện, không đổi cấu hình rendering, gameplay hay save.

## Kiểm tra trong phạm vi UI

Chỉ dùng `npm run test:targeted -- --session cozy116 --workers 1 --suite tests/browser/<tệp> --review --name "<lọc>" --reason "<phạm vi>"`. Chromium emulation. Không chạy QA toàn diện, D108 diện rộng hoặc benchmark theo yêu cầu. Chưa xác minh thiết bị thật, trình đọc màn hình, trình duyệt khác và toàn bộ 11 locale. Không đổi các mục QA đang pending.

| Ca lọc | Kết quả Playwright và ảnh |
|---|---|
| cozy-select.spec.ts · CozySelect 1366 | 1 qua · w17qkO · [1366×768 hover Vừa](1366-quality.webp) · [Đã chọn](1366-selected.webp) |
| cozy-select.spec.ts · CozySelect mobile | 2 qua · rB1tcZ · [Nhóm](390-category.webp) · [390×844](390-quality.webp) · [844×390](844-quality.webp) |
| cozy-select.spec.ts · Cozy navigation | 1 qua · KKGHA8 · Tiếng Đức, đóng, quay lại, focus, disabled và danh sách mở lên ở [360×640](layout-360.webp) và [740×360](layout-740.webp) |
| kitchen-picker.spec.ts · Isolated CozySelect | 1 qua · SqFVNN · [Bếp 760×420](kitchen.webp), component Kitchen chạy riêng qua Vite, dữ liệu giả lập, chọn cá chép và kiểm icon đóng. Không phải ảnh gameplay |

[Trước sửa](../11.6a/06-settings.webp). Các lượt đầu VlUhfB và R7PqQv qua. Sau review đã tăng chiều rộng desktop và bỏ lớp xanh khi tap. Kiểm lại đúng hai bộ lọc này. Có thử Space, Home, phím mũi tên, Enter, Escape, chạm, nhấp bên ngoài và đổi kích thước.

**Giới hạn nghiệm thu.** Runner review báo partial. Lượt thử tới Bếp qua gameplay oyGplw dừng tại bước walk đầu từ hiên trên SwiftShader sau 12 giây, chưa đến dropdown. Không đổi ngưỡng hay helper. Giữ kiểm tra nấu ăn hiện có và bổ sung riêng ca component. Lượt dựng fixture LYpTNR và lượt tiếp theo chưa tải được module React rồi Kitchen. Đã sửa đường dẫn repo và tắt socket dev không cần dùng sau z5YBLE. Ảnh cuối dùng cùng kiểu nút đóng với Túi. Cần kiểm tra lại đường đến Bếp trên máy thật trước khi nghiệm thu phát hành. Không suy full PASS từ các ca UI.

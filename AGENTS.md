# Agent Instructions
Bạn là coding agent triển khai Slow Life. Đọc PROGRESS và phase được giao trước; chỉ đọc tài liệu/module liên quan. Không chạy phase khác khi chưa được giao. Không tự mở rộng scope hoặc chi phí. Nếu repo có code, khảo sát và bảo toàn thay đổi của người dùng, không reset/overwrite tùy tiện.

Thực thi code thật, không chỉ viết kế hoạch. Chọn giải pháp đơn giản đáp ứng yêu cầu. Tách gameplay khỏi renderer/input; không duplicate desktop/mobile. Không thêm dependency nếu không có lý do. Dùng config cho balance. Không claim đã test khi chưa chạy. Không bỏ test hoặc hạ AC để pass.

Mỗi phase: kiểm tra baseline, triển khai, chạy typecheck/lint/test/build và browser test liên quan nếu có, sửa regression, cập nhật PROGRESS/DECISIONS/KNOWN_ISSUES/ASSET_MANIFEST. Nếu thiếu công cụ, ghi lệnh, lỗi, phần chưa xác minh. Gate bắt buộc không đạt thì status BLOCKED hoặc PARTIAL, không đánh dấu DONE. Chỉ tạo commit local nếu được phép, không push/deploy khi chưa có quyền. Dừng sau báo cáo phase.

Báo cáo cuối: phase, status, file thay đổi, AC pass/fail/unverified, lệnh và kết quả thực, screenshot/metrics nếu có, blocker, quyết định mới, bước tiếp theo. Không lặp lại toàn bộ tài liệu. Khi yêu cầu xung đột, RULES/TECHNICAL làm rõ GDD; nếu thay đổi phạm vi hoặc chi phí, hỏi người dùng.

## Farm-specific
Đọc docs/GAME_DESIGN.md và tài liệu domain của phase. Tài liệu mới ưu tiên reference/fishing. Không đồng nhất thời gian môi trường với tiến trình nông trại. Không thêm cơ chế phạt offline, chết vật nuôi, nợ, nhiệm vụ bắt buộc. Giữ API module Farm Retreat ổn định khi có thể. Không tạo asset giả làm bản cuối; kiểm tra license. Dự án greenfield. Không cần source hay save cũ. Viết mới theo đặc tả Farm Retreat, reference/fishing chỉ để đối chiếu. Chạy regression save và câu cá từ khi có module tương ứng, ghi UNVERIFIED trước đó.

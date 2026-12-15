# Agent Instructions · Development Kit 1.1

Đầu phiên đọc [PROGRESS](docs/PROGRESS.md), file phase hoặc bước được giao và [PROJECT_HANDOVER](PROJECT_HANDOVER.md). Xác nhận dependency theo [ROADMAP](docs/ROADMAP.md). Gate cha của 09–11 chỉ tổng hợp, mỗi file con là một phiên độc lập. Nếu được giao kiểm toán/tài liệu, chỉ làm phần đó, không sửa mã nguồn game.
Bạn là coding agent triển khai Slow Life. Đọc PROGRESS và phase được giao trước; chỉ đọc tài liệu/module liên quan. Không chạy phase khác khi chưa được giao. Không tự mở rộng scope hoặc chi phí. Nếu repo có code, khảo sát và bảo toàn thay đổi của người dùng, không reset/overwrite tùy tiện.

Khi được giao triển khai, thực thi code thật, không chỉ viết kế hoạch. Chọn giải pháp đơn giản đáp ứng yêu cầu. Tách gameplay khỏi renderer/input; không duplicate desktop/mobile. Không thêm dependency nếu không có lý do. Dùng config cho balance. Không claim đã test khi chưa chạy. Không bỏ test hoặc hạ AC để pass.

## Kiểm thử bắt buộc cho mọi phiên

- Áp dụng [TEST_STRATEGY](docs/TEST_STRATEGY.md) và [QA](docs/QUALITY_ASSURANCE.md). Trước sửa ghi HEAD, trạng thái Git, chọn task và scope từ đề bài, xem `npm run test:plan`. Baseline chỉ tái hiện lỗi, đo hoặc chạy ca cần đối chiếu. Không mặc định Full E2E trước và sau nhiệm vụ.
- Sau sửa tính lại kế hoạch trên toàn diff và chạy `npm run test:changed` với cùng cờ. T0 cho tài liệu/config đơn giản. Dùng `-- --task fix` cho lỗi nhỏ T1. Sub-phase mặc định T2, truyền `-- --task sub-phase --scope <module>`. Thêm `--base <ref>` khi đã có commit trong nhiệm vụ. Đóng phase chính, milestone, release hoặc đổi kiến trúc rủi ro cao phải chạy T3 bằng `npm run test:t3`.
- Khi debug chỉ chạy lại ca trượt và phần bị sửa. Không lặp cả bộ sau mỗi lần thử. Trước bàn giao chạy mức đã chọn trên bản cuối, bổ sung ca bắt buộc theo AC và phụ thuộc nếu thiếu. Ghi lý do, phạm vi, lỗi đầu, kết quả chạy lại và phần chưa kiểm. Không hạ mức do lỗi hay thiếu thiết bị. Không coi plan/list là PASS.
- Sửa regression trong phạm vi, cập nhật PROGRESS/DECISIONS/KNOWN_ISSUES/ASSET_MANIFEST. Nếu thiếu công cụ, ghi lệnh, lỗi, phần chưa xác minh. Gate bắt buộc không đạt thì status BLOCKED hoặc PARTIAL, không đánh dấu DONE. Chỉ tạo commit local nếu được phép, không push/deploy khi chưa có quyền. Dừng sau báo cáo phase.

Báo cáo cuối: phase, status, file thay đổi, AC pass/fail/unverified, lệnh và kết quả thực, screenshot/metrics nếu có, blocker, quyết định mới, bước tiếp theo. Không lặp lại toàn bộ tài liệu. Khi yêu cầu xung đột, RULES/TECHNICAL làm rõ GDD; nếu thay đổi phạm vi hoặc chi phí, hỏi người dùng.

## Farm-specific
Đọc docs/GAME_DESIGN.md và tài liệu domain của phase. Luật Farm Retreat ưu tiên khi khác reference/fishing. Không đồng nhất thời gian môi trường với tiến trình nông trại. Không thêm cơ chế phạt offline, chết vật nuôi, nợ, nhiệm vụ bắt buộc. Giữ API module Farm Retreat ổn định khi có thể. Không tạo asset giả làm bản cuối; kiểm tra license. Dự án khởi đầu greenfield. Không nhập mã hoặc save Fishing Retreat. Bảo toàn mã và khả năng đọc save Farm Retreat đã phát hành, có migration và fixture khi đổi schema. reference/fishing chỉ để đối chiếu.

## Duy trì bộ tài liệu

- [ACCEPTANCE](docs/ACCEPTANCE.md) phân bổ gate, [QUALITY_ASSURANCE](docs/QUALITY_ASSURANCE.md) quy định minh chứng. Dùng mã AC của phase và ID [tương tác](docs/INTERACTION_MATRIX.md). Giữ hồi quy save, câu và farm clock ở T2/T3. Nâng mức nếu sửa luồng dùng chung. Không sửa bằng chứng lịch sử.
- Đo chi phí trước/sau từ 06A theo [PERFORMANCE_BUDGET](docs/PERFORMANCE_BUDGET.md). Thay đổi trải nghiệm cần ảnh từ build, clip khi có thể, playtest và giới hạn chưa xác minh. Không gọi emulation là máy thật.
- Sau mỗi phase quan trọng, thay schema, thay gate hoặc đổi dependency, cập nhật PROJECT_HANDOVER.md cùng bốn hồ sơ sống. Ghi tách đã làm, đã thử, đang làm, kế hoạch, rủi ro và việc cần duyệt. Nếu chỉ thay tài liệu, kiểm link, mã AC, dependency và phạm vi diff. Chờ chủ dự án giao việc trước khi triển khai phase mới.

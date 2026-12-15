# PA-01 · Chuyển động người chơi · 15/12/2026

[Tiến độ](../../../PROGRESS.md) · [Tiêu chí](../../../../phases/06a-player.md) · [Kiểm tra mô phỏng](../../../../tests/unit/movement.test.ts) · [Tuyến WORLD](../../../../tests/unit/world.test.ts)

| Bản | Clip riêng | Bến, cần và cung ném | Ghi hình | Đo không quay video |
|---|---|---|---|---|
| a9f7402 · Lake-DdxQUiG7 | [WebM](before/movement.webm) | [PNG](before/dock.png) | [Log](before/0.json) | [1](before/1.json), [2](before/2.json), [3](before/3.json) |
| PA-01 · Lake-DhPs4UiX | [WebM](after/movement.webm) | [PNG](after/dock.png) | [Log](after/0.json) | [1](after/1.json), [2](after/2.json), [3](after/3.json) |

## Điều kiện và cách đọc

Windows, Intel Iris Xe 30.0.101.3111, D3D11 ANGLE, Windows báo 59 Hz. Chromium headless 160.0.8195.19, 1366×768, DPR 1, cấu hình mặc định, cùng máy. Profile trắng từng lượt, farm mới, 3 gà, không đổi save người chơi. [Script](../../../../tests/movement.mjs) mở Vite preview cục bộ với bản dist tương ứng. Chạy `node tests/movement.mjs pa-control test-results/pa-original` và `node tests/movement.mjs pa-after` (exit 0), bật GPU và cho phép fallback SwiftShader. Đã xác nhận renderer Intel. Ghi nhận ảnh, hành trình và vận tốc tức thời trên build cũ trước khi sửa. Đã sửa phép đo thử từng giữ tham chiếu mảng WebGL tái sử dụng. Số liệu tại đây dùng cùng script sao chép ma trận cho hai bản, chạy lại đối chứng trên bản dist đã giữ riêng.

Sau khi thấy ít nhất ba frame, đợi 3 giây. Đứng ở hiên, W, nhả, S, nhả, kéo chuột đi rồi về, đi tới bến, nhảy, chọn cần. Lượt 0 quay riêng đến đây, gồm cả khởi động. Đối chiếu hai ảnh thấy tay, cần, đường chấm và HUD 25 m. Z cuối clip −18,6383 và −18,6788 m, mắt về Y 2,13 m. Cả hai trong giới hạn −18,68 m. Các lượt 1–3 tiếp tục cất cần, lùi và lặp 10 lần tiến–dừng–lùi–dừng. Mỗi lượt lấy các callback trong cửa sổ 60 giây. Cùng lệnh Playwright nhưng thời điểm thực khác theo tải máy. Đối chiếu chính xác theo tick ở unit.

## So chi phí

| Build và lượt | FPS TB / trung vị | p95 / p99 / max ms | >50 / >100 ms | Draw trung vị / đỉnh | Frame phản chiếu | Frame đầu quan sát ms | Bước bỏ lần cảnh báo đầu |
|---|---|---|---|---|---|---|---|
| Trước 1 | 58,44 / 59,88 | 16,8 / 33,3 / 266,6 | 9 / 4 | 48 / 87 | 1788 | 13241 | 262 |
| Trước 2 | 58,32 / 59,88 | 16,8 / 33,3 / 233,4 | 9 / 3 | 48 / 87 | 1767 | 13155 | 263 |
| Trước 3 | 58,82 / 59,88 | 16,8 / 33,3 / 166,7 | 8 / 2 | 48 / 87 | 1747 | 11596 | 152 |
| Sau 1 | 59,59 / 59,88 | 16,8 / 16,8 / 150,0 | 3 / 2 | 57 / 87 | 1935 | 8989 | 101 |
| Sau 2 | 59,27 / 59,88 | 16,7 / 16,8 / 216,6 | 5 / 3 | 57 / 87 | 1937 | 9208 | 103 |
| Sau 3 | 59,49 / 59,88 | 16,8 / 16,8 / 166,7 | 5 / 2 | 57 / 87 | 1948 | 10171 | 127 |

- Trung vị ba lượt của FPS trung bình 58,44 → 59,49. P95 16,8 → 16,8 ms, đỉnh draw 87 → 87, khoảng >100 ms 3 → 2. Transfer 377.372 → 378.783 B. Chưa suy ra cải thiện do code. Tải hệ thống, shader và cache không kiểm soát hoàn toàn. Vẫn thấy spike khi xoay và khi chọn cần trên cả hai bản. Sau 2 còn có 216,6 và 133,3 ms ở đầu hai đoạn di chuyển, không lặp ở cùng điểm trên cả ba lượt. Chưa có trace phân rã nguyên nhân. Theo dõi P06-02, K11-03.
- Bốn hàm draw WebGL tính cả pass phụ. Đếm frame có viewMatrix mắt dưới mặt nước, tối đa một lần mỗi frame. Trung vị 1767 → 1937 (+9,6%), draw trung vị 48 → 57. Trong 250 ms sau 24 lần nhả W/S mỗi lượt, đếm 39/58/59 → 258/253/258 frame có phản chiếu. Chuyển động hãm kéo dài thời gian phải cập nhật gương. Không thấy mẫu phản chiếu khi nghỉ đầu tuyến. Không thay cache hay FOV. Đỉnh Y đọc được 2,544–2,546 m sau sửa.
- `events` ghi thời gian nhận event, `samples` lưu mỗi 30 frame và vùng ±260 ms quanh event. Đo từ keydown W/S tới timestamp rAF đầu tiên có Z khác hơn 0,00001 m so với mẫu trước keydown cách tối đa 40 ms, trong 250 ms. Đủ 72/72 lệnh mỗi bản, p95 gộp 41,6 → 31,6 ms. Đây là quan sát chuyển động qua ma trận, có nội suy và thứ tự callback. Chưa đo latency nhìn PA-02, hiển thị vật lý hoặc tần số thật khác.
- `log` chỉ chứa cảnh báo bỏ bước đầu tiên mà Lake phát, bao gồm khởi động. Tổng bước bỏ toàn phiên chưa đo được. `before` và `after` trong từng JSON là heap JS CDP theo byte ở hai đầu. [Mẫu Node riêng](cpu.json) dùng TypeScript transpile ES2022, Node 22.14.0 với `--expose-gc`, 60 lượt làm nóng rồi 7 lượt GC trước mỗi lần đo. Một lượt 600 lần move với InputFrame dùng lại, đổi tiến/lùi xen 30 tick nghỉ. Trung vị 1,31 → 0,56 ms, thay đổi heap 559.544 → 385.936 B mỗi lượt. Biến thiên lớn, không thay phép đo frame. Chưa đếm chính xác mọi cấp phát, GPU ms, VRAM, điện/nhiệt, tổng dropped steps hoặc bộ nhớ dài hạn.
- Cảnh đầy ở [log Chromium](chromium.txt) chỉ lấy mẫu khoảng 2 giây như test mặc định, 48+12 ô chín, 16 con. Vườn 46,12 FPS trung bình, đỉnh 483,3 ms. Nhà kính 56,03 FPS, đỉnh 150 ms. Đồng 60,00 FPS, đỉnh 16,8 ms. Không so trực tiếp với 60 giây lịch sử. Chưa lặp benchmark toàn bộ vùng/preset, playtest người thật, Android hay iOS. Giữ QA-01 và gate trải nghiệm mở.

## Hồi quy

Các bản ghi bên dưới trích stdout Playwright, bỏ cảnh báo màu terminal và rút gọn đường dẫn máy. Thư mục run và ảnh lỗi trong log là dữ liệu tạm bên dưới test-results. Kết quả giữ riêng theo lượt, không cộng lượt chạy lại để thay tỷ lệ của lượt đầy đủ.

- [Baseline](base.txt) · 1/2, exit 1. [Chromium](chromium.txt) · 46/47, exit 1. K11-01 ở touch giả lập trong cả hai lượt. Xem [vấn đề còn mở](../../../KNOWN_ISSUES.md).
- [PA-01 và chẩn đoán riêng](extra.txt) · 2/4, exit 1. [Hai ca điều khiển](../../../../tests/browser/movement.spec.ts) qua. Hai ca reload gà trượt 10 s, sau đó có bản ghi mới.
- [Desktop](desktop.txt) · 12/12, exit 0. Chrome 158.0.8127.108 và Edge 159.0.4402.55 headless, mỗi trình duyệt 6 ca theo bộ lọc cấu hình 1366x768 hoặc desktop movement.

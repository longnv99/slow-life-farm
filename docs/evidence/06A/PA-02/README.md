# PA-02 · Immersive Camera · 15/12/2026

[Tiến độ](../../../PROGRESS.md) · [Tiêu chí](../../../../phases/06a-player.md) · [Camera](../../../../src/core/camera.ts) · [Unit](../../../../tests/unit/camera.test.ts) · [Trình duyệt](../../../../tests/browser/camera.spec.ts)

## Điều kiện

Windows, Intel Iris Xe 30.0.101.3111, D3D11 ANGLE, Windows báo 59 Hz. Chromium headless 160.0.8195.19, DPR 1, GPU bật và cho phép fallback SwiftShader. Cùng máy và profile sạch từng lần. Vite preview từ dist, mặc định ba gà, không chỉnh save người chơi. Bản gốc PA-01 `e38f6d4` (Lake-DhPs4UiX) được giữ riêng ở `test-results/pa02-original`. Bản thử đầu Lake-B3mXNpqo, bản sau sửa nhãn menu Lake-BEB_P7oH. DevTools giả lập cảm ứng, chưa có Android/iOS thật hay người chơi đánh giá mỏi tay, lệch tâm, chóng mặt. Chưa kiểm soát tải hệ thống, nhiệt hoặc điện.

## P03 · Thời gian từ thao tác tới khung hình

[Phép đo](../../../../tests/camera.mjs) dùng chuột Playwright ở 1366×768 hoặc CDP touch ở 844×390. Đợi 3 giây sau khi có ma trận. Giữ kéo và đảo hướng 36 lần, mỗi lần 24 px, cách nhau ít nhất 95 ms. Độ nhạy 1×, góc yêu cầu 0,072 rad. Mốc 60 theo rAF của trình duyệt. Mốc 30 dùng mỗi hai rAF, vẫn lấy thời gian thực. Không thay tick game. Đọc viewMatrix có mắt trên mặt nước. So với góc trước từng sự kiện, lấy lần gửi ma trận đầu tiên có yaw thay đổi trên 0,000001 rad. Mỗi p95 lấy mẫu thứ 35/36 sau sắp xếp.

- **Toàn trình** từ `event.timeStamp` đến lúc bắt đầu gửi ma trận mới, ngưỡng 33,33 ms ở 60 và 66,67 ms ở 30. Gồm cả thời gian trước khi JS nhận sự kiện. **Sau khi nhận** từ listener capture đến cùng mốc. Đếm số rAF kể từ khi nhận. Các phân vị tính riêng, không cộng trực tiếp. Không đo thời gian đến pixel vật lý.
- **Đủ góc** đếm mẫu đạt ngay góc yêu cầu trong khung đầu đổi hướng, sai lệch dưới 0,000001 rad. Đây là kiểm tra bổ sung về cảm giác đuổi theo thao tác. Sau lượt thử đầu, script ghi thêm phân vị trước khi nhận, số mẫu đủ góc và kiểm loại pointer. Dữ liệu gốc vẫn giữ nguyên.

| Kiểu và nhịp | PA-01 toàn trình / sau khi nhận (ms) | PA-01 đủ góc | PA-02 lượt đầu toàn trình / sau khi nhận (ms) | PA-02 đủ góc |
|---|---|---|---|---|
| Chuột 60 | [19,8 / 7,2](before/mouse60.json) | 0/36 | [22,8 / 8,9](diagnostics/mouse60.json) | 36/36 |
| Chuột 30 | [33,2 / 20,3](before/mouse30.json) | 36/36 | [33,0 / 23,3](diagnostics/mouse30.json) | 36/36 |
| Vuốt 60 | [52,0 / 4,2](before/touch60.json) | 0/36 | [52,0 / 4,0](diagnostics/touch60.json) | 36/36 |
| Vuốt 30 | [50,6 / 20,0](before/touch30.json) | 31/36 | [50,7 / 18,9](diagnostics/touch30.json) | 36/36 |

`node tests/camera.mjs pa02-before test-results/pa02-original` và `node tests/camera.mjs pa02-after` đều exit 1 ở vuốt 60. P95 số khung từ khi nhận là 1 ở cả tám nhóm. Trước khi listener nhận vuốt ở 60, p95 đã là 49,4 và 49,3 ms. [Đo riêng](diagnostics/pa02-probe.json) cho 36 lần di chuyển cách 100 ms ghi nhận pointerrawupdate p95 44,6 ms, pointermove 50,4 ms. Gửi liên tiếp vẫn là 38,1 và 48,6 ms. [Thử thêm](diagnostics/pa02-ab.json) bắt touchstart, touchmove hoặc cả hai với preventDefault trên vùng chơi, mỗi nhóm 36 lần. Pointermove p95 49,9–52,4 ms. Không thay listener sản phẩm vì chưa thấy cách giảm đủ độ trễ từ các thử nghiệm này.

### Lake-BEB_P7oH · `node tests/camera.mjs pa02-final` · exit 1

| Nhóm | FPS đo | p95 chờ sự kiện / sau khi nhận / toàn trình (ms) | Đủ góc | Kết quả |
|---|---|---|---|---|
| [Chuột 60](after/mouse60.json) | 60,003 | 16,5 / 6,8 / 21,2 | 36/36 | PASS |
| [Chuột 30](after/mouse30.json) | 30,001 | 16,0 / 20,9 / 34,6 | 36/36 | PASS |
| [Vuốt 60](after/touch60.json) | 60,002 | 50,3 / 4,3 / 52,6 | 36/36 | FAIL |
| [Vuốt 30](after/touch30.json) | 30,001 | 33,5 / 19,5 / 49,3 | 36/36 | PASS |

Cả bốn nhóm có p95 một khung kể từ khi nhận. Kiểm bằng Node, 12 ma trận đứng yên trong ba lượt trùng từng phần tử, yaw cuối bằng 0. Đáp ứng đủ góc sớm hơn tại 60 FPS. Thời gian tới thay đổi đầu tiên không giảm nhất quán.

[Đối chứng CDP](diagnostics/pa02-delivery.json) sau phép đo chính, cùng browser và kích thước, 36 sự kiện mỗi nhóm. P95 từ timestamp tới pointermove trên trang tĩnh 17,9 ms, trang chỉ đổi màu nền mỗi rAF 50,1 ms, game 49,0 ms, game ẩn HUD 51,3 ms. Trang đổi màu không có Three.js, input game hay mô phỏng farm. Hiện tượng chờ trước khi nhận cũng xuất hiện ở trang đối chứng này. Nhóm mở menu chỉ nhận một pointermove, không dùng để kết luận. Giữ FAIL, kiểm lại trên thiết bị thật.

## P01–07 · Điều khiển và góc nhìn

| Build | Máy tính | Cảm ứng giả lập |
|---|---|---|
| PA-02 | [Tạm dừng](after/settings.png) · [65°](after/65.png) · [70°](after/70.png) · [90°](after/90.png) | [Tạm dừng](after/touch-settings.png) · [65°](after/touch-65.png) · [90°](after/touch-90.png) |
| Câu | [Cá cắn](after/bite.png) | [Giảm rung và Assist](after/touch-bite.png) · [Kéo cá](after/touch-fight.png) |

Ảnh chụp tại hiên khi chỉnh FOV, thanh menu cuộn theo vùng đang thao tác. Trên 667×375 cần cuộn tới Tiếp tục. Kiểm projectionMatrix khi đổi FOV, reset, chạy Shift, chế độ giảm rung và tải lại. Ở 65° và 90° giữ nguyên viewMatrix khi đứng yên. Kiểm biên mặt cắt gần và trần bằng fixture, chưa có địa hình bậc thật. Cung ném và chọn đích dùng cùng pose gameplay. Mô phỏng 30/60/90/144 FPS kéo liên tục trong 10 giây kèm spike 250 ms, kể cả frame chưa đến tick. Mỗi lần spike bỏ 10 bước, không lặp delta.

[Lượt đầu](diagnostics/first.txt) 1/4, exit 1. Nhãn HTML gắn nhầm vào output thay vì thanh trượt. Sửa tên truy cập, giá trị đọc kèm đơn vị và vùng chạm 44 px. [Chạy lại](diagnostics/recheck.txt) 4/4, exit 0 cùng bộ lọc `-g "PA-02|desktop movement, drag|simultaneous stick"`. Trước khi thêm thanh FOV, test chỉ có một slider. Nay định vị theo vai trò và tên Độ nhạy camera, giữ nguyên kiểm tra 1,1× sau reload và bảo toàn settings hỏng.

## Hồi quy trên dist

- [Baseline](base.txt) 6/6, exit 0. [Chromium](chromium.txt) 49/51, exit 1. Hai ca chăm gà hết 10 s chờ revision sau reload. [Chi tiết K11-01](../../../KNOWN_ISSUES.md).
- [Desktop](desktop.txt) Chrome 158.0.8127.108 và Edge 159.0.4402.55 chỉ chạy bộ lọc của project, 11/12, exit 1. Chrome có một lần quá 15 s chờ WebGL trước LIFE-01. [Lặp lại riêng](retry.txt) 2/2, exit 0. Không nới thời hạn hoặc thay kỳ vọng.
- Log trích stdout, rút gọn đường dẫn máy. Các đường dẫn run trong log chỉ trỏ tới dữ liệu tạm. Lệnh và phạm vi xem [tiến độ](../../../PROGRESS.md).

## Hiệu năng trước và sau

[Chẩn đoán riêng](diagnostics/pa02-turn.json) lặp 10 lần kéo 300 px đi và về sau khi tiến, lùi như trên tuyến PA-01. Lần đầu có khoảng rAF 300 và 83,2 ms. Chín lần sau không có khoảng nào trên 40 ms. Không ghi nhận long task hoặc lời gọi WebGL được theo dõi dài trên 4 ms ở đoạn xoay. Chưa có trace GPU để xác định nguyên nhân, giữ mở rủi ro khựng ở lần đầu.

[Script PA-01](../../../../tests/movement.mjs) giữ nguyên. `node tests/movement.mjs pa02-control test-results/pa02-original` và `node tests/movement.mjs pa02-result` đều exit 0. Chờ 3 giây, đứng hiên, đi, dừng, lùi, kéo 300 px hai chiều, đi tới bến, nhảy, đáp và chọn cần. Lượt 0 quay riêng. Lượt 1–3 không quay, cất cần, lùi, lặp 10 lần tiến–dừng–lùi–dừng, đo cửa sổ 60 giây. Có công việc kiểm tra TypeScript và lint trong một phần lượt đối chứng. Không suy ra cải thiện tuyệt đối từ chênh lệch nhỏ.

| Lượt quay | Clip | Bến | Log |
|---|---|---|---|
| PA-01 | [WebM](before/movement.webm) | [PNG](before/dock.png) | [0](before/0.json) |
| PA-02 | [WebM](after/movement.webm) | [PNG](after/dock.png) | [0](after/0.json) |

Ảnh cuối đều có tay, cần, cung và thông báo tối đa 25 m. Mẫu cuối hai clip đều có Y 2,13 m và Z −18,67882 m. Ba lượt mới có mẫu Y thấp nhất 2,10624 m khi đáp. Không thấy mẫu phản chiếu ở hiên khi nghỉ đầu tuyến hoặc khi đã đứng yên cầm cần. Đếm frame có viewMatrix phản chiếu, không đếm mọi pass riêng. FOV động tắt theo mặc định. Chưa đo riêng chi phí bật FOV động.

| Log | FPS TB / trung vị | p95 / p99 / max ms | >50 / >100 ms | Draw trung vị / đỉnh | Frame phản chiếu | Frame đầu ms | Bước bỏ lần cảnh báo đầu |
|---|---|---|---|---|---|---|---|
| [Trước 1](before/1.json) | 59,27 / 59,88 | 16,7 / 16,8 / 250 | 3 / 3 | 57 / 89 | 1933 | 11318 | 133 |
| [Trước 2](before/2.json) | 59,50 / 59,88 | 16,7 / 16,8 / 200 | 4 / 2 | 57 / 89 | 1941 | 10838 | 150 |
| [Trước 3](before/3.json) | 59,37 / 59,88 | 16,8 / 16,8 / 233,4 | 3 / 3 | 57 / 91 | 1953 | 9671 | 111 |
| [Sau 1](after/1.json) | 59,59 / 59,88 | 16,8 / 16,8 / 150 | 3 / 3 | 57 / 87 | 1951 | 9439 | 110 |
| [Sau 2](after/2.json) | 59,30 / 59,88 | 16,7 / 16,8 / 200 | 4 / 4 | 57 / 87 | 1951 | 9003 | 110 |
| [Sau 3](after/3.json) | 59,15 / 59,88 | 16,7 / 16,8 / 383,2 | 3 / 3 | 57 / 88 | 1962 | 8951 | 102 |

Trung vị FPS trung bình 59,37 → 59,30. P95 16,7 → 16,7 ms, draw đỉnh 89 → 87 và frame phản chiếu 1941 → 1951 (+0,52%). Transfer 378.783 → 380.127 B. Cả hai có các khoảng dài khi xoay và chọn cần. Lượt sau 2 còn có một khoảng 150 ms gần lần nhả S đầu, không lặp trên hai lượt kia. Ở các mẫu ngắn trong [Chromium](chromium.txt) với 60 cây chín và 16 con, vườn có một khoảng 650 ms, nhà kính đỉnh 31 draw, đồng cỏ đỉnh 68 draw. Các mẫu 2 giây không tương đương benchmark đầy tải 60 giây.

[Mẫu CPU](diagnostics/pa02-cpu.json) riêng trên Node 22.14.0 với --expose-gc, transpile TS sang ES2022. 60 lượt làm nóng, 7 lượt đo, GC trước mỗi lượt. Mỗi lượt 600 bước di chuyển đổi hướng xen khoảng nghỉ 30 tick, nội suy PA-01 hoặc tính EyeMotion và mặt phẳng cắt ở alpha 0,5. Trung vị 0,559 → 0,844 ms cho 600 bước, chênh heap 547.672 → 578.200 B. Mỗi camera giữ hai mẫu và một kết quả tái sử dụng. Heap không cho biết tổng số lần cấp phát. Chưa đo tổng bước bỏ toàn phiên, GPU ms, VRAM, retained heap hoặc stress dài.

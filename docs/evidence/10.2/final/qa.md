# 10.2 · Kiểm hồi quy PR #27 · D140

[Ảnh và video](review.html) · [Ma trận từng ca](matrix.md) · [Lượt D139](../qa.md) · [Queue riêng](hardware-shell102.json)

## Điều kiện

Giữ phiên `shell102` và base tích lũy `975ae53` sau #26. Sửa trên `f65cb83`, nhánh `phase/10.2-shell`. Cloud Linux, 4 vCPU, Node 24.22.3, Playwright 1.66, Chromium 156.0.8078.79, WebGL2 ANGLE SwiftShader, Vite production, một worker. Không đổi renderer, chất lượng, viewport của các ca cũ, timeout, ngân sách di chuyển hay mô phỏng. Không cài thêm dependency.

## Khiếm khuyết và cách kiểm

- Cửa sổ desktop nhỏ trước đây rơi vào nhánh cảm ứng của hướng dẫn và mất hẹn giờ thu gọn. Tách truy vấn bố cục khỏi loại con trỏ. Khi chưa có thao tác dùng con trỏ chính, sau đó theo pointerdown thật. Khóa vào cảnh luôn dùng chuột. Cảm ứng chọn lúc nhả, một lần vuốt bị hủy không chọn hạt. Rời thanh và hết focus thì chuột thấy một ô sau 3,2 giây. Kiểm thêm chuyển chuột ↔ chạm trên máy lai thật.
- Khi có thêm lệnh Thu hoạch, hết điều kiện Bón phân hoặc nước đang thấm, danh sách cũ bị gắn lại và nhảy về dòng đầu. Giữ ID lệnh trên cùng mục tiêu, chọn lại khi lệnh mất. Đổi ô vẫn tạo lựa chọn mới. Khi nhả chuột kiểm cả ô lẫn ID lệnh. Test dùng điều kiện canh tác thật trước và sau lúc chín.
- Nếu quyền vừa mất nhưng sự kiện chưa đến, trạng thái nội bộ cũ có thể dùng luôn cú nhấn đó để xin lại. Đồng bộ rồi chặn cú nhấn chuyển tiếp. Đợi lần chủ động tiếp theo. Unit bao gồm retry bị từ chối sau blur và gắn lại listener.
- Chốt đồng bộ bảo vệ thao tác tệp và bản sao trước khi React áp dụng trạng thái bận. Giữ nguyên lưu world v6, revision, quyền ghi và checkpoint. Kiểm preview, hủy, nhập lại cùng tệp và đọc trực tiếp IndexedDB qua kết nối khác. Chưa thấy bằng chứng mất dữ liệu từ các timeout cũ.

## Kết quả bước C

TypeScript và lint qua. `run-4GXxtM` qua 135/135 unit controls, target. Bảng dưới dùng thời gian ca Playwright, không cộng vào D.

| Run | Phạm vi | Kết quả |
|---|---|---|
| UXT1ai | SAVE-03/04 | PASS 110,287 s. Ba lần vào cảnh, lưu tay, xuất JSON khớp, chặn bốn tệp lỗi, hủy tạo mới, reset, giữ cài đặt, kiểm mốc trước reset, hủy nhập, nhập lại. Khôi phục 37 xu, 24 cà chua và kiểm mốc trước nhập. |
| I2EIpa | P13 | PASS 107,809 s. API quyền mô phỏng, thao tác chuột thật của Playwright. Từ chối → Kéo → Thử lại → mở Túi khi đang đợi → thả cấp muộn. Thử chạm, trình duyệt nhả, blur rồi focus. Sau Resume vẫn 5 yêu cầu, 4 lần nhả. Chỉ nhấp tiếp mới có yêu cầu thứ 6. |
| ef8BLF | UI-04 | PASS 325,776 và 345,070 s. Chín cấu hình × ba trạng thái, gồm xoay dọc và lề giả lập. Chín vùng chạm ≥44 px giữ vị trí và đúng một ô được chọn. Đã mở Pause, Túi đồ và bốn tab Nhật ký. |
| dyxbhU | P13 khóa thật | PASS 167,039 s. Lăn chọn Tưới nước rồi về Chọn hạt, E mở túi, lăn và phím 3, kho chưa đổi. Nhấp trái gieo cà rốt rồi đổi tay ngay. Xác nhận trên plot-2, trừ đúng một hạt, tưới, cầm túi lại. I nhả khóa, đóng không tự khóa. |
| g1QT9M | H17, H08, U01, U04, U08 | PASS desktop 196,021 s và touch giả lập 209,011 s. Hệ điều hành giảm, trong game Tắt giảm toàn cục. Nhóm lửa, đổi Lửa và khói độc lập với Giảm rung camera, hướng dẫn và bỏ qua. H17 bắt đầu và kết thúc đúng một lần. Khoảng giữa hai mốc lần lượt 9,974 và 7,945 s trên phần mềm. Chưa đạt bằng chứng thời lượng mục tiêu khoảng 5 s trên GPU đích. |
| WAFsgu, InVKcP | W10, settings hỏng | PASS 49,367 s và 44,766 s. Chỉ một yêu cầu dự báo, không gửi vị trí khi từ chối. Thiết lập hỏng được giữ nguyên khi dùng giá trị tạm cho phiên. |

### Bằng chứng trực quan

Hai lệnh `--review` hoàn thành hành trình có exit 2 theo quy định. Không dùng review làm PASS nghiệm thu. `q94kYI` trước đó FAIL khi poll focus qua giao thức sau Enter trong 10 s. Snapshot đã ghi nút Pause active. `R2i7nA` quan sát ngay khi dialog bỏ thuộc tính open, yêu cầu focus và hiển thị đúng lúc đó, vẫn có hạn 10 s. Dùng phím Enter thật lần hai, kiểm cất và lấy lại 4 dâu tây. Kiểm cả sáu ô, tràn dọc và tâm từng nút Pause 1366 × 768.

| Nguồn | Tệp và nội dung | Mốc giây gốc, hệ số tua |
|---|---|---|
| R2i7nA · 75,497 s | [Pause](pause.webp) · [Clip](pause.mp4) | 32–66 ×4, 66–75 ×1,5 |
| FAbwpY · 92,077 s | [WASD](guide.webp) · [Thu gọn](idle.webp) · [Clip](mouse.mp4) · Desktop 740 × 416 khóa thật | 16–43 ×5, 43–55 ×2, 55–76 ×10, 76–91 ×2 |
| ef8BLF | [Thao tác](mobile-actions.webp), [Xem cây](mobile-inspect.webp), [Thanh hạt](mobile-seeds.webp) | Ảnh gốc UI-04 chuyển WebP. Lề giả lập ở ảnh đầu và cuối. |

Giữ [đối chiếu trước và sau về hành động và gieo hạt](../review.html) của D139. Clip D140 cắt từ video Playwright, H.264 không âm, tốc độ xem không dùng đo FPS hay độ trễ. Chưa có clip cùng kích thước 740 × 416 trước D140.


## Đối chiếu 11 ca FAIL của D139

Đơn vị giây cho từng ca Playwright, gồm thời gian dọn dẹp. Kết quả mới không thay đổi lịch sử cũ.

| Ca | 6zQZFP · D139 | wAWthb · D140 lần 1 | 24thTN · D140 lần 2 | Xyu20K · delta |
|---|---:|---:|---:|---:|
| PB-02 | FAIL 190.87 | FAIL 89.35 | FAIL 112.62 | FAIL |
| P13 từ chối | FAIL 185.18 | PASS 113.19 | PASS 132.75 | CACHED_PASS |
| P08 | FAIL 188.28 | FAIL 85.68 | FAIL 106.72 | FAIL |
| SAVE-03/04 | FAIL 242.04 | PASS 117.45 | PASS 113.42 | PASS 116.68 |
| Pause 1366 | FAIL 127.91 | PASS 63.38 | PASS 66.22 | PASS 71.21 |
| UI-04 luống | FAIL 61.89 | PASS 313.75 | PASS 336.75 | PASS 336.73 |
| UI-04 HUD | FAIL 83.56 | PASS 350.69 | PASS 332.21 | FAIL 127.5 |
| PA-01 | FAIL 188.05 | FAIL 99.3 | FAIL 113.28 | FAIL |
| WebGL2 1366 | FAIL 130.7 | PASS 94.06 | PASS 96.72 | CACHED_PASS |
| Settings lỗi | FAIL 71.17 | PASS 46.55 | PASS 46.84 | CACHED_PASS |
| W10 | FAIL 70.91 | PASS 55.13 | PASS 44.8 | CACHED_PASS |

**Lưu, focus và giao diện.** Ở D139, SAVE-03/04 hết tổng 240 s khi vào lại nhiều lần, Pause chờ mở Lưu & khôi phục, P13 chờ Tiếp tục, hai UI-04 hết 15 s khi đọc nút Tiện ích trước chạm. Trên SwiftShader nhiều lần gọi Playwright nối tiếp có thể tiêu tốn nhiều khung hình. Đọc WebGL2, số lần H17, hiển thị canvas và footer cùng trạng thái hai nút trong lượt bàn giao. Bắt focus lúc dialog đóng. Đọc tâm nút cùng điều kiện bấm được rồi dùng chuột hoặc chạm thực qua Playwright. Vẫn kiểm vị trí, cỡ, trạng thái bấm, vật cản và nội dung sau thao tác. Không thấy bằng chứng cần đổi bố cục Pause hoặc Mobile V3.3 A.

**WebGL2, settings và W10.** D139 lần lượt hết giờ khi chụp, khi chờ khung hình và khi gửi Esc. Gắn quan sát lúc footer xuất hiện, vẫn yêu cầu hai khung hình, canvas hiển thị và ngữ cảnh còn hoạt động trong scene. Dùng một lần chờ cả footer và WebGL trong open. Không đổi chính sách thời tiết, ghi settings hay shader. Tám hành trình trên hoàn thành ở cả hai lượt rộng D140. Kết quả phù hợp với giả thuyết chi phí các lệnh chờ, không chứng minh từng timeout cũ cùng một nguyên nhân.

**UI-04 HUD còn FAIL.** C ef8BLF và hai lượt D rộng đã qua trên cùng mã game. Delta cuối chạy lại suite vì sửa đăng ký focus Pause. Sau khi ẩn HUD, Playwright đã đếm đúng một nút điều hướng. Snapshot tại lỗi ghi nút Hiện giao diện active, nhưng phép đọc tâm nút bằng giao thức trình duyệt không hoàn thành trong 10 s. Chưa có bằng chứng xác định nguyên nhân. Không hạ điều kiện hoặc dùng lượt qua trước thay FAIL này. Lượt quay chẩn đoán Xc7vqk FAIL sau 54,060 s khi đo nút Tiện ích đầu tiên, trước khi ẩn HUD. [Khung 44 s](mobile-hud.webp) từ video cho thấy nút Tiện ích trên màn hình. Không quan sát được bước hiện lại để loại trừ vật cản. Chưa phân loại là lỗi phần cứng.

**PB-02, P08, PA-01.** D139 chờ nút tiện ích hoặc tư thế hiên, lần 1 hết 10 s khi đo riêng tâm nút reset. Lần 2 lấy vùng nhấn ngay khi xác nhận tư thế đứng. Yêu cầu đúng một nút hiển thị, có thể dùng, không bị che. Vẫn nhấp bằng chuột và đọc lại ma trận camera ở hiên. Cả ba sau đó FAIL ở walk 12 s. Lượt hẹp PA-01 5FuMFA cũng FAIL tại đây. Trace PA-01 lần 2 ghi nhấp reset tại 72,115 s, HUD Hiên nhà tại 75,833 s, các khoảng khung hình tiếp theo 2,859–3,483 s. Ở 60 Hz và tối đa 5 tick/khung, vận tốc đi bộ 2,65 m/s cho tối đa khoảng 0,221 m mỗi khung. Khoảng khung hình này có thể giải thích việc không kịp đi 4,83 hoặc 18,2 m. Phép đối chứng W độc lập dừng ở waitForFunction 15 s, events và errors đều rỗng. Chưa xác định nguyên nhân theo D108. Không đổi ba FAIL thành BLOCKED_ENVIRONMENT. Chưa xác minh thu hoạch và rollback, giữ cần tức thì, dừng và nhảy ở bến trong các ca này.

## Nghiệm thu D108

**Development Acceptance · PARTIAL.** Chủ dự án chỉ giao tinh chỉnh PR #27. T2 Extended do UI, input và lưu. 126 ID Chromium, 36 chạy mới trong mỗi lượt rộng. PB-05A ước 1458 s trên 79 mục khớp. Không cộng kết quả C hoặc review vào D.

| Run | Đầu vào và thời gian | Chromium |
|---|---|---|
| wAWthb | Sau sửa runtime và tests, 2673,95 s | 33 PASS, 3 FAIL tại nút reset, 90 hoãn |
| 24thTN | Chỉ sửa support.ts nên khóa dùng chung đổi, 2807,96 s | 32 PASS, 3 FAIL tại walk, 1 FAIL Pause 667, 90 hoãn |
| Xyu20K | Delta inventory.spec.ts, 1170.63 s | 17 PASS mới, 15 CACHED_PASS, 3 FAIL giữ từ 24thTN, 1 FAIL HUD mobile, 90 hoãn |

Lần 2, ca Pause 667 × 375 trượt vì lệnh Enter có thể tới trước lúc gắn MutationObserver. Khi đó dialog đã đóng, observe nhận null. Không có thay đổi sản phẩm sau lượt rộng đầu. Đã bắt buộc chờ xác nhận đăng ký trước Enter, vẫn bắt focus tức thời với hạn 10 s. C run-NuTMGY qua 2/2, lần lượt 43,980 và 51,512 s. Delta chạy lại file inventory, giữ lỗi đi bộ cùng đầu vào, không thử lại ba lỗi đó.

Static, typecheck, lint, build và 86 selector đạt. Hai lượt rộng qua 647/647 unit, delta dùng lại 27 file unit và build. Nhóm integrity 13/13. So với 24 PASS, 11 FAIL, 90 hoãn trước đó, có bảy ca cũ đạt trong delta cuối và thêm một ca mới về desktop nhỏ. Ba lượt D exit 1, giữ checkpoint mở.

| Chi phí production | Byte D139 → D140 | Gzip mức 6 D139 → D140 |
|---|---:|---:|
| Entry JS | 440532 → 441297 | 147213 → 147443 |
| CSS | 124470 → 124408 | 24311 → 24308 |
| Lake JS | 1241185 → 1241178 | 368501 → 368516 |
| Tổng | 1806187 → 1806883 | 540025 → 540267 |

Tăng 696 byte, gzip tăng 242 byte, nén từng tệp với node:zlib. Chunk Lake vẫn trên 500 kB. Không thêm việc đo DOM trong vòng lặp render của game. Chưa kết luận hiệu năng GPU từ SwiftShader.

### Lệnh chính

```sh
npm run test:plan -- --mode delta --session shell102 --workers 1
npm run test:dev -- --session shell102 --workers 1
npm run test:targeted -- --session shell102 --workers 1 --suite tests/unit/controls.test.ts --suite tests/unit/target.test.ts
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/inventory.spec.ts --name "SAVE-03 SAVE-04"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/inventory.spec.ts --name "UI-04"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/controls.spec.ts --name "P13 denial"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/controls.spec.ts --name "P13 plot wheel"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/controls.spec.ts --name "U01 U04 U08"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/controls.spec.ts --name "P13 compact mouse" --review
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/inventory.spec.ts --name "UI-01 desktop 1366" --review
npm run test:delta -- --session shell102 --workers 1 --reason "Read the P07 launcher hit region with the standing camera in the same frame; verify reset, distinguish 12s walking stalls with the independent W probe"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/inventory.spec.ts --name "Pause focus" --reason "Await observer registration before Enter on both Pause sizes and retain synchronous focus assertion"
npm run test:delta -- --session shell102 --workers 1
npm run test:report -- --session shell102
```

Các lệnh trên mô tả lựa chọn. Các lượt thử giả thuyết mới có thêm `--reason` theo giả thuyết ở từng mục. Giữ checkpoint D mở. Không tự retry.

### Release Acceptance · PARTIAL

Phase 11 hoặc trước release, dùng Chromium GPU thật, ưu tiên Iris Xe. [Queue](hardware-shell102.json) có 97 ID, gồm 10 ưu tiên. 90 hoãn và 7 cần đối chứng dù đã chạy trên Cloud. P1 inventory một lượt 30 s, cùng điều kiện shell102. Trường head là f65cb83 vì chạy trước commit trên diff. Dùng đúng checkout chứa mã và test của D140, kiểm source hash, không gộp queue D139.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.2/final/hardware-shell102.json test-results/hardware-shell102.json
npm run test:hardware -- --queue test-results/hardware-shell102.json --workers 1
```

Ưu tiên kiểm ẩn và hiện HUD ở 926 × 345, tái hiện ba lỗi đi bộ và đối chiếu tick, vị trí, thao tác sau khi tới đích, lưu và thưởng. Kiểm quyền trình duyệt thật, thiết bị lai, thoát lock và chuyển tab, H17 và hiệu ứng, Android/iOS xoay màn hình, safe area, vuốt thanh hạt, trình chọn tệp và khôi phục sau đóng ứng dụng. Giữ gate D137–139 cùng các FAIL/PARTIAL trước. Chưa mở 10.3.

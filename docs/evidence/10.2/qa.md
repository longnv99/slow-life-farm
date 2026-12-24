# UI-02 · Kiểm thử và giới hạn

[Thao tác](README.md) · [Ảnh và video](review.html) · [Hàng đợi nguồn](hardware-shell102.json) · [10.1A trước đó](../10.1A/final/regression.md)

## Điều kiện

Main sau #26 tại `975ae53c0a78a64a19bc309bdc0b9788bacee3b2`. Mã phiên `shell102`, Cloud Linux, Node 24.22.3, Playwright 1.66, Chromium 156.0.8078.79, WebGL2 SwiftShader. Một worker. Production Vite, V2 mô phỏng 10 giờ, Low cho clip. Hình từ test tự động trên game thật. Không thay shader, thời gian, hành vi mô phỏng hay API Pointer Lock. Thư mục `run-…` bên dưới nằm trong `test-results/` trên máy chạy. Chỉ lưu bằng chứng chọn lọc vào repo.

## Chi phí theo cùng cách nén

| Tệp dist | Trước, byte | Sau, byte | gzip mức 6 trước | gzip mức 6 sau |
|---|---:|---:|---:|---:|
| Entry JS | 432393 | 440532 | 143516 | 147213 |
| CSS | 120581 | 124470 | 23611 | 24311 |
| Lake JS | 1241009 | 1241185 | 368535 | 368501 |
| Tổng | 1793983 | 1806187 | 535662 | 540025 |

Chênh lệch +12204 byte, gzip +4363 byte. Gzip qua `node:zlib.gzipSync`, cùng bộ JS/CSS trước và sau. Cảnh báo Vite chunk Lake vượt 500 kB đã có. Không thêm nguồn asset hoặc thư viện. HUD so sánh ID, slot, giống và các trường hiện có trước khi đổi giao diện. Đặt hẹn thu gọn khi thao tác, không đo kích thước DOM mỗi frame. Chưa có số GPU so sánh. Giữ P1 inventory 30 giây và đối chiếu base cùng điều kiện trên phần cứng. Không dùng tốc độ clip để ước lượng FPS.

## Lượt hẹp và review

- B `test:dev` run-9OruJW qua static, TypeScript và lint. Đã sửa kiểu của fixture đếm hạt trước lượt này. C `test:targeted` run-eTauhO qua 165 ca trong controls, input, target, camera, farm-session. `test:strategy` 86/86. C run-qMG6Cp qua 2 ca menu UI-02, gồm duplicate New, hủy, giữ checkpoint và phục hồi sau lỗi tải chunk. Sau đó bổ sung đối chiếu thay đổi tùy chọn OS ngay trong phiên.
- Review trước sửa chỉ thêm hành trình kiểm vào base. run-0Hvisa hết 390 s trong quãng đi ở độ phân giải cao. run-5Kgorc bị chặn bởi khóa preview cũ, chưa chạy ca. Kiểm tiến trình và cổng trước xử lý, dùng subreaper theo Cloud. run-BwMpH3 chạy hết với quãng đi 320×180 rồi phục hồi 960×540. Cùng plot-2 đã xới. Trong khóa thật con lăn không đổi mục đang tô, phím 3 mở lưới. Đây là tái hiện lỗi.
- Sau sửa run-La1KiS đã đổi được mục và hạt. HUD đã hiển thị cà rốt, truy vấn poll IndexedDB hết 10 giây. Sửa chồng chữ gợi ý, cập nhật HUD ngay khi đổi dụng cụ/giống và kiểm lần lượt phản hồi đã gieo rồi snapshot đã ghi. Giữ nguyên giới hạn và kiểm kho.
- H17/H08 run-vfbs7m nhóm được lò rồi cả hai hết 390 s ở Pause. run-kWPZ04 chỉ giảm viewport đoạn đi xuống 384×216, desktop hết giờ khi chụp sau Bỏ qua, touch khi mở Cài đặt từ Pause. run-dM5LvB kiểm tâm nút không bị che, chạm/nhấp trực tiếp, chạy nhanh đầu lối đi, bỏ ảnh trùng. Desktop chạy hết, touch chạm Bỏ qua ở 389,27 s rồi timeout 390 s trước xác nhận cuối. Giữ các lỗi review. Không dùng review để cấp PASS.
- Desktop 800×530 Tiếp tục, touch giả lập 667×375 Chơi mới. Di chuyển trong cả hai clip dùng keydown/keyup W qua test, xoay bằng kéo chuột hoặc sự kiện cảm ứng CDP, nhóm lửa bằng E hoặc chạm. Kiểm H17 và các màn UI ở kích thước đích. Trong game chọn Tắt giảm toàn cục dù Chromium giả lập OS giảm, Giảm rung camera bật. Sau H08 lần lượt tắt chuyển động lò và tắt giảm rung, lò vẫn cháy. Hai clip này đối chiếu trạng thái, không phải đo dao động camera cùng tick.

### Từ chọn chơi đến lệnh đầu

Trace `run-vfbs7m` cùng viewport từ đầu đến cuối, đơn vị giây tính từ `farm:enter`. `farm:frame` là callback main frame, `H17:complete` là tư thế đứng an toàn. Lệnh W gửi khi quan sát được footer. Cả hai ca sau đó mới hết giờ. Lượt sau có resize trước W nên không dùng thay thế số này.

| Hệ | Frame | H17 bắt đầu | H17 xong | W | Khoảng H17 |
|---|---:|---:|---:|---:|---:|
| Desktop | 17,880 | 17,925 | 28,151 | 33,239 | 10,226 |
| Touch | 14,557 | 14,576 | 23,891 | 28,459 | 9,315 |

SwiftShader có khoảng giữa frame nhiều giây. Trên hai lượt trên, thời gian thực vượt mục tiêu H17 khoảng 5 giây. Cần xác minh lại thời lượng, độ mượt, Skip và OFF trên máy đích. Giữ [các giới hạn VA-08C](../09.8C/README.md).

### P13 và trạng thái giao dịch

Kiểm tra P13 dùng khóa chuột thật của Chromium trên Cloud, không thay API bằng mock.

| Run | Kết quả và thay đổi điều kiện |
|---|---|
| VMICx7 | Review 960×540. Đổi hành động rồi dùng E. Đổi hạt bằng lăn và phím 3. Locator hết 10 giây chờ inspector sau nhấp trái. Khung 280 s đã có cà rốt và 5 hạt so với 6 lúc chọn. |
| 6sUh51 | Không quay, vẫn hết giờ ở inspector. |
| 4ZwW9d | Chuyển về bàn tay ngay sau gieo. Hết giờ chờ hành động Tưới nước. Snapshot tại lỗi có “Đang lưu túi đồ…”, thanh đã đóng và menu chưa mở lại. |
| 6QNT9r | C PASS 1/1, 271,326 s trong Playwright. Xác minh trên kết nối IndexedDB khác trước khi đối chiếu HUD đã xác nhận. Lựa chọn không trừ kho. Sau một lần gieo, plot-2 có carrot, seed-carrot giảm 6 → 5. Đổi về tay, nhấp Tưới nước, cầm lại túi bằng 3. Vẫn khóa. I mở túi nhả khóa, Esc đóng không xin lại. |

Lượt C không thay cho D và máy thật. Các lần hết giờ trước vẫn là FAIL của lượt tương ứng. Không có thay đổi schema, giao thức ghi hoặc tăng timeout để xử lý tình huống này. Cần kiểm độ trễ xác nhận ghi và phản hồi UI dưới tải trên máy thật.

### Nguồn clip và ảnh

- Before · BwMpH3 từ giây 154, After · VMICx7 từ giây 177, tốc độ ×4. Ảnh thanh khi mở trích từ video 800×450 ở giây 231. Ảnh khi thu gọn từ screenshot riêng. Cùng ô, loại đất và cấu hình. Vị trí dừng chân có sai khác do lấy mẫu frame nên không dùng để so pixel. Hai clip dừng trước phần mở Túi, xem xác nhận cuối ở 6QNT9r.
- Desktop và Touch · Montage từ hai lượt review. vfbs7m cho menu ×0,5, bỏ đoạn chờ đen, H17 ×2, đi tới lò ×18 và lò ×6. Cắt sang dM5LvB tại cùng lò cho Pause và cài đặt ×0,75 rồi hướng dẫn ×6. Lượt đầu trước thay đổi cập nhật HUD tức thì khi đổi slot, lượt sau cùng mã runtime với D. Không nội suy chuyển động, không dùng audio. Ảnh Pause từ kWPZ04 cùng mã runtime. Các clip có thể nhảy qua khung H17 trên SwiftShader. Xem thêm [bản tham chiếu H17 trước đây](../09.8C/full.mp4).

## Kết quả D108

**Development Acceptance · PARTIAL.** Chủ dự án cho phép mở 10.2 theo D85. Bản triển khai và review dừng ở đây. C run-NAh4gR không quay, touch PASS 1/1, 369,196 giây, kể cả Bỏ qua và đếm đúng một lần H17 sau Pause. Các ca mới chạy hẹp trên SwiftShader vẫn phải kiểm ở 11. Không nâng kết quả D dựa trên lượt C.

**D · run-6zQZFP · exit 1.** Plan sau sửa gồm 22 tệp, T2 Extended do shell, input, UI và lưu dữ liệu. P1 inventory do đổi HUD, không thay mô phỏng hoặc camera. Dự kiến 15–30 phút, khớp 79 ca PB-05A 1458 giây, 23 ca D107 873 giây. 125 ca cần kiểm, dự kiến 35 mới, 0 ca tái dùng, 96 cần máy thật kể cả 6 ca mẫu. Thực tế 3471,40 giây, dùng lại build từ run-6sUh51. Static, selector 86/86, typecheck, lint, 644/644 unit trong 27 tệp đạt. [Đối chiếu đủ 125 ca Chromium](matrix.md) · **24 PASS, 11 FAIL, 90 DEFERRED_HARDWARE**. So với D137 theo tên, cả 10 ca PASS vẫn qua, 13/24 ca từng FAIL qua trong lần này, 11 vẫn FAIL, 87 ca cũ vẫn hoãn. Bốn ca mới gồm S06 PASS và ba ca phụ thuộc máy. Không coi khác biệt giữa các lượt Cloud là bằng chứng đã sửa lỗi cũ.

| Phạm vi | Kết luận theo bằng chứng |
|---|---|
| U01–02, U06–08, H17, P07 | PASS từng ca menu chưa vào game, lựa chọn theo OS / Bật / Tắt, giữ lựa chọn, credits, focus, hủy và thay thế hai lần bấm, fallback chunk, lifecycle, mất WebGL, Skip, OFF, tắt âm và chạm lặp. C có phát lại hướng dẫn. Chưa đạt toàn bộ mục tiêu thời gian. |
| U03–05, P13 | PASS hai hành trình native lock, Esc, fullscreen, Kéo và trở lại sau Túi. FAIL P13 từ chối quyền / focus chờ Tiếp tục 180 s. Pause 667 qua, 1366×768 FAIL chờ Lưu & khôi phục 120 s. |
| Mobile V3.3 | PASS menu và thay đổi cỡ trước vào game, 667×375 WebGL2. Hai UI-04 FAIL khi đọc tọa độ Tiện ích 15 s trước chạm. Chưa kiểm hết luống, chín hạt, an toàn vùng chạm hoặc ẩn / hiện. |
| SAVE-01–05, S06, FISH-05 | 12/13 ca integrity PASS, gồm hỏng current, mất current, full bag, rollback, lỗi quyền, revision cũ và thẻ thứ hai. FAIL hành trình SAVE-03/04 tổng hợp ở 240 s, có ảnh xác nhận reset, cuối ca còn dialog Lưu & khôi phục. Chưa xác nhận toàn bộ vòng nhập lại. Không có bằng chứng mất dữ liệu. |
| Gameplay | PB-02, P08, PA-01 FAIL tại đường về hiên, 180 s mỗi ca. Chưa xác minh phần thu hoạch, cast, nhảy và dừng phía sau. |
| Khác | FAIL desktop WebGL2 khi chụp ảnh 120 s, cấu hình hỏng khi chờ khung 60 s và W10 khi gửi phím 60 s. Fallback thiếu WebGL2 PASS. |

Tất cả 11 ca trên hết giờ. Nguyên nhân từng ca chưa được xác định. Giữ nguyên các trạng thái trước đây, kể cả [24 FAIL D137](../10.1A/final/matrix.md), [D138](../10.1A/hotfix/README.md), VA-08C và các lần kiểm hẹp lỗi. Không retry diện rộng, không tăng giới hạn.

### Lệnh chính

```sh
npm run test:plan -- --session shell102 --task sub-phase --base 975ae53 --scope shell,input,settings,save,ui --workers 1 --perf P1 --route inventory --conditions shell102
npm run test:dev -- --session shell102 --workers 1
npm run test:strategy
npm run test:targeted -- --session shell102 --workers 1 --suite tests/unit/controls.test.ts --suite tests/unit/input.test.ts --suite tests/unit/camera.test.ts --suite tests/unit/farm-session.test.ts --suite tests/unit/target.test.ts
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/inventory.spec.ts --name "UI-02"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/controls.spec.ts --name "P13 plot wheel"
npm run test:targeted -- --session shell102 --workers 1 --suite tests/browser/controls.spec.ts --name "touch UI-02 U01"
npm run test:changed -- --session shell102 --task sub-phase --base 975ae53 --scope shell,input,settings,save,ui --workers 1 --perf P1 --route inventory --conditions shell102
npm run test:report -- --session shell102
```

Plan A và D cùng cờ. Chỉ thêm `--review` khi lấy ảnh P13 và “U01 U04 U08”. Các giả thuyết thử lại có `--reason` theo từng lượt nêu trên. Report trước delta ghi 16 lượt, 51 lần chạy ca browser và 809 lần qua unit tính cả kiểm hẹp. Không cộng lặp vào D. Delta tài liệu giữ nghĩa vụ D chưa đóng.

### Release Acceptance · PARTIAL · Phase 11

Giữ chặn nghiệm thu luồng giao dịch, lưu / nhập và điều khiển chưa qua. Không khẳng định đã đạt Mobile, save, hiệu năng hay thiết bị thật. Ưu tiên lỗi gây mất dữ liệu, sai thưởng và mất điều khiển. Không gộp queue khác mã nguồn. Từ checkout có cùng mã runtime và test với PR này, dùng bản sao [queue nguồn](hardware-shell102.json). Trường head ghi 975ae53 do chạy D trên diff trước commit. Đối chiếu source hash của queue, không chạy trên base trống.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.2/hardware-shell102.json test-results/hardware-shell102.json
npm run test:hardware -- --queue test-results/hardware-shell102.json --workers 1
```

104 ca gồm 90 hoãn, 11 FAIL và 3 startup qua trên Cloud cần đối chứng. Có 17 ưu tiên. Giữ kết quả từng phần và remaining.json nếu có. Xác minh riêng GPU Chromium, Iris Xe, P1 30 s và thời điểm mở lần đầu / lặp. Kiểm tay Chrome, Edge, chuột và touch lai, trackpad, mất quyền, blur sát chuyển cảnh, Esc, Android và iOS thật, xoay, notch, thu phóng và trình đọc màn hình. Đối chiếu cùng tick khi đổi riêng giảm rung, FOV động cả hai trạng thái, H06, H17 đủ / tĩnh / bỏ qua / tắt, tay, nước, gió, vật nuôi, lò, rung thiết bị, âm, câu và đáp đất. Kiểm offline, save hỏng, quota, mất khóa và giao dịch chờ ở cả hai lối vào. Xét lại trước release. Chưa mở 10.3.

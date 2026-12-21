# 10.1 Refinement · Final QA · Draft PR #24

Ngày 21/12/2026 · [PR #24](https://github.com/longnv99/slow-life-farm/pull/24) · session `final24`. Khi bắt đầu, HEAD local, origin và PR cùng ở `96010ac5924705c3f64a026e72c006c895fe6369`. Chủ dự án đã chấp nhận thiết kế. Phạm vi mới chỉ sửa kiểm thử và tài liệu. Giữ nguyên runtime, camera, gameplay và save.


## Đánh giá

**READY_WITH_DOCUMENTED_HARDWARE_RISKS** · Có thể trình chủ dự án xem xét merge theo Development Acceptance. PR vẫn Draft. Chưa xác nhận hồi quy gameplay, cũng chưa có bằng chứng đầu cuối cho các thao tác sau những đoạn đi bộ bị giới hạn. Không tự nghiệm thu 10.1 hoặc chuyển phase.

- **Development Acceptance · PARTIAL.** Có thể tiếp tục công việc độc lập nếu chủ dự án duyệt. Chưa coi thu hoạch có lỗi ghi, câu giữa hai frame, nhảy ở bến hay hai hành trình P10 là đạt. Nếu tái hiện trên GPU thật hoặc có sai lệch dữ liệu, chặn phần liên quan để điều tra ngay.
- **Release Acceptance · PARTIAL.** Giữ D108 và các gate đang mở. Iris Xe, GPU thật, Android/iOS, touch tự nhiên, safe area, bàn phím ảo, zoom trình duyệt, FPS và nhịp khung, GPU, blur và hiệu năng H17 còn UNVERIFIED tới Phase 11 hoặc trước release.

## Đối chiếu kết quả

| Ca | Mốc 96010ac | Nguyên nhân | Thay đổi kiểm thử | Kết quả mới | Rủi ro còn lại |
|---|---|---|---|---|---|
| PB-02 chuột | FAIL tại ma trận đứng | TEST_SYNCHRONIZATION trước P07 | Tách bước và cấp thời gian khởi động đã đo | FAIL 190,6 s, hết 180 s khi nhả W | Chưa thử ghi lỗi, thu hoạch, reload trên đường này |
| P08 C01–03 | FAIL khi click P07 | TEST_SYNCHRONIZATION | Cùng kiểm tra P07 | FAIL 188,3 s, hết 180 s khi nhả W | Chưa tới thao tác chọn cần và nhấn chuột |
| PA-01 bàn phím | FAIL khi click P07 | TEST_SYNCHRONIZATION | Cùng kiểm tra P07 | FAIL 157,5 s, walk 12 s tới z = −18,2 | Chưa tới nhảy, dừng và ngắt ở bến |
| Loading | FAIL chờ Bỏ qua, selector có thể đếm Pause đóng | TEST_SYNCHRONIZATION và TEST_REGRESSION | Quan sát lúc mount, tách dialog, đối chiếu save và gom kiểm tra HUD | PASS · 114,7 s | Chi phí khởi động trên máy thật |
| VA-08C lifecycle | FAIL tại P07 sau phục hồi | TEST_SYNCHRONIZATION | Chờ sự kiện mất context, khôi phục, P07 và reload | PASS · 150,1 s | Cần đối chứng mất context trên GPU |
| VA-08C touch | FAIL chạm muộn | ENVIRONMENT_LIMITATION trên SwiftShader | Đưa burst thật vào giữa hai frame trên SwiftShader | PASS · 104,5 s có điều khiển | Tự nhiên vẫn FAIL trên Cloud, máy thật UNVERIFIED |
| P10 toolHelp=false | Chưa chạy | ENVIRONMENT_LIMITATION trong walk | Đối chứng tăng trưởng và đổi mục tiêu | C FAIL 148,4 s, walk 12 s | Bản assertion cuối cần GPU |
| P10 toolHelp=true | Chưa chạy | ENVIRONMENT_LIMITATION trong walk | Cùng điều kiện | C FAIL 160,4 s, walk 12 s | Bản assertion cuối cần GPU |

PB-02 và P08 đều đi qua hai ma trận và nút P07 trước khi hết giờ ở `support.ts:197`, trong `finally` nhả W của đoạn đầu. Lỗi lúc thoát che kết quả chờ. D108 ghi `other-timeout`, không suy thành `walk-timeout`. Số đo độc lập bên dưới cho thấy giới hạn tick trên cùng renderer. Nguyên nhân riêng của từng lần nhả W còn UNVERIFIED. Không có dấu hiệu đủ để sửa camera hay gameplay.

PA-01 có trace H17 hoàn tất 26,896 s, bấm reset 113,879 s, Hiên nhà 116,966 s. Timeout thực sự trong chờ W 12 s. ENVIRONMENT_LIMITATION phù hợp với đối chứng độc lập. Chỉ một trong ba lỗi đi bộ ở D khớp bộ phân loại này. Không tự đổi FAIL thành BLOCKED_ENVIRONMENT.

## Chẩn đoán trên bản production

Chromium 156.0.8078.79, WebGL2 ANGLE SwiftShader, một worker. Số đo dưới đây là thời gian trong từng lần mở trang. Không suy ra FPS hay chi phí GPU vật lý.

| Mốc DOM trong khi giữ rồi thả sự kiện đọc IndexedDB | Dialog tồn tại | Mở | Hiển thị | HUD và renderer |
|---|---|---|---|---|
| Đang đọc bản lưu… | `dialog.cozy.pause` | Không | Không | 0 HUD, không canvas, focus BODY |
| Đã đọc | `dialog.cozy.landing` | Có | Có | Tiếp tục, không HUD, canvas hay H17 |
| Đang mở nông trại… | Không | Không | Không | Chưa tương tác được, canvas được tạo sau khi vào |
| Bỏ qua | `dialog.cozy.question` | Không | Không | Có canvas, chưa có footer |
| Nhà gỗ | `dialog.cozy.pause` | Không | Không | HUD nhận phím và nút reset trúng hit-test |

Bản lưu mẫu revision 1, farmClock 0. Trong test, trang đọc độc lập đối chiếu toàn bộ snapshot trước và sau khi hiện menu trên reload. Lần đầu mở menu chưa có bản lưu. Cả hai lần đều đợi người chơi chọn. Tách `dialog[open]` và `dialog:visible` khỏi HUD. Kiểm tra cả hai khi chờ đọc và chờ Lake, kiểm tra Shift chưa được gắn với gameplay, phím i và h không mở gameplay. Trạng thái `.save-error` và `.landed` có đường recovery riêng trong `enterFarm`. Ở luồng bình thường cả hai đều phải vắng mặt.

**Đối chứng góc nhìn** · V2 Low 1366 × 768. Tiếp tục 0,784 s, canvas 1,092 s, Bỏ qua 17,638 s, H17 bắt đầu 17,669 s và hoàn tất 27,904 s, HUD 27,943 s. Khoảng cách khung lớn nhất lúc mở là 14,718 s, gồm công việc WebGL. Chưa tách riêng chi phí biên dịch shader. Ma trận chính lấy từ `trackScene`, loại gương. Camera đứng (x, y, z, yaw) = (1,35 / 2,13 / 8,51 / 0,26690), đúng với `atan2(1.78, 6.51)`. P07 nhận pointerdown và click ở 83,47 s, ma trận sau reset ở 87,07 s là (0 / 2,13 / 0 / 0). Tính cả lượt xác nhận qua Playwright mất 100,09 s. Trình quan sát chẩn đoán đầu tiên đọc focus trước khi có body, phát sinh một lỗi ở script đo. Không dùng lượt đó để kết luận trang không lỗi.

`open` đợi Menu, WebGL có CURRENT_PROGRAM và màn hình thích hợp. `porch` đợi HUD, kiểm ma trận đứng rồi click qua Tiện ích nếu cần, sau đó kiểm ma trận hiên. Giữ nguyên các điều kiện, cách nhắm và giới hạn 12 s của từng đoạn đi bộ. Tách bước H17/P07 ở đúng các hành trình cần kiểm, ngân sách tổng 180 s gồm khoảng 100 s đến reset và phần hành trình cũ 60 s. Không sửa helper dùng chung. Không tìm thấy bằng chứng sai góc nhìn hoặc nút bị che ở mốc đo.

**Lượt C** · `run-NzjdRd` Loading PASS 188,1 s, lifecycle PASS 157,6 s. Sau context lost 13,990 s, restored 14,069 s, HUD trở lại 27,493 s. Click P07 85,558 s, Hiên nhà 89,077 s. Hai lượt có reload dùng trần 240 s. Kiểm tra đầu vào Loading quan sát DOM ngay khi Bỏ qua hiển thị, xác nhận đã vẽ main frame, chưa có footer, rồi gửi Space thật và kiểm sự kiện được xử lý. Vẫn kiểm phím lặp và phím đầu tiên khi HUD gắn.

**Touch tự nhiên vẫn FAIL** · Cùng lượt C, 844 × 390 Low, dù đăng ký gửi chạm trước khi chọn menu, Bỏ qua ở 17,955 s, H17 kết thúc 28,057 s, ba touchstart tin cậy tới ở 31,207–31,208 s. Nút đã biến mất. `run-Ucbteo` kiểm tra chức năng giữa hai khung hình trong 107,2 s. Ba click thật vào Bỏ qua ở 14,501–14,504 s, H17 hoàn tất 14,524 s. Test chờ đợt chạm gửi xong mới nhả callback rAF tiếp theo, không thay đồng hồ hoặc ghi state game. Bản D giới hạn cách này cho SwiftShader. Trên thiết bị khác giữ nhịp gốc. Vẫn kiểm vùng chạm ≥48 px, ba touchstart, click trước handoff, slot Bàn tay, tắt âm thanh, tắt wake, reload và ngưỡng <100 ms. Ngân sách 180 s cho hai lần vào cùng thao tác cài đặt. Kết quả giữa hai khung hình chỉ xác nhận chức năng. Cần kiểm riêng độ trễ tự nhiên.

## Di chuyển và Action Menu

C `run-sxnA9I` · Hai ca P10 đã tới Hiên nhà. Cả hai đều dừng ở `gardening.spec.ts:154` → `support.ts:174` khi giữ W tới z = −4,83, trước Xem cây. Phép đối chứng tích hợp không kết luận được, timeout 15 s khi chờ footer dù có sự kiện HUD tại 25,599 s. Không sửa script phân loại hay kết quả của runner.

**Đối chứng độc lập, chỉ để chẩn đoán** · [Dữ liệu thô](walk-control.json). Cùng dist, Chromium, launch flags và SwiftShader, V2 mặc định, 1366 × 768, trang mới. Lặp lại phép quan sát DOM trên sau khi sửa script đọc focus. H17 từ 15,931 đến 27,488 s, HUD 27,511 s, hit-test đúng nút, click P07 87,860 s. Xác nhận ma trận reset, không có page error hay console error. Giữ W bằng `support.walk(page, 'w', -18.2)`, ghi log bằng listener của `scripts/test-probe.mjs` sau khi chờ được HUD thay vì dùng giới hạn khởi động 15 s của probe.

- Trạng thái luôn ready. Từ keydown 113143,5 ms đến frame 126255,4 ms, tick 85 → 110, 5 frame, z ≈ 0 → −0,844 m. Tốc độ quan sát 1,91 tick/s, có tiến lên nhưng không đủ tới vườn hoặc bến trong 12 s. Không thay trần 5 tick/frame, thời gian chờ, tốc độ hay vị trí.
- Kiểm lại bằng `slowTicks(trace, observed)` từ `scripts/test-environment.mjs` với renderer ghi trong plan, kết quả true. Đây là bằng chứng cho ENVIRONMENT_LIMITATION trong bước đi bộ, không chứng minh các bước tiếp theo đạt. Không thay control của D108 bằng log này.

**Đối chứng chức năng bổ sung trên production** · V2 Low, Chromium Mesa phần mềm, quy trình bước mô phỏng VA-09.9 trên dist. Điều khiển P07, WASD, đổi hướng, bấm nút thật, quan sát farm trong các bước tick có điều khiển. Luống 01 trống, 02 và 04 cùng trồng xà lách ẩm 10%, 03 chín để kiểm thu hoạch. Giữ kết quả này riêng với browser P10 và các phép đo thời gian.

| Kiểm tra | Quan sát |
|---|---|
| toolHelp tắt và bật | Xem cây hiện Xà lách, đã gieo, đất khô, ẩm 10%, sản lượng 2. Xem đất hiện Đất trống và hướng dẫn dùng cuốc. Quay lại đóng thông tin. |
| Tác động | Giữ Bàn tay, không trừ kho hoặc đổi trạng thái canh tác. Luống 01 giữ revision 0. Luống 02 có revision 7 rồi 8 qua hai lượt, bằng luống 04 và số giây mô phỏng ở từng mốc. |
| Mục tiêu | Đổi từ 01 sang 02 đóng thông tin cũ. Lượt chẩn đoán đầu còn thấy 1 thẻ khi vừa đổi hướng. Đợi thẻ cũ rời DOM rồi kiểm lại được 0. Unit P10 kiểm lệnh đã xếp hàng bị từ chối khi tia nhắm đổi, cho cả hai chế độ. |
| Thao tác | Xới đất chọn Cuốc và xới luống 01. Chọn hạt chuyển sang Túi hạt, chưa trừ hạt. Tưới nước chọn Bình tưới trên 02. Bón phân trên 02 đổi cờ đã bón, phân 6 → 5. Thu hoạch 03 bằng Giỏ tre, xà lách 0 → 2. Không ghi nhận lỗi trang. |

**TEST_REGRESSION tiềm ẩn** · Test cũ so revision cây với fixture trước khi đi bộ. Trong `src/farm/farm.ts`, mỗi pulse 1 Hz có thay đổi độ ẩm hoặc tăng trưởng đều cộng một revision. Bản sửa so sánh toàn bộ luống 01 với ban đầu và toàn bộ 02 với 04 (trừ id), kiểm revision của 04 theo activeSeconds, chờ một autosave mới sau thao tác. Thêm kiểm slot, quay lại và thay mục tiêu. Hai FAIL C xảy ra trước các assertion này. Bản có luống đối chứng được kiểm riêng như trên, chưa chạy trọn hai ca Playwright cuối trên máy thật. Không lặp lại đường đi bị giới hạn để lấy PASS.

## Phạm vi, thời gian và bàn giao D108

- A · diff so với `96010ac`, T2 Fast/P0 cho Loading. C · T1/P0. D giữ base tích lũy `c5f754e`, task fix, scope ui,inventory,input,save, T2 Extended/P1, tuyến inventory, conditions stable24. Không chạy T3, P2 hay P3.
- D `run-jQ3Oxo` FAIL typecheck TS2352 ở binding Playwright, đã sửa khai báo kiểu. Delta `run-te6bX9` chạy 7 ca, dùng lại 21. PASS lifecycle 161,7 s, touch 111,1 s, FISH-05 2,7 s. Giữ ba FAIL đi bộ. Loading FAIL 250,6 s tại `keyboard.press('i')` sau khi xác nhận HUD cả hai lần. Khoảng cách khung khi reload tới 19,184 s. Nhiều lần đọc độc lập nối tiếp khiến ca vượt 240 s. Gom dấu handoff trong một lượt đọc và chạy đồng thời các assertion độc lập, giữ thứ tự input và giới hạn 240 s.
- Delta `run-THcV9N` · ghi kết quả trong [ma trận](browser.md). Không chạy lại ba FAIL di chuyển không đổi. ESLint toàn repo, typecheck và 83/83 strategy PASS. Runner dùng lại production build và 505/505 test của 27 tệp trong plan. Giữ thêm 57 hands ngoài plan từ [stable24](stabilization.md), tổng phạm vi cũ 562/562. UI-01 mobile và desktop mỗi cấu hình 3/3, UI-02, 13/13 integrity (FISH-05 đã chạy lại), 63 cặp ảnh, 245 vùng ghép ≤ 4 px và 72 cấu hình responsive giữ nguyên phạm vi đã kiểm.
- Cộng thời gian runner C và D 40 phút 54 giây, gồm các lượt lỗi, không cộng lại PASS đã dùng. Chẩn đoán riêng ngoài runner gồm khoảng 100 s quan sát DOM ban đầu, 136 s đo W và 41 + 44 s đối chứng thao tác. Tách khỏi thời gian lập plan và cập nhật hồ sơ.

| Bước | Run | Kết quả runner | Giây |
|---|---|---|---:|
| C | `run-NzjdRd` | FAIL | 414.26 |
| C | `run-Ucbteo` | PASS | 115.34 |
| C | `run-sxnA9I` | FAIL | 355.09 |
| D | `run-jQ3Oxo` | FAIL | 29.07 |
| D | `run-te6bX9` | FAIL | 1125.27 |
| D | `run-THcV9N` | FAIL | 414.54 |

[Queue final24](hardware-final24.json) thay cho queue cũ ở fingerprint mới. Giữ [stable24](hardware-stable24.json) cho lịch sử. 91 ID cần GPU, gồm 9 ID ưu tiên (giảm từ 12). Sáu ca thăm dò nằm trong 91 ID, kèm P1 Inventory 1 × 30 s. Không cộng sáu ca hai lần. P10 thuộc các ca chờ phần cứng của D. Ưu tiên đối chứng thu hoạch và bảo toàn save, sau đó đi bộ, câu, P10 và H17 tự nhiên. Xem lại trước release hoặc ngay khi có thiết bị Phase 11.

```powershell
Copy-Item docs/evidence/10.1/refinement/hardware-final24.json test-results/hardware-final24.json
npm run test:hardware -- --queue test-results/hardware-final24.json --workers 1
```

Lệnh chính đã dùng với một worker. Đã lập test:plan trước mỗi lần chạy. C có hai lần lọc tên bổ sung cho Touch và P10.

```sh
npm run test:targeted -- --session final24 --suite tests/browser/loading.spec.ts --workers 1
npm run test:targeted -- --session final24 --suite tests/browser/loading.spec.ts --name "VA-08C repeated" --workers 1
npm run test:targeted -- --session final24 --suite tests/browser/gardening.spec.ts --name "P10 inspecting" --workers 1
npm run test:changed -- --session final24 --task fix --base c5f754e8597c6db54949db4c05364bdf5a8d39f9 --scope ui,inventory,input,save --perf P1 --route inventory --conditions stable24 --workers 1
npm run test:delta -- --session final24 --workers 1
```

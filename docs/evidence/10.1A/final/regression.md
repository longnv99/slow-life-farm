# Điều tra tám FAIL của bản review

[Kết quả D cũ](../tests.md) · [Từng ca D mới](matrix.md) · [Trace C theo frame](trace.json) · [Hồ sơ cuối](README.md)

## A · PB-02, P08 và PA-01

C chạy targeted một lần từng ID, Chromium 156.0.8078.79, Cloud, SwiftShader, 1 worker, cùng phiên look101a. Lý do riêng lần lượt là kiểm click P07 so với lần đi đầu, phân biệt sự kiện W với tiến độ tới bến trước giữ cần và kiểm W với ngân sách tick của walk. Thêm quan sát chỉ đọc, tạm thời vào trackScene của test theo cách D107 trong [test-probe](../../../../scripts/test-probe.mjs). Không sửa spec, world, tốc độ, chất lượng hay build game để thu dữ kiện. Gỡ quan sát trước lượt D. Dữ liệu C không cấp PASS.

```sh
npm run test:targeted -- --session look101a --workers 1 --suite tests/browser/contact.spec.ts --name "mouse PB-02 harvest" --diagnostic --reason "Read D107 tick, pose, lock, focus, hold and input queue to distinguish P07 reset click versus initial movement to first plot at original thresholds"
npm run test:targeted -- --session look101a --workers 1 --suite tests/browser/fishing.spec.ts --name "P08 C01" --diagnostic --reason "Read D107 tick, pose, lock, focus, hold and input queue to distinguish W delivery and progress before reaching dock or holding rod at original thresholds"
npm run test:targeted -- --session look101a --workers 1 --suite tests/browser/movement.spec.ts --name "keyboard PA-01" --diagnostic --reason "Read D107 tick, pose, lock, focus, hold and input queue to distinguish W reception versus insufficient simulation steps at walk deadline at original thresholds"
```

| Ca | D cũ | C trực tiếp sau sửa input | HUD (ms) | Tick cuối | Khoảng giữa frame (ms) |
|---|---|---|---:|---:|---:|
| PB-02 chuột | 180 s trong click Đặt lại góc nhìn sau cuộn | run-ggHt1z, 180 s khi click cùng nút, locator đã thấy nút | 60.907 | 40 | 8.376–21.228 |
| P08 C01–03 | 180 s trong walk, trang đóng khi keyboard.up | run-nEAiO8, 180 s đang chờ click nút P07 | 97.350 | 30 | 8.356–12.448 |
| PA-01 bàn phím | 12 s trong page.waitForFunction của walk | run-HnixSl, 180 s đang đợi nút P07 ổn định để click | 64.560 | 50 | 8.925–15.604 |

**Kết quả quan sát.** Tính từ HUD xuất hiện, ba trace C đều ready, có focus ở BODY, Kéo mặc định, không khóa chuột, không hold, không interrupted, không phím đang giữ, aimId rỗng, hàng lệnh trống. Mắt từ viewMatrix chính vẫn ở X 1,35 và Z 8,51, yaw 0,26690 và pitch đọc từ ma trận 0,085 rad. Không thấy pointerdown/up hay keydown/up kể từ HUD trong các mẫu này. Chưa tới reset X/Z/yaw 0, chưa tới lúc gửi W. Các khoảng trên dùng performance.now() của trang, khác thời điểm Playwright chạy và tháo context.

- **PB-02.** Trường hợp C dừng trước click reset hoàn tất. Chưa đến đích đầu Z −4,83 m, chưa nhắm ô 02 hay thu hoạch. Kiểm lại click P07, W, chọn giỏ, rollback của lần ghi lỗi và reload trên máy thật. Unit thu hai ô không thay kiểm tra IndexedDB này.
- **P08.** C chưa đi được tới lệnh W. D cũ đã tới helper walk, thông báo keyboard.up khi trang đóng không xác nhận lỗi nhả phím của game. Kiểm lại tới Z −18,2 m, chọn 6 và giữ trước tick, đúng 1 Charging, rồi Casting, hủy về Idle.
- **PA-01.** C dừng sớm hơn D cũ. Không đủ dữ kiện khẳng định vì sao walk cũ trượt. Kiểm lại W tới bến, quán tính, nhảy, reset rồi giữ Shift+W và blur. Đối chiếu phím, hướng, số tick và vị trí sau khi tiếp tục.

Các quãng frame dài và số tick tăng tối đa 5 mỗi frame phù hợp giả thuyết chậm trong khâu chuẩn bị. Chúng không chứng minh nguyên nhân mọi lần trượt. Không có đối chứng A mới cùng điều kiện trên main. [Hồ sơ trước #25](../../10.1/mobile-v33/final/comparison.md) có walk 12 s trên a4fa9a3 cho PB-02 và P08, khác mốc và điểm dừng. Không dùng nó để gỡ FAIL. So với main, input hiện có nhánh nhận delta khi khóa và dọn tương tác, còn logic đi, loop và các spec không thay đổi.

## B · Mobile V3.3

Tái dùng [đối chứng main 07e4f9b](../tests.md) cùng hai ID, trình duyệt, test, worker và ngưỡng. Không lặp diagnostic tìm PASS. Kết quả mới trong D do runner chọn.

| Ca | D cũ và đối chứng main | Giả thuyết và kiểm lại |
|---|---|---|
| UI-04 ngang nhỏ | D cũ hết 420 s tại geometry inspect dòng 751, thấy main. Main hết 15 s khi đọc Tiện ích dòng 653. | Thời gian qua nhiều lần đổi viewport có thể vượt tổng. Điểm dừng khác nhau, chưa loại trừ bố cục hoặc xử lý sự kiện. Kiểm lại thẻ, vùng an toàn, chọn hạt, thu hồi capture và xoay máy. |
| UI-04 HUD cố định | Cả hai hết 15 s đọc tọa độ Tiện ích đã hiện tại dòng 776 trước tap. | Có cùng lỗi trước khi tap, chưa có bằng chứng mất touch do sửa slot. Kiểm lại hit test, 9 ô, ẩn hiện, Túi, Pause và Journal. |

Các khác biệt với main gồm nhả chuột khi chuyển touch, bỏ sự kiện chuột tương thích và hàng chọn góc nhìn theo any-pointer. Lượt sửa cuối không đổi nhánh pointer capture, touchAim, vuốt, đảo tay, compact hay focus menu. Chỉ điều chỉnh CSS lời nhắc khi có con trỏ chính xác. Kiểm lại trên máy lai và 3 ngón, không suy xác nhận thiết bị từ phép đo bố cục.

## C · Ba ca gián tiếp

| Ca | Điểm dừng D cũ | Bằng chứng và giới hạn | Đối chứng tiếp |
|---|---|---|---|
| Scene 1366 × 768 | 120 s tổng sau log 11 phần tử và renderer | Đã qua phép kiểm biên, trace có khoảng frame nhiều giây. Có thể chậm cuối ca tại screenshot. Không xác nhận ảnh hoặc lỗi console. | Kiểm biên, ảnh và console cùng khung, so main bằng GPU thật. |
| Invalid local settings | 60 s tổng ở toBeVisible canvas trong openLake | Chưa mở Cài đặt. Bộ đọc dữ liệu lỗi giữ nguyên. Unit đọc controls cũ và Settings chỉ thêm trường boolean tùy chọn. Không kết luận đã qua luồng lỗi. | Dùng dữ liệu bị hỏng, đổi sensitivity trong phiên, kiểm chuỗi gốc còn nguyên. |
| W10 denied | 60 s tổng trong waitForControls chờ footer | Chưa tới kiểm fallback. Không thay weather, định vị hay thứ tự khởi động. Có thể chậm trước HUD. | Kiểm từ chối quyền, hiển thị và không truyền vị trí. |

Không chạy thêm ba lượt main riêng cho C. So mã với main, vòng đời PointerLook mới chỉ tạo khi có scene, không xin quyền khi mount. Adapter chỉ gắn sau khi playing và không stopped. Nhánh dọn quyền chờ chỉ hoạt động sau một request. Không có bằng chứng đủ để đổi renderer, weather hoặc logic lưu. Giữ bản ghi từng FAIL cũ kể cả khi lượt D mới khác.

## Đối chiếu D hiện tại

Mọi hàng dưới đây là so cùng ID với run-YiXDd5. Thời hạn ghi theo ngưỡng test hoặc thao tác, khác thời gian tổng gồm teardown. Không có lượt main mới. Các ca H17 trước đó PASS ngay trên nhánh #26. Chưa có đối chứng main khớp tải cho những lỗi mới. Các thay đổi ở lượt sửa tập trung sau khi vào chơi, không đổi trình tự tải hay test H17.

| Ca | D cũ → D mới | Điểm dừng, nhận định và việc cần kiểm |
|---|---|---|
| PB-02 | FAIL → FAIL | 180 s tại support.ts:142, page.waitForFunction kiểm pose ban đầu trước click P07. Có thể chưa đọc được ma trận đúng hạn. Chưa gửi W. Xác minh cả đường ghi và reload theo A. |
| P08 | FAIL → FAIL | 180 s tại support.ts:116 trong open, đợi footer. Chưa đến walk hay chọn cần. Kiểm từ lúc HUD nhận input và giữ sau chọn như A. |
| PA-01 | FAIL → FAIL | 180 s tại support.ts:116 trong porch, đợi footer trước kiểm pose. Trace thấy footer ở giây 145,5 phía test và khoảng frame tới 67,5 s. Chưa xác minh Playwright đã đọc được DOM kịp. Chưa tới lệnh W. Kiểm thời gian HUD sẵn sàng và hành trình ở A. |
| UI-04 ngang nhỏ | FAIL → FAIL | 15 s khi đợi evaluate tọa độ Tiện ích tại inventory.spec.ts:613,653. Trùng bước của main, sớm hơn D cũ. Chưa gửi tap này. Kiểm theo B. |
| UI-04 HUD cố định | FAIL → FAIL | 15 s tại inventory.spec.ts:613,776 cùng bước Tiện ích như cả main và D cũ. Đã đếm 4 nút, chưa tap. Đối chứng như B, không suy ra kích thước 9 ô. |
| Scene 1366 × 768 | FAIL → FAIL | 120 s tại scene.spec.ts:12,35, chờ footer, GL có program và 2 frame trong openLake. Chưa tới đo biên như D cũ. Kiểm readiness trước khi đối chiếu theo C. |
| Invalid local settings | FAIL → FAIL | 60 s tại scene.spec.ts:12,224, cũng đang chờ openLake trước khi kiểm canvas. Chưa kiểm dữ liệu lỗi, làm lại theo C. |
| W10 từ chối định vị | FAIL → FAIL | 60 s tại support.ts:116, weather.spec.ts:115, cùng bước đợi footer của D cũ. Chưa xác nhận fallback và không truyền vị trí, kiểm theo C. |
| H17 spawn | PASS → FAIL | 240 s khi đọc các cờ và performance marks sau khi thấy footer, loading.spec.ts:96,115. Chưa nhận kết quả evaluate để so với 1,1,1. Trace có khoảng frame 61,2 s. Đối chiếu main, timing HUD và gắn phím, kiểm cả lần tải lại. |
| H17 lifecycle | PASS → FAIL | 240 s tại loading.spec.ts:196. Đã khôi phục context và thấy HUD, hết giờ khi chờ data-skipped=true. Trace có khoảng frame 53,6 s, chưa thấy giá trị trái kỳ vọng. Kiểm lại Space trong H17, P07, pagehide/pageshow và reload. |
| H17 touch | PASS → FAIL | 180 s tại loading.spec.ts:271 chờ tap Tạm dừng sau khi đã xác minh 3 lần chạm, Nhà gỗ và Bàn tay. Trace có khoảng frame 41,3 s, có thể chậm ở bước giao sự kiện. Kiểm lại trạng thái nút, tap, tắt animation và reload trên touch thật. |
| SAVE-01 | PASS → FAIL | 120 s tại inventory.spec.ts:39,132 chờ nút Mở túi đồ được bật sau reload cuối. Đã kiểm rollback, pendingCatch null sau dblclick và snapshot previous. Chưa kiểm số cá, schema và sổ sau reload. Kiểm lại từ v5 trên IndexedDB máy thật, đối chiếu đúng 2 cá trong túi, 1 trong kho và kept 4. |
| SAVE-04 | PASS → FAIL | 240 s tại inventory.spec.ts:20,176 khi evaluate trong waitForPlay sau reload. Chậm quay lại HUD là giả thuyết. Chưa kiểm export, từ chối dữ liệu hỏng hoặc checkpoint nhập v5. Chạy nguyên luồng lưu và so snapshot. |
| LIFE-02 | PASS → FAIL | 120 s tại inventory.spec.ts:33,319 chờ footer lần đầu. Trace thấy footer ở giây 119 theo phía test, sát hạn. Chưa mở Túi. Đối chiếu thời điểm HUD, xác minh kho đầy và đúng 3 hạt sau nhấp đúp và reload. |
| SAVE-02 sửa từ previous | PASS → FAIL | 120 s tại inventory.spec.ts:20,402, waitForPlay bên trong confirmReplacement. Đã kiểm export dữ liệu hỏng và Hủy không ghi. Chưa xác nhận 45 xu và 12 trứng sau khôi phục. Kiểm lại sau reload với cùng bản lưu. |
| SAVE-03/04 | PASS → FAIL | 240 s trong keyboard.press Escape tại inventory.spec.ts:67,419. Nút Tạm dừng đã enabled. Không xác nhận giao đủ cặp down/up hay focus Tiếp tục. Kiểm event và focus với Kéo mặc định, sau đó lưu, nhập lỗi, hủy, tạo mới và nhập lại. |
| SAVE-05 Web Locks | PASS → FAIL | 180 s tại support.ts:48 và inventory.spec.ts:491 khi đợi giao diện trở lại trên tab thứ hai. Đã thấy cảnh báo và kiểm không thể ghi khi tab đầu còn mở. Kiểm sau đóng tab đầu, reload và lưu đúng 61 xu. |
| SAVE-05 không Web Locks | PASS → FAIL | 120 s tại inventory.spec.ts:33,501 chờ footer lần đầu. Chưa thử xung đột ghi. Kiểm lại stale revision phải bị từ chối, bản mới vẫn 75 xu. |
| UI-01A P13 native | PASS → FAIL | 10 s tại controls.spec.ts:302 trong poll đọc khóa sau click (410,320). Đã xác nhận unlocked trước click. Không có kết quả đọc chủ khóa trong hạn, chưa phân biệt cấp quyền thất bại với quan sát quá chậm. Ở C, frame 41.005 ms chưa khóa và 43.211 ms đã khóa. Đo lại request, error/change, chủ khóa, event và thời điểm đọc bằng Chrome và Edge thật. |
| UI-01A fullscreen | PASS → FAIL | 180 s tại controls.spec.ts:330 khi click Toàn màn hình, nút ổn định và đã cuộn tới. Có thể chậm giao click. Chưa xác nhận fullscreen, thoát, vào lại, nhả khi mở Túi hoặc Kéo. Kiểm Esc OS, thả lúc đang giữ, focus và yaw trước và sau panel. |
| UI-01A từ chối mô phỏng | PASS → FAIL | 180 s tại controls.spec.ts:401. Đã xác nhận denied rồi kéo 40 px. Hết giờ khi poll yaw −0,12 rad, chưa có số sai để quy lỗi delta. Chưa tới cấp muộn, touch hoặc blur. Kiểm yaw Kéo, Thử lại và đếm 5 yêu cầu, 4 lần thoát trong toàn spec. |
| UI-01 667 × 375 | PASS → FAIL | 120 s tại inventory.spec.ts:540 trong keyboard.press Escape sau waitForPlay. Cần phân biệt gửi phím chậm với nhận phím lỗi. Kiểm focus Pause, Tiếp tục, số lượng và giao dịch. |
| UI-01 1366 × 768 | PASS → FAIL | 120 s tại inventory.spec.ts:20,537 trong evaluate của waitForPlay. Chưa đến Esc. Đo thời gian khởi động và kiểm cùng chuỗi focus, số lượng và giao dịch trên desktop. |
| Scene 667 × 375 | PASS → FAIL | 120 s tại scene.spec.ts:12,35 cùng điều kiện openLake như 1366. Có thể thiếu frame trước deadline. Kiểm readiness, biên HUD, joystick và vùng thao tác trên touch. |

## Cách hiểu các timeout mới

[Log thời điểm H17 và HUD](wake.json) trích nguyên các dòng wake từ run-ahI6dP. Số trước wake là ms phía test tính từ khi gắn traceOpening, số sau là ms của performance.now() trên trang. Bản ghi không phủ mọi test. Ở H17 spawn, trang báo hoàn tất tại 97.667 ms, phía test nhận dòng đó tại 141.658 ms. Có khoảng frame hàng chục giây ngay cả ở các ca không dùng khóa. Đây là dấu hiệu có thể có độ trễ xử lý hoặc giao sự kiện lớn. Không có phép đo cùng tải trên main để quy toàn bộ kết quả cho SwiftShader hoặc loại trừ hồi quy code.

Với ca không kịp vào chơi, so thời gian tới footer và đọc GL, event handler và focus trước khi so logic bước sau. Với ca click hay phím, so cả thời gian gửi, sự kiện đến document, owner và lệnh tại tick. Với mọi ca lưu, dùng dữ liệu thử độc lập và đối chiếu snapshot trước, sau và sau reload. Logic lưu, thế giới và phần thưởng không thay từ mốc review. Giữ nguyên FAIL cho tới khi đối chứng được các ca trên cùng đầu vào và ngưỡng.

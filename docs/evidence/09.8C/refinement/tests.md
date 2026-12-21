# Kiểm chứng VA-08C theo D108

[Phòng duyệt](review.html) · [Chi phí](performance.md) · [Bằng chứng D125](../tests.md) · [D123](../../09.8B/refinement/failures.json)

## A đến C

- A dùng base 1256eb4, session refine98c, một worker. T2 Extended do scene, world, tay, chuyển động, camera, input, phiên, UI, audio. P2 cabin yêu cầu máy có GPU. Cloud chỉ có Chromium SwiftShader. Tách lượt so startup, kiểm hình, mô phỏng trình duyệt, nghiệm thu D và phần cứng.
- B và C cục bộ kiểm riêng handoff, chăn, freeze, Skip, OFF, các sự cố và thời gian. T1/P0 run-wQOICQ thực thi 135/135 unit xanh nhưng runner trả FAIL do fingerprint thay đổi. Mtime node_modules trùng lúc tạo .vite lần đầu, 02:50:19 UTC. Không có receipt dùng lại. Sau khi cache ổn định, run-wUm9nu đạt 135/135, 9,37 s. Typecheck riêng phát hiện thiếu tham số lost của useFirstFrame. Đã sửa ở 5e9a0da và typecheck lại thành công.
- Chromium chẩn đoán T1/P0 run-ZQEGop, 96,64 s, không cấp receipt. [Log](diagnostics.json) ghi hai FAIL. Desktop kết thúc ở 16.434 ms, timeout 10 s chờ alert trước khi thấy nút để inject mất context. Ảnh cây UI còn trạng thái mở khung cảnh. Touch có farm:loaded 543 ms, nút 18.283 ms, footer 25.663 ms, hết hạn trong touchscreen.tap. Không có click nút được ghi ở lượt này. 936cc5e đồng bộ desktop theo sự kiện webglcontextlost và gửi ba tap Playwright thành chuỗi không chờ từng vòng CDP. Thêm kiểm đếm ba touchstart isTrusted, vẫn đòi click thật và đúng HUD. Giữ deadline và các assertion cũ.
- Đường tải giữ điều kiện status trước khi nhả chunk, kiểm thêm dấu draw chính. LIFE-02 dùng lại cổng world và footer sau reload trước khi click nút thật. PA-01 đọc viewMatrix pass màn hình có sẵn từ trackScene trước khi dùng getter đồng bộ của WebGL. 1366 × 768 giữ nguyên kiểm bounds từng phần tử, kiểm frame và ảnh. Thêm marker thời gian cho cả sáu ca. Không tự đổi FAIL thành lỗi hạ tầng.
- [Snapshot phiên](safety.json) xác nhận v6, toàn bộ world và revision 17, không phát sinh ghi trước tick. [Snapshot clip](snapshots.json) tách mốc đầu vào và mốc giao quyền. [Các script và lệnh](README.md) dùng production với step thủ công, tách khỏi nghiệm thu. Tab ẩn và persisted trong probe là sự kiện mô phỏng. Giữ riêng thử nghiệm phần cứng.

```sh
npm run test:targeted -- --session refine98c --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/farm-session.test.ts --suite tests/unit/camera.test.ts --suite tests/unit/hands.test.ts
npm run test:targeted -- --session refine98c --workers 1 --suite tests/browser/loading.spec.ts --name VA-08C --diagnostic
```

## D · Kết quả toàn diff

- Lập plan lại ở 1538240, base 1256eb4. T2 Extended/P2 cabin, 108 ID, 25 chạy mới, không có browser receipt khớp. 89 yêu cầu thiết bị trong plan có giao với probe, không cộng với 25. Dự báo D107 873 s cho 23 tiêu đề, PB05A 1.458 s cho 79 ca khớp. Chromium 156 Linux, SwiftShader, một worker. Mọi lần chạy dùng cùng session refine98c.
- run-6HX7Ug mất 230,38 s, exit 1. Static, 81 kiểm thử công cụ, typecheck, lint, 506/506 unit thuộc 25 file, build đạt. Vite cảnh báo chunk JS trên 500 kB. Ba pilot đầu FAIL, 22 ca chưa chạy. Nhóm kế tiếp bị vite:command-lock chặn trước khi vào test. Tệp khóa chỉ preview của repo và PID 13490, PID đã kết thúc, cổng 4173 trống. Wrapper ban đầu chỉ thu tiến trình con sau khi xong npm, không đủ cho chuỗi preview. Đã đọc report, kiểm checkpoint, dùng đúng subreaper liên tục trong [hướng dẫn Cloud](../../../CLOUD_DEVELOPMENT.md) và lập plan với --resume. Không xóa lock, không tắt kiểm tra. [Log ban đầu](interrupted.json) giữ lỗi và trạng thái từng ID.

Lệnh D sau khi lập plan trên toàn diff

```sh
npm run test:plan -- --session refine98c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c
npm run test:changed -- --session refine98c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c --reason 'Investigate D125 startup regressions on the refined production build after ZQEGop. Anchor loss to the WebGL event and verify a burst of three trusted taps. Trace the six reported failures without changing deadlines.'
npm run test:report -- --session refine98c
npm run test:plan -- --session refine98c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c --resume --reason 'The second pilot failed before collection on vite:command-lock PID 13490. Verify after checking no listener or live PID and using the documented continuous subreaper so Vite cannot retain defunct preview PIDs between groups. Keep prior failures and reuse validated receipts.'
npm run test:changed -- --session refine98c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c --resume --reason 'The second pilot failed before collection on vite:command-lock PID 13490. Verify after checking no listener or live PID and using the documented continuous subreaper so Vite cannot retain defunct preview PIDs between groups. Keep prior failures and reuse validated receipts.'
```

## Sáu ID cần điều tra

Thời điểm dưới đây là giây từ navigation của document tương ứng. Mark PerformanceObserver lấy startTime trong dấu @, không lấy lúc giao log. Gap là khoảng cách giữa hai callback rAF, không phải thời gian GPU thuần. [D125](../failures.json) chỉ ra vị trí dừng trước đây. Không gán trạng thái nội bộ mới cho ảnh cũ. [Sự kiện C](events.json) bổ sung ngữ cảnh của bản mới. Dùng 8 ký tự cuối để đối chiếu ID đầy đủ trong [kết quả](results.json) và [lỗi](failures.json).

| ID | Điểm dừng D125 | Kết quả D126 và bằng chứng | Phân loại và giới hạn |
|---|---|---|---|
| 22c4a2a1 | Sau nhả Lake, chờ Bỏ qua 10 s | FAIL tại cùng assertion. Phiên sẵn sàng 0,427 s, nhả chunk, canvas 0,726 s. Callback cuối ghi nhận ở 2,773 s. Chưa thấy mark main hoặc nút trước hạn. Lượt D trước resume cũng dừng tại bước này. | Khởi động và trễ render. Không có bằng chứng nghẽn writer hoặc sự kiện input đã bị nuốt. Observer có thể bị trễ, không kết luận lệnh GPU nào bị chặn. Chưa đến lượt trì hoãn IDB, blur và resume thứ hai. |
| 7bfb1f10 | Qua P07 và persisted, hết 60 s chờ reload | FAIL sớm hơn. Phiên 0,613 s, nút 16,373 s. Mất context 16,561 s, alert 16,564 s, khôi phục 16,698 s. Sau gap 18,141 s, Skip được nhận, H17 chốt 34,890 s, HUD Nhà gỗ 34,916 s. Hết 60 s khi chờ nút P07 đã resolve ổn định để click. | Đợi render và điều kiện thao tác. Không thấy mất writer ở đây. Không thu được click P07 trong lượt này. Probe riêng xác nhận phục hồi, P07 và persisted giả lập, không thay thế reload thật. |
| 621886ff | Ba tap, hết hạn khi mở tạm dừng | FAIL ở data-tapped. Nút có từ 15,832 s, H17 tự kết thúc 26,533 s, HUD 26,573 s. Cả ba touchstart isTrusted tới ở 29,832–29,865 s. data-tap-count bằng 3, không có click vào nút đã biến mất. | Input tới trễ khi frame kéo dài, đích chạm đã đổi. Không đủ dữ liệu tách CDP, compositor và thời gian xử lý sự kiện. Đã kiểm riêng tap khi giữ timeline và OFF. Không tính PASS cho chuỗi tương tác realtime. |
| 2586fbf4 | Chờ view hiên sau P07 | FAIL sớm hơn. Phiên 0,633 s, nút 17,767 s, H17 chốt 33,409 s, footer Nhà gỗ 33,433 s. Gap 6,4–8,3 s, qua điều kiện pose ban đầu, chờ click P07 đến hết hạn. | Render chậm, chưa thấy sự kiện click. Không kết luận P07 sai pose từ lượt này. Probe cùng pose ghi P07 về hiên. Đoạn đi bộ và nhảy chưa chạy. |
| cf2aa066 | Sau reload chờ Mở túi đồ | FAIL trước reload. Fixture đã ghi xong. Trên document game, phiên sẵn sàng 0,409 s, canvas 0,414 s. Gap 17,029 s, nút 18,657 s, muộn hơn hạn 15 s của waitForWorld. Chưa đến thao tác nhận hạt. | Startup trước tương tác. Không thể dùng failure này để kết luận lỗi kho hay revision. Bổ sung điểm chờ HUD sau reload không khắc phục việc frame đầu đến muộn. |
| f11698a6 | Hết 60 s, ảnh có HUD | FAIL khi lấy thông tin renderer bằng locator.evaluate ở scene.spec.ts, sau khi đã duyệt 11 bounds, trước chụp ảnh cuối. Session 0,652 s, Skip 16,368 s, HUD 27,909 s. Các frame sau cách nhau khoảng 5,7–7,1 s. | Render chậm và thời gian chờ round-trip. Không có assertion overflow sai ở 1366 × 768. Không đổi trạng thái tổng. |

## Kết quả sau resume

run-rdq9PH dùng lại bốn bước hợp lệ, thực thi 25 ca Chromium, 1.098,97 s, exit 1. [108 ID](results.json) có 6 PASS, 19 FAIL, 83 DEFERRED_HARDWARE, 0 CACHED_PASS, 0 BLOCKED_ENVIRONMENT và 0 UNVERIFIED. [Log lỗi](failures.json) giữ cả kết quả D125 và triệu chứng D123 nếu có. Hai lần chạy D có phần giao, không cộng số ca.

- Tám ID từng FAIL ở cả D123 và D125 vẫn FAIL. 4a24b4a2 hết hạn chờ hiên, 5225c5d6 hết hạn khi click. 8d4240f9, e38b97a1, 028f8270, e4d5598b và fa1dcbf1 dừng tại waitForWorld 15 s. 547f97dd dừng khi click Tạm dừng. Cùng ID có thể dừng ở các bước khác nhau.
- Năm ID từ PASS ở D125 sang FAIL. ef27f9ab, 6cad1762 (từng FAIL ở D123) và 9d840ef1 đều hết 15 s đợi world. ad79789c ở 667 × 375 dừng cùng dòng đọc renderer với f11698a6. d97c543a kiểm thiết lập lỗi hết 60 s, không có stack đủ để gán nguyên nhân. Giữ mở khả năng hồi quy, nhất là pending và lưu khi không có IndexedDB. 30242b88 từng FAIL tại D123 vẫn PASS.
- Sáu PASS lần này là 74b25d7e, db5f5ad7, 30242b88, eb299a76, ca3d4b08 và aa2a86e6. Mọi phần sau điểm dừng ở 19 ca còn lại vẫn cần kiểm lại.

## Kiểm riêng sau D

[Probe bổ sung](journey.mjs) chạy bằng `node docs/evidence/09.8C/refinement/journey.mjs` sau build. [Log](journey.json) từ một context mới với fixture LIFE-02 v6, kho đầy, hết tiền và hạt. Giữ Lake đến status ở V2 rồi nhả lúc 758 ms. HUD ở 37,492 s. WebGL2 còn hoạt động, các khung đo ở 1366 × 768 nằm trong viewport. Mở túi bằng phím I, đổi sang 390 × 844, nhấp đúp nhận hạt, thấy biên nhận. Reload thật, HUD 21,068 s, click Mở túi đồ 24,519 s. UI hiện ×3, không còn nút nhận. IndexedDB revision 2, đúng 3 hạt, kho không đổi, tiền 0, không có lỗi console. Đo theo sự kiện với viewport và chuỗi thao tác riêng. Không chuyển kết quả này sang các ID nghiệm thu. Phòng duyệt cũng được kiểm ở 390 × 844 và 1366 × 768, 11 mục, nút cao ít nhất 48 px, không tràn ngang.

## Bàn giao thiết bị

[Queue D126](hardware.json) có 102 ID, gồm 19 FAIL và 83 hoãn, 25 đánh dấu urgent. Giữ nguyên [queue D125](../hardware.json) cùng các queue trước. P2 cabin và nghiệm thu thiết bị thật chờ Phase 11. Dùng Windows, GPU Iris Xe, cùng điều kiện và một worker. Lấy baseline trong checkout 1256eb4 sạch. Sau đó dùng checkout chứa hồ sơ này với mã chạy và test khớp 1538240. Không đổi hash.

```powershell
npm run test:plan -- --session refine98cbase --workers 1 --baseline --perf P2 --route cabin --conditions wake098c
npm run test:changed -- --session refine98cbase --workers 1 --baseline --perf P2 --route cabin --conditions wake098c
# Sau khi chuyển checkout
Copy-Item docs/evidence/09.8C/refinement/hardware.json test-results/hardware-refine98c.json
npm run test:hardware -- --queue test-results/hardware-refine98c.json --workers 1
```

Đo thêm trình bày frame đầu và phản hồi thật khi Skip, chuyển góc, Low/Medium, 30/60/120 Hz và soak H06. Kiểm Android/iOS, âm vải, lò, mưa, mute, thao tác nhanh, bfcache thật, Web Locks và mất context. Dùng dữ liệu thử đã sao lưu. Chặn phần liên quan ngay nếu phát hiện ghi đè, mất dữ liệu hoặc thưởng lặp.

## E · Kiểm hồ sơ

```sh
npm run test:plan -- --mode delta --session refine98c --workers 1
npm run test:delta -- --session refine98c --workers 1
npm run test:report -- --session refine98c
```

Delta tài liệu giữ nguyên nghĩa vụ D còn mở. Không dùng kết quả kiểm tài liệu để duyệt runtime.

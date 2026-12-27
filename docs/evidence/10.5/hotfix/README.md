# UI-05 · Final Hotfix · PR #30

[Quyết định D146](../../../DECISIONS.md#d146) · [Đối chiếu từng ca](matrix.md) · [Queue Windows](hardware-access105.json) · [Gate 10 theo AC](../gate.md)

## A · Điểm xuất phát

27/12/2026. Checkout sạch trên `phase/10.5-accessibility`, HEAD, nhánh remote và [PR #30](https://github.com/longnv99/slow-life-farm/pull/30) cùng ở `d94217e`. Main `29e6056`. Phiên `access105` tiếp tục từ D145, checkpoint mở, base tích lũy `57d690f`. Report và delta plan trước sửa khớp đầu vào vBO7a8, T0/P0 chỉ tài liệu. Giữ [lịch sử](../README.md) và [144 ID cũ](../matrix.md). Không đổi ngưỡng, không dùng lại PASS của trình duyệt trên bản khác.

## B–C · Tái hiện và tự review

**Lỗi.** Khi đi giữa hai nút, Tab được trình duyệt xử lý sau sự kiện keydown. Chỉ ở hai đầu vòng focus thì `menuKeys` mới chặn mặc định. Bộ nghe phím ở window kiểm tra dialog Tạm dừng nhưng cho trạng thái lỗi hoặc khóa ghi đi tiếp. Tab nội bộ vì thế vẫn kích hoạt lệnh chơi. Khi gán Shift cho Túi, chính lần nhấn Shift trước Tab cũng có thể mở bảng. Rời cửa sổ trong phiên lỗi còn có thể thay cảnh báo bằng Tạm dừng.

**Sửa.** [App](../../../../src/ui/App.tsx) chặn lệnh chơi khi dừng, kể cả lúc focus tạm rơi ra ngoài bảng. Giữ lệnh riêng H17 khi đang mở cảnh. Chỉ ở Cảnh báo lưu mới có ngoại lệ mở Túi chỉ đọc bằng phím chữ hoặc số đã gán, không kèm phím bổ trợ. Trong Túi giữ ngoại lệ đóng bảng như trước, trừ ô nhập, lớp con và lúc ghi. Blur vẫn ngắt input và âm thanh. [SaveAlert](../../../../src/ui/cozy/Cozy.tsx) đặt focus vào Xem túi đồ hoặc Lưu & khôi phục khi mở và quay lại, tránh Enter tải lại ngoài ý muốn. Thiếu hoặc mất WebGL2 dùng cùng vòng Tab ở nút Tải lại.

| Tình huống và cách kiểm | Trước sửa | Sau sửa |
|---|---|---|
| [Bản lưu hỏng](../../../../tests/browser/inventory.spec.ts), phân bón âm. Đổi Túi thành Tab và Nhật ký thành I. Từ Tải lại nhấn Tab | [Túi bật lên](before-bag.webp) | [Focus đến Lưu & khôi phục](recover.webp). Enter mở khôi phục, Back về đúng nút. Không thay bản hỏng |
| H17 xong, I → Hạt cà rốt → Cất 1. Hủy transaction ghi current trong test, Esc từ biên nhận rồi Tab từ Tải lại | [Nhật ký bật lên](before-journal.webp) | [Cảnh báo vẫn mở](aborted.webp). Blur không đổi bảng. I vào Túi khóa ghi, Esc trở về. Snapshot không đổi |
| Thẻ thứ hai, Web Locks thật, 667×375. Gán lần lượt Shift, ↓, Space và 9 cho Túi | Chưa đo | [Chỉ xem](locked.webp). Shift+Tab quay lại, ↓ và Shift+9 không mở bảng. Space kích hoạt nút khi nhả, 9 mở và đóng Túi khi đã gán. Giữ nguyên snapshot |
| Cá chờ khi đầy Túi và khi Giữ cá v5 lỗi ghi | [Mốc D145](../matrix.md) | Kiểm Tab hai chiều, I, Esc, trở về từ Kho, giữ pending và nhận đúng một lần sau reload |
| [Thiếu WebGL2](../../../../tests/browser/scene.spec.ts) | Trước đây chỉ kiểm thông báo và không có canvas | Giữ focus ở Tải lại khi Tab, Shift+Tab, Esc và I. Mất ngữ cảnh thật vẫn cần đối chứng |

[Clip từ cuối H17 đến sau khi hủy ghi](alert.mp4). Chromium Cloud trên dist production, Playwright `--review`. Hai ảnh trước từ 5Fa7Bl, hai ảnh sau và clip từ ZU45Mk, ảnh compact từ mgIf9g. PNG → WebP 94, 7,52 s cuối của WebM → MP4 H.264 CRF 18, không âm, tốc độ gốc. Đã xem ảnh và chuỗi khung. Kiểm đường đi hai chiều cả giữa và cuối bảng, viền focus, nút khóa, H, F1, Shift+I, Esc, chỉ một dialog mở. Back ở đây phát sự kiện cancel trên dialog. Không suy ra nút Back vật lý hoặc trình đọc màn hình. Giữ [Cozy Soft Glass](../../10.1/soft-glass/README.md), [Mobile V3.3](../../10.1/mobile-v33/README.md), Mouse Look, luật chơi, economy và world v6.

| Mã B–C | Giây | Kết quả cục bộ T1/P0 |
|---|---:|---|
| 5Fa7Bl | 58,62 | 2 FAIL trước sửa. Cây truy cập và ảnh lần lượt có Túi đồ và Nhật ký ven hồ |
| dN4GvV | 21,12 | Typecheck và lint qua |
| ZU45Mk | 47,36 | Cả hai ca đi hết sau sửa |
| mgIf9g | 13,63 | Kiểm thẻ chỉ đọc qua bốn cấu hình |
| lpvbzu | 10,91 | Fallback thiếu WebGL2 |
| SqaxGR | 19,38 | C12 đủ vòng quay lại, giao dịch và nhận cá |
| sM0Qid | 49,10 | Hủy Giữ cá trên v5, tải lại, ghi một lần |
| 3nes6d | 48,69 | 3/3 ca mới qua sau khi bổ sung kiểm HUD không ẩn và tách lúc nhấn, nhả Space |

Các lượt review đi hết có exit 2, UNVERIFIED. Exit 0 của targeted không thay thế nghiệm thu D. Lần gọi riêng `node --test scripts/test-strategy.test.mjs` trong sandbox báo test failed, chỉ giữ được đuôi log nên chưa kết luận nguyên nhân. Chạy tách riêng bằng `npm run test:strategy` qua môi trường Cloud có quyền mở browser, 90/90 qua. Giữ kiểm selector trong D.

## J03 · UI05-02 vẫn mở

[10.0](../../10.0/friction-matrix.md) 126 ms và [10.5](../friction.json) 2.325 ms là các lần đo đơn lẻ từ trước khi tự động nhấp. [10.0](../../10.0/survey.mjs) chờ hai rAF sau click rồi tìm biên nhận có nội dung. [D145](../friction.mjs) chờ đúng thông báo rồi mới chờ hai rAF. Hai mốc này không đo riêng thời gian ghi.

[Probe](j03.mjs) chạy 5 lượt trước, 5 lượt sau, mỗi lượt vào lại từ đầu, cùng tuyến 11 thao tác J03 của D145. Từ `createFarm()`, H17, làm đất, gieo, tưới, tăng tick tại plot-2, hái, I, cất 1 xà lách rồi đóng. Chromium Linux, ANGLE phần mềm, V2 Low, 1366×768 DPR 1, không video. [Studio](../../09.9/studio.mjs) điều khiển bước 60 Hz và bỏ vẽ trong khi tăng tick. Dùng đồng hồ thật của Node cho lệnh Playwright và tổng. Trong trang dùng `audit.now` lấy trước khi studio thay đồng hồ. Ghi sự kiện click, DOM bận, lời gọi put cho current, transaction complete và mutation của biên nhận. Không sửa mã game. Thời điểm DOM chưa phản ánh lúc pixel lên màn hình.

| Bản · ms | Tổng 5 lượt theo thứ tự | Trung vị tổng | Đến click DOM | Click → bận | put → complete | Click → biên nhận |
|---|---|---:|---:|---:|---:|---:|
| [d94217e](j03-before.json) | 1965, 821, 494, 627, 722 | 722,0 | 411,7 | 1,8 | 1,3 | 64,3 |
| [Hotfix](j03-after.json) | 2112, 662, 860, 688, 510 | 687,6 | 440,1 | 1,4 | 1,2 | 68,9 |

Bốn cột cuối là trung vị từng khoảng, lấy mốc trong trang trước khi gọi Playwright. Ở lượt đầu mỗi bộ, riêng thời gian trước sự kiện click đã là 1.695,8 và 1.817,5 ms, còn click → biên nhận là 67,7 và 68,9 ms. Cả 10 lượt đều tăng đúng một revision, Túi từ 2 còn 1, Kho từ 0 lên 1, commit trước biên nhận, không báo lỗi trang. Phần chờ dài nhất quan sát được xuất hiện trước khi nút nhận click. Không có trace chia đoạn của hai số lịch sử, chưa xác định nguyên nhân hoặc loại trừ chậm khi vẽ thật. Giữ [đối chứng ở 11](../../../../phases/11-qa.md#access105) với mốc click, ghi, biên nhận và frame, tách lần đầu với lần lặp. Không đổi logic lưu.

| Byte production / gzip Node zlib 6 | d94217e | Hotfix |
|---|---:|---:|
| CSS | 138825 / 27742 | 138825 / 27742 |
| JS vào | 455474 / 152111 | 455320 / 152099 |
| Lake | 1241192 / 368526 | 1241192 / 368526 |

Không thêm asset runtime, dependency, shader, tài nguyên 3D hay vòng vẽ. Vẫn có cảnh báo chunk lớn của Vite. Chi phí gói và số đo chẩn đoán không thay P2.

## D · Delta tích lũy

`access105`, base `57d690f`, task phase, scope ui,input,camera,save,fishing,farm,audio. T2 Extended/P2 inventory, conditions access105, Linux Cloud, Chromium 156.0.8078.79, ANGLE SwiftShader, 1 worker. P2 DEFERRED_HARDWARE. Ước tính PB-05A 1.458 s cho 79 ca, D107 873 s cho 23 ca, đều chỉ khớp một phần. Không suy FPS máy thật từ renderer phần mềm.

- **BbblY9 · 3.120,40 s · exit 1.** Đổi App và Cozy làm mất hiệu lực 53 ca trên vBO7a8. Thêm 3 ca SaveAlert. Kiểm hẹp không đủ đối chiếu P13, H17, SAVE và các lớp dùng chung. Chạy mới 56, tái dùng 0 browser. Static, 90/90 chiến lược, typecheck, lint và 673/673 unit trong 28 tệp PASS. Build CACHED_PASS từ 3nes6d. 52 PASS, 4 FAIL, 91 DEFERRED_HARDWARE.
- **Ba lỗi walk.** PB-02 chuột 86,150 s, P08 87,596 s và PA-01 90,091 s. Cả ba dừng tại [walk](../../../../tests/browser/support.ts#L213) sau 12.000 ms chờ vị trí. Cùng điểm dừng với D145. Control 15 s không có sự kiện, hết hạn. Giữ nguyên FAIL và yêu cầu đối chứng, chưa xác định nguyên nhân.
- **U03 U04 I01 S03.** Lượt BbblY9 hết hạn tổng 60.000 ms, reporter ghi 64,608 s gồm xử lý sau lỗi. Ảnh và cây truy cập lúc dừng có focus trên nút Nhật ký ven hồ ở HUD dọc. Có đủ ba ảnh Tạm dừng. Không có thông báo riêng về một assertion sai. Giữ nguyên lần FAIL. Kiểm giả thuyết các lần chờ khung hình giữa nhiều truy vấn Playwright ở đầu ca chiếm thời gian của phần phím cuối.

### Điều tra U03 · UI05-04 còn FAIL trên #30

Đây là giới hạn cứng của ca kiểm bắt buộc. Đã kiểm giả thuyết ở C, đối chiếu ảnh, video, cây truy cập và giữ cả kết quả trượt. Không coi một lượt review qua là đủ để thay kết quả D.

| Lượt | Quan sát và quyết định |
|---|---|
| kCPhY7 · 64,38 s | C với thử nghiệm kiểm WebGL2, H17, số ô và độ hiển thị trong cùng lần hiện HUD. Đi hết ca trong 57,275 s có video, exit 2 |
| t53EjQ · 1.350,24 s | Chỉ đổi controls.spec.ts. D dự báo 17 mới, 39 dùng lại. 14 ca điều khiển chạy lại để bao phủ P13 và các luồng chung, runner giữ 3 FAIL cũ. 13 PASS, 39 CACHED_PASS, 4 FAIL, 91 hoãn, exit 1. U03 hết hạn trong screenshot ở 390 px sau khi font tải xong |
| b7zZTU · 74,52 s và zYLFFb · 73,22 s | C thử gom đo và khôi phục font trong trang. Có ghi hình hết giờ khi kiểm focus cuối, bỏ ghi hình và chụp bổ sung vẫn hết giờ. HUD cuối có focus trên Nhật ký |
| 3wvy1x · 79,26 s | Để phân biệt lỗi điều hướng bắt buộc với thời gian đo layout, đồng bộ theo viewport thật và trạng thái compact, giữ ba ảnh cả khi không review. Vẫn hết hạn, HUD cuối có focus trên Nhật ký |
| T5fJF0 · 78,93 s | Gỡ tất cả thử nghiệm trên controls.spec.ts, cô lập [test gốc](../../../../tests/browser/controls.spec.ts#L1296) có ghi hình. Hết giờ khi gửi [I](../../../../tests/browser/controls.spec.ts#L1360) sau khi Esc trả focus về Mở túi đồ. Đã có ảnh ở 667 (thường và chữ đôi) và 390 (chữ đôi) |
| BdzKlB · 1.409,49 s | Delta sau khi gỡ thử nghiệm, chỉ controls.spec.ts đổi lại đúng bản PR. Dự báo 17 mới, 39 dùng lại. Thực chạy 13 ca còn mất hiệu lực khi đổi lại tệp, 12 PASS và một FAIL cuộn. Dùng lại 39 CACHED_PASS, giữ 4 FAIL gốc của BbblY9 không retry cùng đầu vào, tổng 5 FAIL, 91 hoãn. Exit 1 |

Hai lượt delta sau BbblY9 đều qua kiểm tĩnh, test chiến lược, typecheck và lint. 28 tệp unit và build CACHED_PASS. Giữ 60.000 ms cho cả ca, 10.000 ms cho expect, đầy đủ 6 viewport, WebGL2, 200% font, 44 px, ba ảnh và thao tác như trước. Chưa kết luận nguyên nhân. Dừng thử các cách chờ vì không chứng minh được cải thiện ổn định. Cần đối chứng thời gian từng lần đổi viewport, thời gian xử lý phím và focus cùng kịch bản trên máy đích và Cloud. Chưa có quyết định hoãn U03. Các lượt C trượt đều exit 1. Giới hạn tổng áp dụng cho cả ca, thời lượng báo cáo gồm cả dọn dẹp khi lỗi.

### Kiểm lại thứ tự chạy · 5 ID

Trong BdzKlB, sau ca ba ngón, [UI-04 cuộn dải hạt](../../../../tests/browser/controls.spec.ts#L1012) không quan sát được scrollLeft dương trong 10.000 ms tại 667×375. Xà lách còn được chọn. Ca này qua ở BbblY9 và t53EjQ. Chạy riêng P4zKwQ có video, 178,41 s, exit 2. Video cho thấy dải cuộn và trường số lượng khi thu hẹp chiều cao để mô phỏng bàn phím ảo. Test đi hết cả kiểm lựa chọn, Enter và snapshot.

**G9MNA9 · 597,91 s · exit 1.** Không thay đầu vào. Kiểm giả thuyết thứ tự lô với một lượt thủ công theo D108 có `--reason`. T2 Extended/P2 cùng điều kiện, không ghi video. Plan và thực chạy đúng 5 ID chưa qua, 51 CACHED_PASS (39 từ BbblY9 và 12 từ BdzKlB). Hai ca giao diện trong worker mới, không chạy ba ngón hoặc đổi cỡ khi cầm cần trước đó. Static PASS. Bộ chọn, typecheck, lint, unit và build CACHED_PASS.

- **UI-04 PASS** trong 193,088 s, giữ ba lần kéo 48 px và điều kiện cuộn. Giữ cả lần FAIL. Chưa xác định nguyên nhân dao động.
- **UI-05 U03 FAIL** khi chụp Tạm dừng 390 sau khi font đã tải. Reporter ghi 62,582 s. Chưa chứng minh có lỗi trả focus ở điểm đó. Giữ lỗi ở PR #30, không coi là lỗi của máy hoặc miễn kiểm.
- **PB-02, P08 và PA-01 FAIL** sau 101,190 / 99,309 / 106,502 s, cùng ngưỡng walk 12 s. Đối chứng 15 s vẫn không có mẫu.
- [Trích progress.json và mục focus của error-context.md](controls.json), thời lượng từng ca tính bằng ms. Không dùng các bản thử thay cho controls.spec.ts gốc. [Kết quả cuối](matrix.md) gồm 1 PASS, 51 CACHED_PASS, 4 FAIL và 91 DEFERRED_HARDWARE. Tổng 147 ca, U03 là khác biệt duy nhất về trạng thái so với 144 ca D145 sau khi tính nguồn cache. Ba ID mới đều qua.

## E · Giới hạn và bàn giao

Tại mốc `aM31Bv`, delta tài liệu T0/P0 khớp đầu vào, kiểm tĩnh qua trong 1,86 s. Exit 2 vì checkpoint D còn mở. Report lúc này ghi 42 lượt CLI, 7 lượt hồi quy, 282 lượt thực thi browser và 129 lượt dùng lại trong toàn phiên kể cả D145. Đây là số lượt, không phải số ID riêng. Pending trỏ tới G9MNA9. Đã so checksum tệp bàn giao, đối chiếu nguồn cache từng ID, kiểm 234 liên kết nội bộ và mốc tham chiếu mới, rà diff và kiểm `git diff --check 57d690f`. Sau khi bổ sung ghi nhận mốc này chỉ chạy lại E tĩnh.

**Development Acceptance · PARTIAL.** D146 cập nhật [đối chiếu D145 với 10.0](../gate.md). Giữ phần kiểm chữ, âm, rung, Assist, phản hồi, giảm bước và tương phản đã ghi. Ba ca SaveAlert và 13/13 ca toàn vẹn gồm SAVE-01–05 qua trên build hotfix. Đã kiểm lớp con, Quay lại, phím gán lại, giữ Esc, xoay, zoom, P13 và H17 trong phạm vi Cloud. U03 vẫn FAIL tại PR #30. Không đóng UI-05, UX-01–03/06 hay gate 10. Dừng tại PR #30, chưa đề nghị chuyển Ready for Review khi U03, ba FAIL walk và điều kiện nghiệm thu còn mở.

**Release Acceptance · PARTIAL.** [Danh sách chờ, chưa bắt đầu Phase 11](../../../../phases/11-qa.md#access105). Giữ ngưỡng của QA và Budget, nguồn cũ và PA02-01, P2 porch, P2 inventory, stress, soak, máy yếu và playtest. Máy thật cần đối chứng mất focus, giữ Esc, remap Tab/Shift/Space, khóa chuột, fullscreen, mất đồ họa, chạm nhiều ngón và nút Back. Kiểm zoom/font 200%, viền sáng/tối, Assist, rung, tắt âm, TalkBack, VoiceOver, Chrome Android và Safari iOS. Không suy PASS từ Cloud, chưa duyệt Beta.

[Hàng đợi D146](hardware-access105.json) chép nguyên từ `test-results/hardware-access105.json`. Nguồn `102683b6bbce4cb968a59b0bb4592f8bc3875190890673ede279fc6b7816d78f`, trường head là `d94217e` trước commit. Hàng đợi cuối gồm 91 ca hoãn, 6 ca đối chứng và U03, tổng 98 ca, 10 ưu tiên. Runner tự thêm U03 do FAIL. Việc có tên trong queue không thay đổi điểm dừng của PR. Không gộp nguồn thử nghiệm t53EjQ `840d89cb` hoặc [D145](../hardware-access105.json). Trên Windows với Chromium GPU đã xác minh, ưu tiên Iris Xe. So P2 inventory 3 × 60 s mỗi bản với baseline ở checkout sạch `57d690f` theo [lệnh và điều kiện đo](../README.md). Ở checkout chứa hotfix dùng thư mục kết quả riêng. Đọc remaining.json nếu còn nghĩa vụ.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.5/hotfix/hardware-access105.json test-results/hardware-access105.json
npm run test:hardware -- --queue test-results/hardware-access105.json --workers 1 --list
npm run test:hardware -- --queue test-results/hardware-access105.json --workers 1
```

### Nhật ký lệnh Cloud

Các lệnh bên dưới ghi lại thứ tự thực tế, không phải chỉ dẫn chạy lại toàn bộ. Dùng cache và subreaper theo [Cloud](../../../CLOUD_DEVELOPMENT.md). Các lần đo J03 cần dist tương ứng. Lý do rút gọn, đầu vào B–D và mã lượt giữ ở trên.

```sh
opts="--session access105 --workers 1"
bag="--suite tests/browser/inventory.spec.ts"
npm run test:report -- --session access105
npm run test:plan -- --mode delta $opts
node docs/evidence/10.5/hotfix/j03.mjs C --diagnostic
npm run test:targeted -- $opts $bag --name 'UI-05 SaveAlert' --review
npm run test:dev -- $opts
npm run test:targeted -- $opts $bag --name 'UI-05 SaveAlert' --review --reason '5Fa7Bl reproduced both leaks, check recovery focus and read-only I after App guard'
npm run test:targeted -- $opts $bag --name 'UI-05 locked' --review
npm run test:targeted -- $opts --suite tests/browser/scene.spec.ts --name 'missing WebGL2' --review
npm run test:targeted -- $opts $bag --name 'Mouse UI-03 C12' --review
npm run test:targeted -- $opts $bag --name 'aborted v5 Keep' --review
node docs/evidence/10.5/hotfix/j03.mjs C --diagnostic
npm run test:targeted -- $opts $bag --name 'UI-05' --reason 'Assert HUD visibility and Space release vs keydown'
node --test scripts/test-strategy.test.mjs
npm run test:strategy
npm run test:plan -- --mode delta $opts
npm run test:delta -- $opts --reason 'Shared App and Cozy invalidate 53 IDs, add three new, cover P13, H17, save and shared keyboard paths, compare three walk failures'
npm run test:targeted -- $opts --suite tests/browser/controls.spec.ts --name 'UI-05 U03' --review --reason 'BbblY9 exceeded 60s on U03 at the final HUD. Observe the live WebGL2 HUD and count at H17 in one turn while keeping all assertions and limits'
npm run test:plan -- --mode delta $opts
npm run test:delta -- $opts
keys="--suite tests/browser/controls.spec.ts"
npm run test:targeted -- $opts $keys --name 'UI-05 U03' --review --reason 't53EjQ timed out during screenshot, inspect font restore and readback'
npm run test:targeted -- $opts $keys --name 'UI-05 U03' --reason 'Isolate capture overhead after b7zZTU at final focus'
npm run test:targeted -- $opts $keys --name 'UI-05 U03' --review --reason 'zYLFFb still timed out, synchronize on viewport and compact layout'
npm run test:targeted -- $opts $keys --name 'UI-05 U03' --review --reason 'Check the original unmodified U03 alone on final inputs after removing experiments'
npm run test:plan -- --mode delta $opts
npm run test:delta -- $opts
npm run test:targeted -- $opts $keys --name 'U03 U04 stable thumb lanes' --review --reason 'Isolate BdzKlB scroll after three-finger handoff'
scope="--task phase --base 57d690f --scope ui,input,camera,save,fishing,farm,audio --route inventory --conditions access105"
order="Isolate five unresolved IDs after P4zKwQ, no video or prior three-finger and rod cases. Compare walk probes and preserve failures."
npm run test:plan -- $opts $scope --reason "$order"
npm run test:changed -- $opts $scope --reason "$order"
npm run test:plan -- --mode delta $opts
npm run test:delta -- $opts
npm run test:report -- --session access105
```

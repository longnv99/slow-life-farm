# PA-03 · Input & Controls · 15/12/2026

**PARTIAL.** PA-03a đạt kiểm thử tự động. Bản cuối nhận 40/40 lần giữ WASD khi xoay, p95 17,2 ms. Lỗi mất lần nhấn ngắn được tái hiện và kiểm riêng. Còn khung dài ở lần xoay đầu và vuốt giả lập 60 Hz trượt ngưỡng. Chưa có phiên thử tay trên thiết bị đích.

Mốc so sánh `main` tại `0294a56` sạch, đã có Phase 06, PA-01, PA-02 và sửa tải cảnh. Windows, Node 22.14.0, npm 11.6.4. Chạy production qua Vite local, Playwright, Chromium headless 160.0.8195.19, ANGLE D3D11 Intel Iris Xe, driver 30.0.101.3111. Hồ sơ thử riêng. Không nhập dữ liệu người chơi. Giữ thời hạn bài test gốc.

## Vì sao có thể xoay được nhưng W không đi

1. **Mất lần nhấn.** Ở bản gốc, `keydown` thêm mã phím vào Set, `keyup` xóa ngay. Nếu cả hai diễn ra trước lần `sample()` kế tiếp, tick nhìn thấy trục 0. Không có điều kiện khóa WASD theo cờ kéo chuột. Dùng Playwright giữ chuột, kéo 80 px, tạm ngưng callback rAF, nhấn và nhả W, kéo tiếp 20 px rồi trả callback. Không sửa pose hay clock game. [Bản gốc](baseline.txt) xoay được nhưng Z vẫn gần 0 (5,50 × 10⁻⁹ m) thay vì nhỏ hơn −0,002 m. [Bản sửa](suite.txt) dịch chuyển trước khi nhả chuột. Giữ lần nhấn đến đúng một lần lấy mẫu và vẫn đọc phím đang giữ, rồi dùng gia tốc PA-01 với yaw mới.
2. **Khung hình dài làm tăng cơ hội mất phím và chậm hiển thị.** [Probe trước](before/diagnosis.json) ghi bốn lần link sau khi bắt đầu xoay. Hai biến thể vật liệu màu theo đỉnh và bóng có texture cho màn hình và phản chiếu trùng với nhóm đàn trong cảnh. Gọi `getProgramInfoLog` chờ 160,8 / 237,0 / 203,1 / 16,9 ms. [Sau khi xếp biên dịch sớm](after/diagnosis.json) không còn link sau lúc bắt đầu xoay. Vẫn có lần chờ 160,5 ms và khung dài. Mốc chờ đồng bộ có thể gồm cả việc WebGL đã xếp trước đó. Hai lượt chẩn đoán có tác vụ nền, chỉ dùng định vị vấn đề. Kiểm lại riêng bên dưới.
3. **Hủy nhầm nguồn.** `abortHold` trước đây gọi `clear()` khi mất capture lúc đang dùng dụng cụ. Phím, joystick, góc nhìn và lệnh khác bị xóa cùng ngón hủy. Nay chỉ bỏ lệnh của pointer đó, dừng giữ cuối cùng an toàn, không biến mất capture thành nhả để quăng. Blur, reset, mở menu và xoay màn hình vẫn hủy toàn bộ. Khóa câu xóa chuyển động và nhảy, giữ thao tác cần câu có chủ đích.

[Unit](../../../../tests/unit/controls.test.ts) thử W/A/S/D cùng Shift, Space và E, một frame chưa đủ tick rồi spike 250 ms. Chạy 5 bước, bỏ 10, chỉ mẫu đầu có cạnh nhấn và delta. XZ đổi ngay, lift tăng và không cộng bước trên không. [Browser](../../../../tests/browser/controls.spec.ts) đọc ma trận WebGL của game, kiểm cả thả phím khi còn kéo. Phân biệt phản hồi đầu tiên, thời gian tăng tốc 0,20 s và độ trễ vật lý chưa đo.

## Môi trường và lệnh

- Trước và sau dùng `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` và `git diff --check`. Đối chứng lưu bản dist gốc tại `test-results/pa03/base`. [Typecheck](typecheck.txt), [lint](lint.txt) và [Vitest](test.txt) qua, 159 → 172 test. Một lần typecheck trượt do chưa kiểm tra mã pointer của probe, đã thêm guard. Bốn ca unit mới từng dùng bộ đếm bước có nền để đo nhảy, sửa sang tọa độ ngang và vẫn yêu cầu không cộng bước.
- Playwright chạy từ `test-results/pa03` bằng `../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --project=chromium --output=<lượt> --reporter=list`. [Baseline](baseline.txt) lọc `PA-03.*tap|chicken care|desktop movement` đạt 4/5, exit 1. Chỉ trượt ca mới. K11-01 giữ nguyên 10 s.
- Bản trung gian `Lake-C-MB6o2O` chạy [suite](suite.txt) với `-g "chicken care|PA-03.*tap|PA-01|PA-02|spawn waits|desktop movement"` đạt 10/10, exit 0. Commit IndexedDB sau điều hướng 6,233 / 6,662 s, revision 41 → 42 và 37 → 39, giữ hai trứng. [Phần còn lại](remaining.txt) lọc ngược `--grep-invert "chicken care|PA-03.*tap|PA-01|PA-02|spawn waits|desktop movement, drag|desktop movement with hotbar"` sau khi thêm hai ca cấu hình và đa chạm. Xà lách có bón ở tốc độ 4× chín sau 100,272 s. Các bài chạy theo tuyến dùng input qua DOM, fixture nông trại dựng qua domain và IndexedDB như các suite cũ. Kết quả 45/45, exit 0, gồm 5/5 câu, 8/8 inventory, 10/10 farm, 7/7 depth, 1 ca đàn, 2 điều khiển và 12 scene.
- Bản `Lake-C8Qjzvpd` đã sửa việc hủy lệnh theo nguồn, chặn thao tác nhầm khi nhả chuột, tính hạn đệm từ lúc nhấn, đảm bảo nút dừng không thể phát lệnh dùng và bố trí nhãn chạy ở 667×375. [Lượt kiểm lại](final.txt) lọc `PA-03|PA-01|PA-02|desktop movement|spawn waits|simultaneous stick|three pointers|touch tools|G06 switch|SAVE-0|chicken care`, 21/22, exit 1. K11-01 qua, 4,674 / 5,071 s và 42 → 43 / 37 → 38. Cả hai giữ tên, gắn bó, sản phẩm và hai trứng. [Ảnh lỗi](before/water-probe.png) cho thấy lúc chưa chạm Dừng, độ ẩm đã đạt 100%. Probe lấy mẫu quá thưa rồi mới chụp. Chụp từ lượt đầu, kiểm tra mỗi 40 ms và yêu cầu độ ẩm vẫn dưới 81 cả trước và sau Dừng. Giữ nguyên cooldown. Ảnh cũng cho thấy nhãn ô đất bị che một phần và nút Dừng nằm trước bình tưới. Đã dời nút lên trên cần và giới hạn chiều rộng nhãn.

- [Chrome 158 / Edge 159](desktop.txt) với `--project=chrome --project=edge` trên bản `Lake-C8Qjzvpd`, 16/16 exit 0. Bộ lọc 1366×768 hoặc desktop movement, không phải toàn bộ test.
- [Kiểm lại](verify.txt) trên `Lake-CNq0oL2I` sau sửa CSS và probe tưới, `-g "PA-03|renders WebGL2 without overflow|touch tools|three pointers"`, 12/12 exit 0. [Chạy tay trái](after/run.png) · [Sau xoay dọc](after/portrait.png) · [Tưới](after/water.png) · [Đổi phím](after/bindings.png). Thử 667×375 → 390×844 và sáu viewport scene. CDP thử năm điểm đồng thời gồm cần, chạy, vuốt, nhảy và tương tác. Chưa đánh giá độ thoải mái của thao tác này bằng tay thật.

## Độ trễ và chi phí ở hiên · đối chứng gốc với Lake-C8Qjzvpd

Chạy riêng `node tests/controls.mjs pa03-before test-results/pa03/base` (exit 1 do còn link) và `node tests/controls.mjs pa03-after` (exit 0). Giữ chuột, xoay qua lại, lần đầu nhấn W khi đã xoay 80 px và tiếp tục kéo. Lần lượt nhấn W/S/A/D, mỗi phím 10 lần. Từ timestamp keydown đến ma trận view chính đầu tiên có thay đổi XZ trên 0,1 mm, bỏ mặt phản chiếu. Trước/sau đều đo khi có góc thay đổi. Ghi riêng các khoảng rAF để không bỏ sót lúc trình duyệt bận trước khi phát phím.

| Chỉ số PA-03a | [Trước](before/controls.json) | [Sau](after/controls.json) |
|---|---:|---:|
| Phím có dịch chuyển khi kéo | 40/40 | 40/40 |
| p95 / max phím → WebGL (ms) | 22,4 / 39,3 | 17,9 / 22,0 |
| p95 số khung | 1 | 1 |
| Chương trình link thêm sau pointerdown | 4 | 0 |
| Khoảng rAF dài nhất lúc bắt đầu kéo (ms) | 449,9 | 116,7 |

**Giới hạn** — Đây là phép đo phần mềm khi đã nhận được sự kiện. Lần nhấn ngắn giữa hai tick được kiểm riêng. Không kết luận mọi sự kiện trên máy thật đều tới đúng hạn. Chưa đo thiết bị nhập → pixel vật lý.

`node tests/camera.mjs pa03-camera` exit 1. 36/36 mẫu mỗi cấu hình nhận đủ góc ở ma trận đầu đổi hướng, 144/144 tổng cộng. P95 tính theo ms cho từng cột độc lập. 30 Hz dùng rAF ghép cặp, cảm ứng qua CDP.

| P03 | Chờ listener | Listener → WebGL | Toàn trình | Ngưỡng | Kết quả |
|---|---:|---:|---:|---:|---|
| [Chuột 30](after/mouse30.json) | 16,7 | 23,6 | 34,8 | 66,67 | PASS |
| [Chuột 60](after/mouse60.json) | 16,2 | 7,5 | 17,9 | 33,33 | PASS |
| [Vuốt 30](after/touch30.json) | 32,7 | 20,4 | 52,8 | 66,67 | PASS |
| [Vuốt 60](after/touch60.json) | 49,6 | 3,4 | 52,6 | 33,33 | FAIL · PA02-01 |

[Đối chứng PA-02](../PA-02/README.md) cũng 52,6 ms ở vuốt 60. Giữ nguyên ngưỡng, chưa có dữ liệu Android/iOS thật để kết luận về thao tác vật lý.

### Tuyến 60 giây

`node tests/movement.mjs pa03-base test-results/pa03/base` và `node tests/movement.mjs pa03-result`, exit 0. Cùng hiên mặc định, 1366×768, DPR 1. Chờ 3 s, đứng, đi, lùi, xoay, tới bến, nhảy, chọn cần, quay lại và đi–dừng lặp. Các lượt so FPS tách khỏi lượt quay clip. P95 và đỉnh tính theo khoảng rAF. Mirror đếm khung có phản chiếu. Cột bỏ bước chỉ là cảnh báo đầu tiên, game giới hạn log.

| Lượt | Khung đầu ms | FPS TB | p95 / max ms | >100 ms | Draw đỉnh | Mirror | Bỏ bước đầu | Heap MiB đầu → cuối |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [Trước 1](before/1.json) | 1.917 | 59,24 | 16,7 / 216,7 | 2 | 88 | 2.030 | 9 | 23,5 → 31,5 |
| [Trước 2](before/2.json) | 2.039 | 57,99 | 16,8 / 216,6 | 8 | 90 | 1.958 | 7 | 23,2 → 35,8 |
| [Trước 3](before/3.json) | 3.435 | 59,22 | 16,8 / 200,0 | 2 | 87 | 1.983 | 7 | 24,2 → 37,4 |
| [Sau 1](after/1.json) | 2.972 | 59,60 | 16,7 / 133,3 | 2 | 87 | 1.960 | 3 | 30,6 → 33,5 |
| [Sau 2](after/2.json) | 2.227 | 59,04 | 16,8 / 300,0 | 4 | 87 | 1.986 | 4 | 30,9 → 33,7 |
| [Sau 3](after/3.json) | 2.587 | 59,44 | 16,8 / 266,7 | 2 | 87 | 1.968 | 11 | 31,2 → 34,3 |

Trung vị ba lượt của FPS trung bình 59,22 → 59,44. FPS trung vị từng lượt 59,88, p95 16,8 → 16,8 ms. Draw đỉnh 88 → 87 và mirror 1.983 → 1.968. Tổng transfer 380.448 → 383.525 B. Có khung dài quanh lúc xoay và cầm cần ở cả hai bản. Lượt sau 2 có thêm 133,4 ms lúc bắt đầu đi và 300 ms khi quay lại từ bến. Heap là hai thời điểm, chưa đo cấp phát theo hệ, GC, VRAM, GPU ms, nhiệt độ, nguồn điện hoặc độ bền dài hạn. Chưa đóng QA-01.

### Giải thích chênh lệch tải và lần nhấn đầu

Mốc khung đầu của tuyến tăng 2,039 → 2,587 s ở bản trung gian, vượt mốc điều tra 5%. Dùng `node tests/turns.mjs test-results/pa03/base test-results/pa03/turns.json`. Mỗi cặp dùng browser mới theo thứ tự trước/sau, sau/trước, trước/sau. Mỗi lượt xoay 10 lần, cặp giữa dùng chuột trước bàn phím. Đo lúc gọi hàm tạo AudioContext, chờ đồng bộ WebGL, lần rAF sau vẽ chính, HUD và khung dài. Phép đo có chi phí riêng.

- [Trước điều chỉnh âm thanh](turns.json), mốc khung chính trung vị 2,751 → 2,621 s, không lặp lại mức tăng trên tuyến. Phát hiện tạo AudioContext trong handler phím/chuột đầu tiên mất 93,5–220,3 ms. Chi phí này có cả khi chỉ nhấn W. Vì JS chặn luồng chính, phím và chuyển động chuột kế tiếp phải chờ.
- [Bản cuối](latest/turns.json) dùng cùng lệnh với đầu ra `test-results/pa03/audio.json`. Trung vị khung chính 2,676 → 2,451 s, HUD 2,702 → 2,501 s. AudioContext tốn 91,3 / 110,1 / 188,1 ms, cả ba bắt đầu dưới 130 ms từ navigation, trước HUD. Chỉ mở phát sau thao tác. Unit gồm trường hợp trình duyệt yêu cầu gesture từ lúc tạo context. Trường hợp đó vẫn có thể chậm lần đầu. Không kết luận mức cải thiện cố định từ mẫu nhỏ.
- Sau sửa, khi bắt đầu xoay, ba lượt có khoảng rAF dài nhất 116,6 / 99,9 / 133,3 ms. Cả 27 lần xoay lặp không có khoảng trên 100 ms. Từng lượt vẫn có một khoảng 266,6–316,7 ms ngay sau HUD trước khi bắt đầu phép đo điều khiển. Chưa phân tách GPU và lịch trình của hệ điều hành. Giữ K11-03 / P06-02 mở.
- [Kiểm lại WASD](latest/controls.json) bằng `node tests/controls.mjs pa03-audio`, exit 0. **40/40**, p95 17,2 ms, đỉnh 25,9 ms, p95 một khung. Không link chương trình mới trong lúc kéo. Riêng phiên đo này, khoảng rAF dài nhất khi kéo là 83,3 ms. Không dùng giá trị này thay ba lượt đối chứng.

### Bản cuối Lake-DsCKoUVp

- [Chromium](audio.txt) lọc `-g "PA-03|spawn waits|chicken care|G05 complete|touch tools|SAVE-01"`, 11/11 exit 0. Gồm cả bốn ca PA-03, thứ tự HUD, chăm gà, tưới, câu trọn vòng và xử lý cá chờ nhận. Sau reload, K11-01 commit ở 3,964 / 3,826 s, revision 39 → 40 / 36 → 37, giữ hai trứng. [Chrome/Edge](desktop-last.txt) lọc thêm `-g "PA-03 desktop movement"` qua 4/4 exit 0. Không cộng các lượt tách thành một lượt full trên bản cuối.
- `node tests/camera.mjs pa03-last-camera` exit 1. P95 từ event đến WebGL [chuột 30](latest/mouse30.json) 36,7 ms, [chuột 60](latest/mouse60.json) 21,2 ms, [vuốt 30](latest/touch30.json) 48,3 ms đều đạt. [Vuốt 60](latest/touch60.json) 51,9 ms trượt, trong đó p95 chờ listener 50,3 ms và p95 từ listener 5,3 ms. 144/144 mẫu đủ góc.
- Chưa thử Android/iOS thật, phần cứng nhiều phím đồng thời, độ trễ vật lý, nghe và rung, playtest thường/giảm về mỏi tay và chóng mặt. Chưa duyệt trải nghiệm trên thiết bị đích. Dừng sau PA-03.

[Build](build.txt) qua, giữ cảnh báo Lake trên 500 kB. Không thêm phụ thuộc. Lặp `node tests/movement.mjs pa03-finished` và [ghi clip riêng](latest/movement.webm).

| Lượt | Khung đầu ms | FPS TB | p95 / max ms | >100 ms | Draw đỉnh | Mirror | Bỏ bước đầu | Heap MiB đầu → cuối |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [Cuối 1](latest/1.json) | 1.676 | 59,65 | 16,7 / 150,0 | 2 | 91 | 1.962 | 4 | 27,8 → 16,2 |
| [Cuối 2](latest/2.json) | 1.617 | 59,50 | 16,8 / 183,3 | 3 | 90 | 1.941 | 4 | 29,9 → 31,5 |
| [Cuối 3](latest/3.json) | 2.278 | 59,70 | 16,7 / 150,1 | 2 | 88 | 1.958 | 3 | 29,4 → 17,3 |

So bản gốc với bản cuối theo trung vị ba lượt. Khung đầu 2,039 → 1,676 s, FPS trung bình 59,22 → 59,65, p95 16,8 → 16,7 ms, draw đỉnh 88 → 90, mirror 1.983 → 1.958. Transfer 380.448 → 383.724 B. Lượt cuối 2 có một khoảng 183,3 ms ngoài đoạn xoay và chọn cần, ở giây 27,9 trong chuỗi đi–dừng. Chưa có bằng chứng khung hình đều trên máy thật.

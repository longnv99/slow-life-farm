# VA02D-01 · PA-01 sau mất focus · 18/12/2026

[D99](../../DECISIONS.md) ghi nhận chủ dự án duyệt mỹ thuật D và tổng thể A–D tại `5e0b89b` (Lake-a96ZrFDY). Bản sửa trên cây làm việc là **Lake-Cgy1YPot**, SHA-256 `aff57baaa0fa7063132d9eb4c309a561a464ef3c6cb367cbd9c9925ff0f8b14d`. Dùng lại [bằng chứng A–D](../09.2D/README.md), [ảnh và clip D91](../09.2D/review.html) và [chi phí P2](../09.2D/cost.json). Không đổi tài sản, shader hay phân bố. Không chụp lại bộ hình.

## Điều tra và sửa

- Ở D, run-uOeEaI trượt 4,72 cm khi chạy và 1,85 cm với joystick. run-9DFUKK trượt lại 5,86 cm ở bàn phím. Giữ các FAIL dù run-NFBVGr qua. Dấu hiệu lệch giữa khung tạm dừng và tiếp tục đã thấy trên C. Chưa xác định lần đầu phát sinh hay quan hệ nhân quả với thực vật.
- [20 chu kỳ chẩn đoán](trace.csv) trên Chromium, Iris Xe D3D11, cảnh production V2, bàn phím 1366×768 và joystick cảm ứng giả lập 844×390. Mỗi bản năm lần mỗi input. Giữ Shift+W hoặc đẩy stick, phát blur khi Z < −1, nhả trong hộp thoại, nhấn Tiếp tục. Đo thụ động qua script tạm trong phản hồi bundle của Playwright ở lúc lấy input, sau EyeMotion.frame và lúc tải viewMatrix của framebuffer chính. Dùng ma trận nghịch đảo lấy vị trí mắt. Tách lượt đo này khỏi runner nghiệm thu và benchmark.
- Trước sửa, 4/10 lần (2 mỗi input) khung tạm dừng còn dùng hai pose khác nhau. Ví dụ stick lần 1, tick 72, input đã xóa, tốc độ Z của pose vẫn −2,65 m/s. Nội suy từ −2,00958 đến −2,05375 m với alpha 0,378 cho mắt và ma trận ở −2,02628 m. Khung tiếp tục cùng tick, vận tốc 0, mắt ở −2,05375 m. Chênh **27,47 mm**. Không có bước di chuyển mới. Sau đóng hộp thoại, Z của pose không đổi, cả ba thành phần vận tốc và input di chuyển đều bằng 0 trong các mẫu ở cả hai bản.
- **Renderer** có thể vẽ khung duy nhất khi tạm dừng trước khi effect dừng pose chạy. Lúc đó cảnh giữ phép nội suy cũ cho tới khi vẽ tiếp. [Lake.tsx](../../../src/render/Lake.tsx) chuyển xử lý tạm dừng sang layout effect, đặt hai pose bằng nhau, reset chuyển động mắt và yêu cầu vẽ trong chế độ demand. Đặt cờ bỏ qua thời gian gián đoạn trước khung tiếp tục. Giữ nguyên cách di chuyển, phanh, collision, input và bước mô phỏng.
- **Timing của test** cũng có thể làm lộ lỗi. Sau sửa, stick lần 5 đọc ở 79,1 ms, vẫn là khung 355. Khung tiếp tục 356 bắt đầu ở 79,9 ms. Hộp thoại đóng chưa bảo đảm có lượt vẽ mới. Không tái hiện chính xác thời điểm đọc của ba FAIL lịch sử trong trace trước sửa. Đã tái hiện sai lệch bằng so trực tiếp với khung tạm dừng trên build cũ.
- [PA-01](../../../tests/browser/movement.spec.ts) đợi có vẽ sau blur, lấy mốc ngay khi nhấn Tiếp tục, theo dõi cả ma trận qua từng rAF, yêu cầu lượt vẽ sau khi UI trở lại và giữ phép so mắt tuyệt đối trong cửa sổ 500 ms cũ. Đếm draw vì Three có thể tái dùng uniform. Giá trị view chỉ lấy từ lượt chính. Kiểm lệnh đi lùi mới bằng cả hai kiểu điều khiển. Không thêm khoảng chờ cố định, đổi timeout hay sai số.
- Sau sửa **0/10** chu kỳ lệch Z từ lúc đóng hộp thoại đến cuối quan sát. Cả 10 khung tạm dừng có hai pose Z trùng nhau và vận tốc bằng 0. CSV ghi mốc ms tương đối với blur, tọa độ theo mét, viewDeltaMm là Z cuối trừ Z lúc đóng. pausedId là khung cuối trước đóng, pausedFlag cho biết renderer đã nhận cờ hay chưa. uploadMs là lần ghi ma trận gần nhất. resumeMs là mốc tính mắt đầu tiên sau đóng. poseOrVelocityChanges đếm khung đổi Z hoặc có vận tốc, activeInputs đếm khung có mẫu di chuyển hoặc chạy sau đóng. Đây là đo logic và lệnh render, chưa đo thời điểm màn hình vật lý xuất ảnh.

## Kiểm tra theo D80

Main sạch `5e0b89ba42cbaa987bb90bb68f2157f1ebcdf4ad`. Phiên `--session resume092d-xe --workers 1`. Phạm vi PA-01, P01–04/P07, mất focus, tạm dừng, phục hồi, nhận input và hồi quy cảnh dùng chung. Base tích lũy VA-02 giữ `5697073`.

- A · test:plan và test:changed với `--baseline --perf P1 --route porch --conditions xeresume`. T0/P1, run-3BSIUf 41,06 s, dùng lại build D. Hai khung >100 ms đã có ở đối chứng.
- C · test:targeted với `--suite tests/browser/movement.spec.ts --name "PA-01 stop"`, T1/P0. run-OLojzI 34,04 s, build cũ bàn phím qua, joystick FAIL khi so ma trận. run-iq6Y0f 44,90 s sau sửa qua 2/2. Vì có lần UI hiện trước khung dừng nên lấy mốc đúng lúc nhấn. run-R9Nz2B 35,89 s qua 2/2. Chẩn đoán trace riêng 28,4 và 25,6 s, không cấp PASS.
- D · test:plan, test:final --list, test:changed với `--task fix --base 5e0b89b --perf P1 --route porch --conditions xeresume`. Lake.tsx thuộc shell, yêu cầu T2 Extended. Thay build làm mất hiệu lực cache 106 ca Chromium. Dùng lại build của C trong phiên sửa và mốc P1. PB-05A ước tính 1.458 s cho 79 ca khớp.
- D lần đầu · run-jlE9Wu 1.780,19 s. Static, 46 strategy, typecheck, lint, 259 unit trong 18 file qua. 96/97 Chromium chức năng qua, gồm PA-01 bàn phím 13,5 s và joystick 13,8 s, PA-02/03, blur và visibility. Chưa chạy độc quyền hoặc P1.
- **A13 · FAIL lần đầu, cần theo dõi** · depth.spec.ts:249 touch, sau hủy và giữ lại, chờ 10 s đọc inventory.wool được 0 thay vì 1. Snapshot giao diện báo +1 len, nhưng thông báo của FarmSession.apply xuất hiện sau khi lên lịch lưu, chưa xác nhận IndexedDB đã ghi xong. Kịch bản này không nhấn Tiếp tục. Chưa xác định nguyên nhân, chưa đủ căn cứ phân loại regression hoặc mất save. C · test:targeted `--suite tests/browser/depth.spec.ts --name "touch care, interrupt"` run-AAa593 qua 1/1 trong 46,51 s, kiểm đúng một len sau reload. Giữ test và timeout gốc.
- D tiếp · Chưa có snapshot hợp lệ nên lập lại plan và list cùng base. test:changed cùng cờ, ghi `--reason` về A13 và phần độc quyền/P1 chưa chạy. run-0p3EFW 474,03 s, exit 0. Cùng build, không sửa sau lần trượt, dùng lại 96 ca, 18 file unit và công cụ. A13 cùng 9 ca độc quyền qua, tổng 106 ca Chromium có kết quả qua trên build này. Không dùng targeted để cấp PASS.
- E · test:report trước delta ghi 7 lượt CLI, 2 lần trượt kể trên, 2.456,59 s, 114 lượt browser thực thi tính cả targeted và 96 dùng lại. Plan/list và trace chẩn đoán tính riêng.

### P1 · VA02D-01

[Hai mẫu và các khung dài](cost.json) · `xeresume`, Chromium 160.0.8195.19, Iris Xe D3D11, 1366×768 DPR 1, V2, tuyến porch, preset mặc định, warm-up 3 s, 30 s mỗi bản, một worker, không quay video. Chưa khóa nhiệt, xung, nguồn hoặc tác vụ nền, chưa xác minh riêng driver và Hz. Tuyến đo lia ở hiên, không có pause/resume.

| Bản | FPS TB / trung vị | p95 / p99 / max ms | >50 / >100 ms | Draw trung vị / đỉnh |
|---|---|---|---|---|
| D tại 5e0b89b | 34,11 / 30,03 | 33,4 / 50,1 / 150 | 16 / 2 | 43 / 91 |
| Sau sửa | 38,21 / 30,12 | 33,4 / 50 / 650 | 5 / 1 | 43 / 91 |

Đối chứng có 100,1 ms và 150 ms. Sau sửa có một khung **650 ms** kết thúc ở giây 20,249. Runner báo warning đơn lẻ, không có flag nâng P2. Chưa xác minh nguyên nhân, input trễ và số tick bỏ tại điểm này. Giữ tín hiệu mới trong VA02D-02 để kiểm lại ở 11.0/11.2. Một mẫu không chứng minh tăng tốc, không thay mốc P2 của A–D. Không chạy T3, P2 hay P3 trong phiên sửa.

## Rà soát tích lũy VA-02 · PARTIAL

| Phần | Quyết định và giới hạn |
|---|---|
| [A · Thông](../09.2A/README.md) | D96 duyệt. Kiểm hai chiều và gốc neo trong D. Lá mảnh xa vẫn có thể lấp lánh. |
| [B · Cỏ](../09.2B/README.md) | D97 duyệt. D giữ tile, sửa chuyển tiếp, hồi phục theo gốc lá. |
| [C · Hoa](../09.2C/README.md) | D98 duyệt. D kiểm chiều cao tiếp xúc 3D và đường qua dưới chậu. |
| [D · Tổng thể](../09.2D/README.md) | D99 duyệt D và A–D. Bằng chứng W01/W05, ENV-06 gồm lặng, gió nhẹ/mạnh, mưa và Giảm rung. V1/V3 đọc được tuyến trong cảnh đã kiểm. Chưa loại hết thay đổi độ dày tán và mất nhụy xa, chưa cô lập bằng clip cú nhảy chạm cành thông thấp nhất. |

**Hiệu năng** · Giữ [P2 hiên Medium](../09.2D/cost.json) trước A → D, 59,94 → 43,25 FPS trung bình, p95 16,8 → 33,4 ms, draw đỉnh 79 → 91. C đo lại → D, 41,71 → 43,25 FPS, p95 cùng 33,4 ms, 4 → 1 khung >100 ms. Giữ VA02A-01, VA02B-01/02, VA02C-01 và VA02D-02 cùng toàn bộ issue cũ. 11.0/11.2 đối chiếu cùng nguồn, nhiệt và xung, tách tải lạnh, lia, shader, alpha, bóng, gương, buffer, mưa, bến, vườn và kính đầy tải. 11.4 kiểm Auto.

**Development Acceptance** · Đã duyệt hình. [09.3](../../../phases/09.3-architecture.md) phụ thuộc 09.2. Khi VA-02 còn PARTIAL, chỉ đề xuất xin duyệt riêng một mẫu cửa kho hiện có theo [D99](../../DECISIONS.md). Giới hạn ở bề mặt gỗ, nẹp, bản lề và vết mòn, tái dùng vật liệu. Giữ ID, proxy, socket, snap, va chạm, thời gian, lối đi. Kiểm H01–H06, hành trình cả hai phía, trời mưa, đêm, V3/V5/V6 và chi phí trước khi xét nhân rộng. Chưa triển khai.

**Release Acceptance** · Chưa đạt. Giữ PA02-01 FAIL, 06A–08, VA-00A và VA-01 PARTIAL. Android thật và iOS thật đều UNVERIFIED. High trên GPU đích, WebKit, thao tác vật lý với cửa sổ thật, playtest độc lập, stress và soak cũng UNVERIFIED. Chỉ ghi nhận Chromium trên máy Iris Xe và touch giả lập trong phiên này.

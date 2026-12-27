# UI-05 · Final QA trên PR #30

[D147](../../../DECISIONS.md#d147) · [152 ca Chromium](matrix.md) · [Dữ liệu U03](controls.json) · [Gate 10 và baseline 10.0](../gate.md) · [Bằng chứng D146](../hotfix/README.md)

## A · Vì sao tách ca

27/12/2026. Checkout sạch tại `1245b29` trên `phase/10.5-accessibility`, cùng đầu nhánh với [PR #30](https://github.com/longnv99/slow-life-farm/pull/30). Main `29e6056`. Báo cáo và delta plan đầu phiên `access105` xác nhận checkpoint G9MNA9 còn mở, khớp đầu vào, T0/P0 trước sửa. Giữ base tích lũy `57d690f`, nhiệm vụ phase, scope ui, input, camera, save, fishing, farm, audio và điều kiện inventory như D146.

[Ca cũ](https://github.com/longnv99/slow-life-farm/blob/1245b29/tests/browser/controls.spec.ts#L1296) dùng chung 60 s cho mở thế giới, HUD, sáu lần đổi kích thước, phóng chữ, chụp ba ảnh và điều hướng qua nhiều lớp. [Log gốc](../hotfix/controls.json) cho thấy có lần hết giờ khi gửi I, có lần khi chụp ảnh. G9MNA9 dừng lúc chụp 390×844 sau khi font đã tải. Focus ở Tiếp tục, chưa tới bước mở Túi. Không xóa hay đổi phân loại lần trượt đó.

**Thử nghiệm 6Ut2DP.** Tách phần đọc kích thước, phóng chữ và ảnh ra trước, vẫn mở ở 1280×720, kiểm số ô rồi mới chuyển dọc để thao tác. Tới khi Tiếp tục nhận focus đã mất 41.855 ms. Từ đó tới sau khi focus về Nhật ký ven hồ thêm 18.638 ms. Tổng 60.493 ms vượt trần dù đã tới cuối chuỗi phím. Reporter ghi 66.251 ms kể cả dọn dẹp, FAIL, CLI 74,68 s. Vì vậy đưa cả HUD rộng và thao tác chuyển dọc thành một ca riêng. Giữ mọi lệnh của phần điều hướng ở đúng 390×844 như bản gốc.

**Đối chứng YdVPAE.** Mở thẳng ở 390×844 cần 20.027 ms đến cùng mốc focus, chuỗi điều hướng thêm 18.392 ms. Cùng phiên bản game và trình duyệt. Tải tích lũy của ca gộp đủ giải thích việc vượt giới hạn. Không xác định riêng chi phí vẽ, chờ driver hoặc ghi ảnh từ các số đo thời gian thực này. Không dùng số đó làm độ trễ đầu vào hay FPS. Không tái hiện lỗi hành vi cần sửa runtime.

## B–C · Đối chiếu assertion và bằng chứng

[Kiểm thử](../../../../tests/browser/controls.spec.ts#L1296) dùng context sạch cho từng ca, cùng profile V2 low, tắt wake như cũ, đổi Túi thành Tab và Nhật ký thành I. Mỗi lần đều vào nông trại qua UI, qua [waitForWorld](../../../../tests/browser/support.ts#L127) với HUD, WebGL2 còn hoạt động và chương trình shader hiện hành. Từng ca kết thúc bằng kiểm lỗi trang và console. Giữ [60 s mỗi test, 10 s mỗi assertion, không retry](../../../../playwright.config.ts) và một worker. [Kiểm bộ chọn](../../../../scripts/test-strategy.test.mjs) bao gồm cả sáu tên.

| Ca độc lập | Điều kiện kiểm | Review có video |
|---|---|---:|
| HUD rộng và xoay dọc | 1280×720, số ô hiện và chứa “Túi 4/24 ô”, Esc, Tiếp tục giữ focus sau chuyển sang 390×844 | 0NWveR · 34,280 s |
| Responsive desktop | 1920×1080, 1366×768, 1024×768 | aP1I2o · 29,185 s |
| Responsive compact | 844×390, 667×375, 390×844. [compact.png ở cỡ thường](compact.webp) | aP1I2o · 22,889 s |
| Chữ 200% desktop | Ba cỡ desktop, kiểm từng tiêu đề và nút | v3ZObw · 43,709 s |
| Chữ 200% compact | Ba cỡ compact, [pause-667.png](pause-667.webp) và [pause-390.png](pause-390.webp) | v3ZObw · 25,291 s |
| U03 U04 I01 S03 | [Điều hướng dọc](keyboard.mp4), không phụ thuộc bài kiểm bố cục | YdVPAE · 44,642 s |

- Mở các ca bố cục ở 667×375 rồi đổi cỡ thật theo nhóm, đợi font tại từng viewport. Kiểm thêm kích thước cửa sổ, biên dialog, tiêu đề và danh sách nút không rỗng. 12 mẫu review đều có tám nút và Tạm dừng. Không có mục vi phạm. Kiểm chiều rộng và cao nút ≥44 px, chiều cuộn tối đa bằng chiều hiển thị cộng 1 px trên mỗi trục.
- 200% vẫn là **phóng chữ**. Đọc cỡ tính toán của toàn bộ phần tử con trước khi nhân đôi, kiểm cả ngưỡng 44 px của h2 và button nhìn thấy, giữ soft assertion theo chiều rộng, gỡ font inline sau từng cỡ. Không thay cho zoom trình duyệt hoặc cỡ chữ hệ điều hành. Bài touch zoom U06 U07 vẫn chạy riêng.
- Giữ nguyên thứ tự từ nhấn Túi đồ, Tab trong Túi, Enter vào Tổng hợp, giữ Esc, trả focus hai lớp. Lưu & khôi phục → Tạo nông trại mới → Hủy, Back qua sự kiện cancel, mở lại, giữ Esc qua blur, trở về đúng nút. Từ HUD, Tab mở Túi, Esc trả focus về Mở túi đồ, I mở Nhật ký, Esc trả focus về Nhật ký ven hồ. Không xác nhận tạo nông trại. Back vật lý vẫn cần máy thật.
- Đã xem ảnh production cạnh G9MNA9, gồm cả ảnh lỗi dọc, và chuỗi khung video. Ở 667 chữ thường có hai cột. Khi chữ lớn, danh sách cuộn một cột, tiêu đề xuống dòng, nút Tiếp tục và viền focus vẫn rõ. Ảnh dọc có đủ các lệnh. So bố cục với [Cozy Soft Glass](../../10.1/soft-glass/README.md), [Mobile V3.3](../../10.1/mobile-v33/README.md) và [ảnh D145](../review.html). Không yêu cầu nền cảnh động giống từng pixel.
- Ba PNG vẫn được chụp cả ở D, có SHA-256 trong [số liệu](controls.json). Bản review chuyển WebP chất lượng 94. Clip từ giây 17 của WebM YdVPAE, cắt lề xám ngoài khung dọc, H.264 CRF 18, tốc độ gốc, không âm. Video không bắt mọi lần đổi focus giữa hai khung. Đối chiếu bằng assertion trên DOM.
- B OJpoC2 kiểm typecheck và lint trước khi tách HUD, 27,94 s. C chạy T1/P0. Toàn lượt YdVPAE 55,79 s, v3ZObw 75,79 s, aP1I2o 58,74 s, 0NWveR 41,22 s. Mỗi lượt review đi hết có exit 2, UNVERIFIED, chỉ dùng để chẩn đoán.

## D · Hai lần đối chiếu

**00xjnR · 3.785,53 s · exit 1.** Delta T2 Extended/P2 inventory theo D108, Chromium 156.0.8078.79 trên Cloud, WebGL2 ANGLE SwiftShader. Plan cho 152 ID thay vì 147. Thay đổi bộ chọn làm mất hiệu lực receipt trước. Chạy mới 61, không dùng lại PASS trình duyệt. PB05A chỉ khớp 79 ID (1.458 s), D107 khớp 23 (873 s). Dự kiến 55–70 phút dựa trên BbblY9 và năm ca tăng thêm. Static, 90 kiểm thử chiến lược, typecheck, lint, 673 unit trên 28 tệp đều qua. Build CACHED_PASS từ 3nes6d. Có 56 PASS, 5 FAIL, 91 DEFERRED_HARDWARE. Không đo P2 bằng renderer phần mềm.

**UI05-04 · 6/6 PASS trên Chromium Cloud.** HUD rộng 31,375 s. Responsive desktop và compact 34,239 và 28,436 s. Chữ 200% desktop và compact 31,281 và 26,090 s. Phím 36,042 s, gồm 16.586 ms chuẩn bị và 14.192 ms điều hướng tới khi focus về Nhật ký ven hồ. Cả 12 bộ số đo có đúng tám nút, không lỗi hình học. Ba WebP bố cục trên lấy từ PNG của chính lượt D. Kiểm tra lại bằng so sánh mã từ `1245b29`, hai assertion HUD và toàn bộ chuỗi từ click Túi đồ đến assertion cuối về Nhật ký giống nguyên văn. Các test liền trước và sau không đổi. Qua cả U06 U07, touch zoom và ba ca SaveAlert của D146.

**Ba FAIL walk.** PB-02 / P08 / PA-01 lần lượt 90,290 / 84,297 / 98,336 s. Thông báo và stack từng ID trùng G9MNA9, hết 12.000 ms tại [walk](../../../../tests/browser/support.ts#L213). Control riêng 15 s không có mẫu. Không xác định nguyên nhân hoặc suy ra kết quả giao dịch chưa đến được.

**Hai FAIL cần đối chiếu với G9MNA9.** Sau 00xjnR quay lại C, mỗi lần dùng T1/P0 với video và một worker mới. Hai lượt review đi hết có exit 2. Không thay code hay ngưỡng giữa các lần chạy.

| Ca UI-04 | 00xjnR | Đối chứng riêng |
|---|---|---|
| [Cuộn ngang dải hạt](../../../../tests/browser/controls.spec.ts#L1012) | 176,229 s. Sau bài ba ngón và xoay màn hình, không quan sát được scrollLeft dương trong 10 s. Xà lách còn được chọn. Cùng dòng và thông báo với BdzKlB, ca đã từng qua ở G9MNA9 | CjkjP9, 170,04 s cả CLI. [Cuộn tới cuối](scroll.webp) mà không đổi hạt sau ba lần kéo 48 px. Kiểm bàn phím số, focus, Enter và snapshot đi hết |
| [Chín nút hạt và HUD](../../../../tests/browser/inventory.spec.ts#L876) | 245,278 s. Sau bài ô đất màn ngang, hết 10 s chờ lựa chọn, hình học, nút đích và trạng thái idle. Cây truy cập có Bắp cải active và pressed. Lần lỗi không ghi giá trị từng trường nên chưa biết điều kiện nào trượt | gs7EES, 352,58 s cả CLI. [Chạm tới Phân](taps.webp), đủ chín lần chọn, không đổi vị trí. Đi hết các kiểm tra Tạm dừng, Túi và bốn mục Nhật ký |

Hai ảnh trên là khung video chẩn đoán tại giây 155 và 340, WebP 94. Hai bài UI-04 và runtime đều không thay đổi so với D146. Các lần chạy riêng hỗ trợ kiểm tra thứ tự lô nhưng không cô lập được chi phí khung hình, ghi video hay chờ trình duyệt.

**oLnj3A · 734,82 s · exit 1.** Đầu vào không đổi. Sau kiểm C lập plan toàn phase và kiểm giả thuyết thứ tự lô bằng `--reason`. Chỉ 5 ID còn thiếu, giữ 56 PASS từ 00xjnR. Hai bài UI-04 đi cùng nhau, không quay video, không chạy sau ba ngón hay ô đất. Cuộn qua trong 144,721 s, chín nút qua trong 282,742 s. Không thay predicate 10 s, cỡ, thao tác hoặc dữ liệu. Vẫn theo dõi dao động, chưa đủ căn cứ quy lỗi cho môi trường. [Trích log cả hai lượt, hai lần review và control](regression.json).

| Kết quả D cuối | Số ca | Nguồn |
|---|---:|---|
| PASS | 2 | Hai bài UI-04 trên |
| CACHED_PASS | 56 | 00xjnR, gồm toàn bộ sáu ca mới và 13/13 ca toàn vẹn |
| FAIL | 3 | PB-02, P08, PA-01 ở cùng walk 12 s. Lần lượt 87,401 / 85,498 / 96,418 s |
| DEFERRED_HARDWARE | 91 | 43 walk, 37 thời gian thực, 11 timing |
| BLOCKED_ENVIRONMENT / UNVERIFIED | 0 / 0 | Chỉ tính 152 ID Chromium trong D |

Không cộng hai lượt. Đối chiếu [146 ca chung](matrix.md) với G9MNA9, tính riêng nguồn PASS mới và dùng lại, không có FAIL mới hoặc nghĩa vụ bị loại ở kết quả cuối. Chỉ còn ba FAIL đã biết. Chưa kết luận cho phần chưa chạy. Static PASS, dùng lại chiến lược, typecheck, lint, unit và build. Kích thước dist khớp [D146](../hotfix/README.md).

| Byte gốc / gzip Node zlib 6 | D146 | D147 |
|---|---:|---:|
| CSS | 138825 / 27742 | 138825 / 27742 |
| JS vào | 455320 / 152099 | 455320 / 152099 |
| Lake | 1241192 / 368526 | 1241192 / 368526 |

## E · Gate và bàn giao

**Kiểm tĩnh.** RwfWuH, delta T0/P0 1,46 s. Static qua, exit 2 vì checkpoint D còn mở. Báo cáo phiên trỏ về oLnj3A, không có tiến trình đang chạy, còn 97 ca và P2. Đã kiểm diff, các liên kết nội bộ, từng ID và tệp queue. Sau khi ghi kết quả, kiểm lại cùng delta tài liệu. Không gia hạn PASS.

**Development Acceptance · PARTIAL.** Đủ bằng chứng để yêu cầu review phần độc lập của #30. Không xác nhận đủ điều kiện merge. UI05-04 đã xử lý trong kiểm thử. Không thay game, Mouse Look, thiết kế, gameplay, economy hoặc save v6. So với [10.0](../../10.0/README.md), giữ đánh giá UX-01–03, UX-06 và [14 tuyến](../../10.0/user-journeys.md) của [gate 10](../gate.md). Tăng độ bao phủ chữ và focus, không có số liệu playtest người dùng mới. SAVE-01–05 chỉ qua trong phạm vi tự động đã chạy. UI-05 và Phase 10 chưa đóng.

**Release Acceptance · PARTIAL.** Giữ [PB-02, P08, PA-01, J03 và phần cứng](../../../../phases/11-qa.md#access105) theo quyết định chủ dự án. Giữ các đo J03 từ [D146](../hotfix/README.md), chưa coi 126 → 2.325 ms là thời gian giao dịch. Cần đối chứng lần đầu và lặp, click, ghi, biên nhận và frame trên GPU thật. Kiểm phím, Back vật lý, chuyển focus, font và zoom hệ điều hành, TalkBack, VoiceOver, Assist, âm, rung, notch, chạm nhầm và dải hạt sau xoay. Không bắt đầu 11.

**[Queue Windows](hardware-access105.json).** Chép nguyên từ runner sau oLnj3A. 97 ca gồm 91 hoãn và sáu đối chứng đã chạy mẫu, 9 ưu tiên. Nguồn `b9200f536f634948e93a80a7563c4dc466a4967e79a311b34131ec28803a4487`. Trường head là `1245b29` trước commit, dùng checkout có bộ test D147. Không ghép queue D145/D146 khác nguồn. Kiểm trên Windows với Chromium GPU đã xác minh, ưu tiên Iris Xe. So P2 inventory ba lượt 60 s mỗi bản, cùng điều kiện với `57d690f` theo [quy trình](../README.md). Kiểm remaining.json nếu còn ca chưa chạy.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.5/final/hardware-access105.json test-results/hardware-access105.json
npm run test:hardware -- --queue test-results/hardware-access105.json --workers 1 --list
npm run test:hardware -- --queue test-results/hardware-access105.json --workers 1
```

### Nhật ký lệnh trên Cloud

Giữ cache trình duyệt, subreaper và một worker theo [hướng dẫn Cloud](../../../CLOUD_DEVELOPMENT.md). Lý do rút gọn, không phải yêu cầu chạy lặp.

```bash
opts="--session access105 --workers 1"
keys="--suite tests/browser/controls.spec.ts"
npm run test:report -- --session access105
npm run test:plan -- --mode delta $opts
npm run test:dev -- $opts
npm run test:targeted -- $opts $keys --name 'UI-05 U03 U04 I01' --review --reason 'Isolate D146 keyboard path after the combined timeout'
npm run test:targeted -- $opts $keys --name 'UI-05 U03 U04 I01' --review --reason 'Move wide HUD and resize into their own case after 6Ut2DP'
npm run test:targeted -- $opts $keys --name 'UI-05 U03 U04 zoom' --review
npm run test:targeted -- $opts $keys --name 'UI-05 U03 U04 responsive' --review
npm run test:targeted -- $opts $keys --name 'UI-05 U03 U04 wide HUD' --review
npm run test:plan -- --mode delta $opts
npm run test:delta -- $opts --reason 'Six independent tests for G9MNA9, compare walk and all unaffected IDs'
npm run test:targeted -- $opts --suite tests/browser/inventory.spec.ts --name 'UI-04 fixed HUD' --review --reason 'Inspect supply selections without preceding plot cases'
npm run test:targeted -- $opts $keys --name 'U03 U04 stable thumb lanes' --review --reason 'Record scrolling in a worker without three contacts'
scope="--task phase --base 57d690f --scope ui,input,camera,save,fishing,farm,audio --route inventory --conditions access105"
order="Check both UI-04 tests together without preceding rotation or plots after CjkjP9 and gs7EES. Keep walk probes."
npm run test:plan -- $opts $scope --reason "$order"
npm run test:changed -- $opts $scope --reason "$order"
npm run test:plan -- --mode delta $opts
npm run test:delta -- $opts
npm run test:report -- --session access105
```

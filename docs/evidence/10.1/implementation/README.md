# 10.1 · Cozy Soft Glass trong game

[Trước và sau](review.html) · [Mẫu 03](../soft-glass/screenshots/03-inventory.png) · [Mẫu 04](../soft-glass/screenshots/04-pause-menu.png) · [D133](../../../DECISIONS.md#d133) · [Danh mục tài nguyên](../../../ASSET_MANIFEST.md)

**Development Acceptance · Chờ chủ dự án duyệt tích hợp.** Trên nhánh `phase/10.1-cozy-design-implementation` từ main sạch `89eb5ebe9e3974f432a9c12b653689be7a67cd50`, đã xác minh tổ tiên `1ac21a6`. Chủ dự án duyệt vòng 2 và cho phép làm riêng phần này theo D85. Dừng ở Draft PR. Chưa mở 10.1A, 10.2 hay 10.3. Giữ D126, D128, D130–132 và các FAIL cũ.

**Release Acceptance · UI-01 PARTIAL.** UI-00 vẫn PARTIAL. Iris Xe, các kênh desktop đích, Android và iOS thật, zoom hệ thống, safe area vật lý, bàn phím ảo, độ rõ khi mất sắc độ và playtest độc lập UNVERIFIED. QA cùng chủ dự án kiểm lại ở 11 hoặc trước phát hành, bao gồm stress, soak và chi phí trên GPU. Các kiểm tra DOM/ảnh dưới đây là chẩn đoán trên build sản phẩm.

## Phạm vi và khác biệt với vòng 2

| Bề mặt | Thành phần | Điều giữ nguyên và khác biệt |
|---|---|---|
| U04 · [Tạm dừng](../../../../src/ui/App.tsx) | [PauseTitle, Picture, Slider](../../../../src/ui/cozy/Cozy.tsx), [token, nút, focus](../../../../src/ui/cozy/theme.css) | Tiếp tục ở đầu. Nhật ký dùng sổ hiện có. Cài đặt đưa focus tới điều khiển trong cùng bảng, cuộn đến số dư và hướng dẫn. Thời tiết thay vị trí về menu vì game chưa có menu đó. Giữ speed, âm, phím, H17, steady và camera. |
| I01–03, I05–06, I09, A14, C12 · [Túi, kho, quầy](../../../../src/ui/Inventory.tsx) | Choice dùng cho tab và ô, Quantity, Toast, [lưới](../../../../src/ui/inventory.css) | Giữ thứ tự catalog, chồng 99, sức chứa 24/48. Các ngăn cho biết nơi lấy đồ. Có số dư, lô, giá, Tất cả, trang bị, trợ cấp và mở rộng theo điều kiện. Một số món giữ SVG cũ. Cánh hoa nằm trong bảng để không che nút. Cuộn trên màn hẹp. |
| S02 và phục hồi · [Bản lưu](../../../../src/ui/Saves.tsx), F10 · Nhổ cây | Dialog native, SaveAlert, Warning, Toast, nút nguy hiểm | Ưu tiên Giữ cây hoặc Hủy. Esc trong xác nhận thay thế trả về lựa chọn trước. Dùng trạng thái ghi hiện có, chặn đóng trong lúc chờ. Khi lỗi, giữ đường xuất dữ liệu, khôi phục hoặc tải lại. Không tự gửi lại giao dịch. |
| [Cá chờ](../../../../src/ui/Fishing.tsx) | Cùng Inventory ở chế độ pending | Chỉ cất bớt, khóa kho và giữ lối quay lại. Không đổi điều kiện Giữ/Thả. |

CSS giới hạn theo dialog và hai dấu HUD. Một lớp blur 17 px dưới bảng, nền dự phòng #eddfc6 khi thiếu hỗ trợ hoặc giảm độ trong suốt. Có thể kiểm nền đặc bằng `document.documentElement.dataset.glass = 'solid'`. Phản hồi 145 ms, nhấn tức thì, giảm về 0 theo prefers-reduced-motion. Chỉ dùng tài nguyên nội bộ, không đưa cảnh mẫu, mã đo hoặc trang duyệt vào game.

## Kiểm UI-01

[Ảnh gốc và focus trước](before-shots.json) · [Sau](after-shots.json) · [Bố cục](layout.json) · [Tương phản](contrast.json). Chromium 156.0.8078.79, Playwright 1.66.0, Linux, DPR 1. Dùng [studio](../../09.9/studio.mjs) chế độ C, Low, seed 808, V2 tại luống 05, dữ liệu canh tác hợp lệ bổ sung hàng cho phép so ảnh. Cặp desktop 1366×768 cùng camera (17,093 / 2,13 / −3,533), yaw 3,018, pitch −0,79. Tick 677 ở Tạm dừng và Túi. Giữ HUD hiện hành, không đổi camera để giống phông hồ. WebP 88 cho review.

| Phát hiện | Bằng chứng sau sửa |
|---|---|
| UX06 · 8 nhãn Pause tràn ở 200% | [layout.mjs](layout.mjs) kiểm 6 trạng thái × 6 cỡ × 2 mức chữ, 72/72 với 852 lượt kiểm đích bấm không phát hiện tràn ngang, nội dung nút cao hơn vùng bấm, nút giao nhau hay mục dưới 44×44. Kiểm nhổ, Pause, lưu, thay thế, Túi và Kho trống. Gấp đôi font tính sẵn từng phần tử như audit. Cần cuộn ở chữ lớn và màn ngang thấp. |
| UX11 · Đàn vật nuôi | Summary tăng 26 → 46 CSS px ở 1366. Kiểm trong cả sáu cỡ. Không đổi dữ liệu đàn. |
| UX18 · Chọn ngoài màu | [Dấu hình thoi](after-seeds.webp) trong ô và vật tư đi cùng aria-pressed có sẵn. Đối chiếu pixel PNG cùng tick, chỉ khác dấu 14×13 và 15×15 bên trong ô cùng vùng focus nút reset. Không tăng kích thước hay thêm cụm HUD. Giữ mốc **12,14% ở 1366×768** của prototype cho 10.2, không coi đó là độ che game. Cần người thử. |
| UX19 · Focus | [Tiếp tục](after-pause.webp) dùng hai vành #102b19 và #fff9df đạt 14,38:1 giữa hai màu. Núm và rãnh slider 10,50:1. Viền cũ vàng trên kem 1,67:1 ở audit. |

[contrast.mjs](contrast.mjs) so lõi nét chữ và nền chụp khi giấu chữ trên bốn màn tại 1366×768, cùng cách lấy mẫu sRGB như vòng 2. Tỷ số thấp nhất trong các mẫu hiện trên màn hình, không chứng nhận mọi pixel, trạng thái hover hoặc toàn bộ WCAG.

| Nền | Chữ thường ≥4,5 | Chữ lớn ≥3 |
|---|---:|---:|
| Ngày | 6,77 | 5,74 |
| Đêm | 6,36 | 5,74 |
| Mưa | 6,77 | 5,74 |
| Đặc | 6,77 | 5,74 |

Kiểm fc-query với [câu thử và U+1EA0–1EF9](../soft-glass/measurements/fonts.py), đổi thư mục sang src/ui/cozy/fonts. Đủ 324 mã duy nhất trên mỗi độ đậm. Vòng đầu phát hiện trang trí vượt mép, crop hàng cuối và gói hạt vượt ô. Sửa vị trí hoa, bỏ giới hạn lưới cũ và căn gói hạt vào trong. Đã mở ảnh đối chiếu sau sửa. Phần hiển thị khác mẫu còn lại là HUD bên dưới, bố cục cuộn, hình riêng từng món và đường vào chức năng thật.

## Chi phí mở Túi

[Trước](before.json) · [Kính](glass.json) · [Kem đặc](solid.json) · [Kịch bản thời gian thực](live.mjs). Cùng Chromium Linux, ANGLE GL với LIBGL_ALWAYS_SOFTWARE=1, LP_NUM_THREADS=4, V2, Low, 1366×768 DPR 1, context mới, giữ H17. Một phiên cho mỗi điều kiện. Khác với SwiftShader của runner. Không dùng studio, tắt render hay thay đồng hồ khi đo thời gian. Số liệu chẩn đoán, chưa phải P1.

| Tài nguyên | Trước B gốc / gzip | Sau B gốc / gzip |
|---|---:|---:|
| CSS | 24.434 / 6.470 | 39.155 / 10.231 |
| JS index | 400.398 / 133.848 | 405.313 / 135.627 |
| JS Lake | 1.239.942 / 368.065 | 1.239.942 / 368.065 |
| WOFF2 cục bộ | 0 | 68.684 B |
| 20 WebP | 0 | 341.478 B |

Gzip theo Node zlib từng tệp. SVG huy hiệu 2.252 B nguồn nằm trong CSS sau build. Tổng tăng CSS 3.761 B và JS 1.779 B gzip. Bảng dùng dist cuối index-CQ06QJRr, Lake-bcfQa9-B và index-BCoDQImj. Ảnh và trace lấy trước khi sửa riêng việc trả focus sau Hủy ở Bản lưu. Trace kính ghi JS index 405.127 / 135.562 B và Lake 1.239.942 / 368.066 B. Kiểm lại focus trên build cuối. Đến HUD chỉ yêu cầu các bundle, favicon và hai ảnh thông như cũ. Chưa tải WebP UI hay WOFF2. Túi mặc định tải thêm 215.350 B gồm 9 WebP và 4 font. Navigation đến lúc thấy footer 26.226 / 26.231 / 24.704 ms, chênh lệch gồm cả WebGL, H17 và lịch browser. Không suy ra khác biệt ổn định từ một lần tải.

Mỗi ô là lần đầu / trung vị 3 lần tiếp. Mốc DOM từ keydown đến MutationObserver của dialog, rAF là cơ hội vẽ kế tiếp. Layout và Paint từ trace CDP, số sự kiện × tổng ms trong cửa sổ thao tác. Đếm commit React qua DevTools hook, không suy số lần gọi từng component từ số commit.

| Điều kiện | DOM ms | rAF ms | Layout | Paint | Commit |
|---|---:|---:|---|---|---:|
| Trước · mở | 58,5 / 10,5 | 72,7 / 1.242,5 | 1×19,86 / 1×2,44 | 4×1,86 / 4×1,50 | 3 / 3 |
| Kính · mở | 71,4 / 15,0 | 83,6 / 74,8 | 3×53,91 / 3×2,85 | 5×4,24 / 5×5,01 | 3 / 3 |
| Đặc · mở | 113,5 / 15,0 | 132,2 / 88,9 | 3×46,93 / 3×2,27 | 5×6,49 / 5×3,39 | 3 / 3 |
| Trước · đóng | 8,3 / 6,4 | 15,6 / 1.158,6 | 1×0,08 / 1×0,08 | 2×0,29 / 2×0,43 | 2 / 3 |
| Kính · đóng | 6,6 / 5,1 | 224,2 / 1.084,4 | 1×0,11 / 1×0,11 | 2×0,29 / 2×0,38 | 3 / 3 |
| Đặc · đóng | 3,4 / 3,9 | 233,5 / 1.056,7 | 1×0,08 / 1×0,09 | 2×0,37 / 2×0,41 | 3 / 3 |

Hover và giữ chuột trước khi nhả đều 0 commit. Kính có một Layout 0,42 / 0,31 ms và 3 / 0 Paint trong hai khoảng tương ứng. Việc vẽ lại sau nhả chuột không nằm trong hai khoảng này.

**Khựng khi đóng** · Lần đầu, DOM và layout cộng paint đều nhanh, không có Decode Image trong trace đóng. rAF thứ nhất chậm hơn bản gốc cả khi tắt blur. rAF thứ hai lúc đóng lặp có trung vị 1.166,3 → 2.740,1 ms với kính, 2.688,5 ms với nền đặc. Chi phí tăng đầu vào khi mở có thêm layout và tải theo nhu cầu. Dữ liệu chưa cô lập được nguyên nhân chờ khung sau đóng. Cần đối chiếu browser compositor và scene khi tiếp tục trên Iris Xe thật với P1 Inventory, nâng P2 nếu Budget yêu cầu. Giữ mở rủi ro này. Quan sát 319,6 ms của prototype không phải ngưỡng.

## Giao dịch và cách tái hiện

- [trade.mjs](trade.mjs) · [Đọc lại IndexedDB](trade.json). Quầy từ vườn, lượng 999 bị khóa. Nhấn đúp mua 2 hạt cà chua, số dư từ 300 còn 280, hạt từ 6 lên 8. Bán một cà rốt còn 4 và 284 xu. Xem đề nghị mở 12 ô, không mua. Phiên chạm khác đầy 24 ô với cá hồi chờ. Esc quay lại, mở lại và cất 6 hạt cà rốt. Revision 1 → 2 giữ nguyên pending, khóa lấy ra. Quay lại và Giữ cá ghi revision 3, đúng một cá, kept 1 và pending rỗng.
- [screens.mjs](screens.mjs) · Hủy nhổ giữ dâu ở ô 05. Buộc abort khi ghi current, đóng Túi vẫn còn 12 quả. Giữ cảnh báo, không báo cất thành công. So [trước](before-error.webp) và [sau](after-error.webp).
- [layout.mjs](layout.mjs) · Chạm mô phỏng mở Túi từ Pause, tăng hai lần, cất 3 dâu, lấy tất cả từ Kho, hết hàng trong Kho, quay lại đúng luống và đủ 12 dâu. Thử xác nhận thay thế, Esc và Hủy an toàn. Không có pageerror trong các lượt chẩn đoán cuối.

Từ gốc repo dùng biến môi trường trong [Cloud](../../../CLOUD_DEVELOPMENT.md). Đặt bản build 89eb5eb ở test-results/cozy/base cho live trước khi thay đổi. Chụp before lúc dist vẫn ở 89eb5eb. Sau đó build lại từ nhánh tích hợp. Chạy lần lượt, dừng preview riêng trước khi dùng. Tất cả kết quả tạm ra test-results/cozy, giữ riêng phép đo và ảnh. Các script này dùng studio và trace phục vụ đối chiếu, không tính vào receipt.

```sh
d=docs/evidence/10.1/implementation
mkdir -p test-results/cozy
node "$d/live.mjs" before
node "$d/screens.mjs" C before
# Sau khi chuyển sang build tích hợp
npm run build
node "$d/layout.mjs" C shots
node "$d/contrast.mjs" C
node "$d/screens.mjs" C after
node "$d/live.mjs" glass
node "$d/live.mjs" solid
node "$d/trade.mjs" C
```

## D108 · cozy101

Node 24.22.3, npm 11.19.1, một worker. Base tích lũy 89eb5eb. A chọn UI-01 và các tuyến giao dịch, ghi và input liên quan. C kiểm bản sản phẩm. D lập lại plan trên toàn diff. Cloud Linux, Chromium 156, ANGLE Vulkan SwiftShader. T2 Extended dự kiến 15–30 phút, PB05A khớp 79 ca tương đương 1.458 giây tuần tự. Chọn 109 ID, tối đa 26 mới tại Cloud, không có browser receipt dùng lại. 89 ID cần phần cứng trong plan, có giao với nhóm chạy trên Cloud. Có thể dùng lại build từ C. **P1 Inventory hoãn** vì không có GPU xác minh. Không suy FPS từ Cloud.

| Lượt | Thời gian | Kết quả |
|---|---:|---|
| C · BtePWE và DtbmC4 | 73,75 và 67,82 s | FAIL chuột. Sau Enter tiếp tục, nút Tạm dừng hiện nhưng click hết 15 s khi đợi ổn định ở viewport mặc định và khi cuộn vào khung ở 667×375. Giữ cả hai FAIL. |
| C · 6EX6Pb | 3,89 s | FAIL kiểm tĩnh do liên kết review trước khi có tệp. Đã tạo review và kiểm lại. |
| C · 4Zcqih | 69,46 s | Đổi sang kích hoạt nút HUD bằng Enter để cô lập focus. FAIL mới do còn giữ tham chiếu tới nút đã tháo sau Esc trong xác nhận. |
| C · FzzdXg | 69,26 s | Sửa bằng cách tìm lại nút gốc khi render. Build và 1/1 UI-01 PASS ở 667×375. Giữ click và nhấn đúp cho các thao tác trong bảng. |
| D · AqhEcU | 33,58 s | **FAIL**, exit 1. Static, 82/82 strategy và typecheck đạt. Lint toàn kho trượt trước Vitest, build và Playwright. 0 PASS, 0 CACHED_PASS, 0 FAIL browser, 0 BLOCKED_ENVIRONMENT, 83 DEFERRED_HARDWARE, 26 UNVERIFIED. |
| C bổ sung · U70H4i | 11,32 s | T1/P0, 373/373 unit đạt ở cả 20 suite trong lựa chọn D. |
| C bổ sung · bSILPf | 39,47 s | Dùng lại build FzzdXg. 1/1 Chromium SAVE-01 PASS. Cất 6 hạt khi Túi đầy, tải lại, nhấn đúp Giữ cá, kiểm kho còn 6, cá chép 1 và sổ kept 1. |

**Lint** · 480 lỗi ở 29 tệp trong 10.0, concepts và soft-glass. 470 no-undef, 6 biến không dùng, 3 khoảng trắng và 1 escape. Đối chiếu trực tiếp với origin/main, cả 29 tệp, cấu hình lint và lockfile không đổi. ESLint riêng tất cả TS/TSX/MJS mới và sửa đạt với max-warnings 0. Không sửa bằng chứng cũ, không tắt kiểm tra. Cần xử lý lint lịch sử riêng trước khi kiểm đầy đủ D. Các lượt C không đóng checkpoint D.

**Đối chứng chuột trên main** · 1 ca độc lập, build 89eb5eb, 46,8 s, FAIL. Chromium SwiftShader cùng cờ, một worker, 667×375, fixture createFarm có 12 dâu, helper open ở V2. Esc, focus Tiếp tục thủ công vì bản cũ chưa ưu tiên nút, Enter, đợi dialog ẩn và click Tạm dừng. Hết 15 s cùng thao tác. Log trước dừng ngay sau khi cuộn, bản tích hợp dừng trong bước cuộn. Hiện tượng này có từ main, chưa phân lập nguyên nhân hoặc mức ảnh hưởng trên máy đích. Không gộp với lỗi focus mới đã sửa.

### Lệnh và bàn giao

Giữ nguyên các [nghĩa vụ QA](../../../KNOWN_ISSUES.md) trước đây. Lệnh C với bộ lọc UI-01 bên dưới mô tả ca hiện hành. Các lần điều tra trước đã ghi lý do riêng khi đổi viewport, tách bàn phím và sửa focus. Để chọn unit C bổ sung, truyền một cờ --suite cho từng tệp trong mảng unit của plan. Đã chạy test:strategy, typecheck và lint qua D, build qua C.

```sh
opts="--session cozy101 --task sub-phase --base 89eb5ebe9e3974f432a9c12b653689be7a67cd50 --scope ui,inventory,save,input --perf P1 --route inventory --conditions cozy101 --workers 1"
npm run test:plan -- $opts
npm run test:targeted -- --session cozy101 --workers 1 --suite tests/browser/inventory.spec.ts --name "UI-01 Pause"
npm run test:changed -- $opts
npm run test:targeted -- --session cozy101 --workers 1 --suite tests/browser/inventory.spec.ts --name "SAVE-01 deposit while pending"
npm run test:plan -- --mode delta --session cozy101 --workers 1
npm run test:delta -- --session cozy101 --workers 1
npm run test:report -- --session cozy101
```

[Hàng đợi nguyên bản](hardware.json) từ test-results/hardware-cozy101.json, 109 ID, 20 ưu tiên. Trường head ghi HEAD trước commit. Dùng mã nguồn đã tích hợp đúng dấu kiểm của hàng đợi. Giữ queue này riêng. Trên Windows, với GPU đã xác minh và Chromium, chạy từ gốc repo.

```powershell
npm run test:hardware -- --queue docs/evidence/10.1/implementation/hardware.json --workers 1
```

Đối chiếu P1 Inventory 30 s với 89eb5eb cùng máy, cấu hình và điều kiện cozy101. Kiểm lại click sau Resume, lần đầu và lặp khi chuyển bảng, focus, giao dịch khi mất quyền ghi, điều khiển khi có cá chờ. Dùng remaining.json nếu chỉ hoàn tất một phần. Kiểm tay trên thiết bị đích như mục Release Acceptance ở đầu báo cáo.

**E · T0/P0** · Delta hồ sơ NcRnDL, 1,68 s, static đạt và exit 2 do checkpoint AqhEcU còn mở. test:report trả 0. Qua năm lượt browser C có hai lượt đạt, ba lượt trượt gồm hai lần click và một lần kiểm focus trước sửa. Đây là số lượt, không cộng vào 109 ID còn thiếu tại D. Kết luận UI-01 PARTIAL, chờ chủ dự án duyệt, chưa đủ căn cứ phát hành.

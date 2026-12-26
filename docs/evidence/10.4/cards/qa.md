# UI-04 · Khoảng chạm khi đảo tay trên PR #29

[Đối chiếu ảnh và vùng chạm](review.html) · [DOMRect và hit-test](geometry.json) · [Mốc D143](../qa.md)

## A · Tái hiện

26/12/2026. Tiếp tục `mobile104`, `phase/10.4-mobile-controls`, [PR #29](https://github.com/longnv99/slow-life-farm/pull/29) tại `dc0536376e102001d4aa56507d693b33cc283eb5`. Đã kiểm SHA nhánh và PR, main và base tích lũy `565c463`, checkout sạch. Checkpoint D143 còn mở, plan ban đầu chỉ T0/P0. Không dùng lại PASS trên nguồn khác.

Yêu cầu UI-04, UX-02/03. Xét nút Chạy, Nhảy, Bỏ dụng cụ, Tương tác, cần di chuyển, thẻ chăm sóc, luống và câu. Đối chiếu [Mobile V3.3 A](../../10.1/mobile-v33/README.md) và [giao diện Cozy](../../../UI_DESIGN_SYSTEM.md). Rủi ro là một nút vẫn nhận chạm ở tâm nhưng chiếm phần đầu của nút khác, hoặc tâm nút chăm sóc bị cắt trong thẻ cuộn.

**Cách thử.** Chromium 156 cảm ứng giả lập trên Linux Cloud, Playwright 1.66, WebGL2 SwiftShader, build Vite production Low, 1 worker. Ghi cấu hình vào settings v1 trước khi vào game. Cần bên phải mặc định, cụm thao tác bên trái Lớn và Cao hơn. Nhân vật đi từ hiên bằng WASD và Shift theo vị trí camera thực. Thu viewport còn 320×180 trên đường đi để giảm chi phí dựng khung, đo tại ba viewport yêu cầu sau khi dừng. V5 mưa, gà ở chỗ nghỉ để ổn định mục tiêu. V2 cho hàng dâu và bến. Dùng kéo chuột để nhắm, chạm Chromium để vuốt ve, xem cây, quay lại, chọn cần, ném và hủy. Không dựng lại HTML hay chèn bảng giả.

- Mỗi trạng thái thử 667×375, 844×390, 926×345. Lề CSS trái/phải/trên/dưới lần lượt là 0/0/0/0, 54/0/8/34, 0/54/8/34, 54/54/8/34.
- Giữ nguyên mục tiêu và lần lượt thay các thuộc tính CSS mà Cài đặt xuất ra. Cần phải với hai cụm Lớn/Cao hơn, Lớn/Vào trong, Chuẩn/Cao hơn, Gọn/Ở góc. Cần trái với hai cụm Lớn/Cao hơn và Lớn/Vào trong. Khôi phục cấu hình đã lưu trước khi chụp và chạm. Ảnh dùng lề mặc định. Sơ đồ trong review dùng số đo của hai cụm Lớn/Cao hơn.
- Mỗi trường hợp so `getBoundingClientRect()` của cần và từng nút hiện hữu với thẻ. Kiểm cạnh ≥44 px, lề, nút thẻ nằm trong thẻ, tràn ngang và `elementFromPoint()` ở tâm, dưới, trên, phải, trái cách tâm 18 px. Nếu giao thẻ, lấy thêm phần tử tại tâm phần giao. Kiểm cả header, nav, footer và tâm ngắm sau sửa. Kiểm lối hủy chính và nút hủy trên thẻ khi chờ.
- [Dữ liệu](geometry.json) ghi `screen` theo rộng/cao, `insets` theo trái/phải/trên/dưới, `swapped` khi cần phải. Size −1/0/1 là Gọn/Chuẩn/Lớn. `card` và `targets` theo x, y, rộng, cao. Trường thứ năm của target là chuỗi 5 kết quả theo thứ tự đã nêu, 1 là nhận đúng. `intersections` ghi rộng, cao và bên nhận tại phần giao. Nếu hai lượt trùng toàn bộ bản ghi, `same as after` tham chiếu cùng nhóm để tránh nhân đôi.

## B–C · Sửa và tự review

[CSS](../../../../src/ui/mobile.css) cũ trừ cố định 190 px khi đảo tay. Mức này không tính cỡ và độ nâng nút. Khi chiều cao giảm, thẻ còn cắt nút tương tác. Trên màn ngang thấp, thẻ chăm sóc giờ nằm giữa khoảng dành cho ngón cái và tâm ngắm, dùng `--reach` chung của hai cụm. Chừa 8 px sau khoảng này, 12 px tới tâm, dành chỗ cho thanh công cụ và thu nhẹ đệm. Không di chuyển nút điều khiển khi đổi mục tiêu. Giữ các thẻ khác, hình thức Soft Glass, input, Mouse Look và giao dịch. Không đổi gameplay, cảnh, world v6 hoặc settings v1.

| Chromium trước và sau | 667×375 | 844×390 | 926×345 |
|---|---:|---:|---:|
| Cấu hình chăm sóc có lỗi trên 24, trước → sau | 22 → 0 | 16 → 0 | 24 → 0 |
| Giao Chạy × thẻ ở Lớn/Cao hơn, cần phải, không thêm lề (px) | 50×50 → 0 | 50×47,98 → 0 | 50×35 → 0 |
| Cùng cấu hình, lề 54/54/8/34 (px) | 50×50 → 0 | 50×50 → 0 | 50×21 → 0 |
| Điểm đúng của Vuốt ve trên 5 với lề 54/54/8/34 | 4 → 5 | 5 → 5 | 0 → 5 |

Cả 36 phần giao Chạy đều nhận Chạy. Trước sửa có cả trường hợp Bỏ dụng cụ hoặc cần di chuyển lấn thẻ. Cấu hình 844×390 cho thấy chỉ thử tâm Vuốt ve sẽ lọt lỗi. Sau sửa nút chăm sóc cao 44 px, Gắn bó từ 0 lên 5 khi chạm Vuốt ve · Bơ ở 667×375, Chạy vẫn tắt.

| Lượt T1/P0 | Giây | Bằng chứng |
|---|---:|---|
| bymqcb | 213,87 | FAIL trước sửa ở 62/72 tổ hợp chăm sóc, gồm cả ba kích thước và cả hai tay. |
| 6zX8Xz | 281,62 | Ngắm sang ô trống bên cạnh, không thấy Xem cây. Giữ FAIL kiểm thử. Chuẩn bị và chờ cá qua 144 tổ hợp, hủy về Idle. |
| i5QihG | 211,46 | Trồng dâu liền ba ô trước khi vào game để ổn định dữ liệu. Mở đúng Xem cây và trở lại, 144 tổ hợp qua. |
| 6zWFQY | 17,11 | Static, typecheck và lint qua sau sửa. |
| Itnjqq | 204,05 | Chăm sóc qua 72 tổ hợp, xác minh cả lệnh vuốt ve và phản hồi. |
| SkhnMI | 325,59 | Cả hai ca cây và câu qua, kiểm lại 288 tổ hợp sau sửa. |

Lượt chụp với `--review` vẫn là UNVERIFIED khi Playwright đi hết, exit 2. Bản trước và sau cùng 5 trạng thái × 72 tổ hợp. Ảnh WebP chất lượng 94 chuyển từ PNG nguyên kích thước. Hai cặp trước/sau từ bymqcb và Itnjqq. Bốn ảnh đối chứng sau sửa từ SkhnMI. So video gốc trong test-results. Không thêm asset runtime hoặc dependency.

## D · Delta D108

Cơ sở là `O4OByg` của D143, 47 ca đã chạy. Thay đổi CSS HUD dùng chung, suite controls và kiểm tra selector làm mất hiệu lực 47 kết quả trình duyệt. Kiểm hẹp chưa bao phủ đa chạm khi đổi thiết bị, HUD cũ, menu, lưu và giao dịch. Giữ base tích lũy, T2 Extended, P2 porch, 1 worker. Plan chọn 141 ID Chromium, 50 mới kể cả ba ca bổ sung, 0 dùng lại, 97 cần phần cứng. Dự kiến khoảng 45 phút từ D143 và các lượt C. Ước lượng PB-05A chỉ khớp 79 mục, 1.458 s.

- `U86tRs` FAIL sau 3,506 s. Kiểm tĩnh phát hiện liên kết tới ma trận chưa sinh, 0 ca chạy. Gỡ liên kết sớm, kiểm lại đường dẫn và lập lại plan. Giữ nguyên ca, ngưỡng và phạm vi.
- `khdLf9` chạy 2.673,57 s, exit 1. Static, 89/89 kiểm chiến lược, 597/597 unit trong 26 tệp và build qua. Typecheck và lint CACHED_PASS từ `6zWFQY`. [Ma trận D143 → D144](matrix.md) khớp đủ 138 ca cũ, giữ 44 PASS, 3 FAIL, 91 DEFERRED_HARDWARE. Thêm 3 PASS, tổng 47 PASS. Kiểm cả ba ngón, mất capture, xoay, Mouse Look P13, UI-01, UI-03, HUD V3.3 và 13 ca toàn vẹn.
- Ba ca mới trong [controls.spec.ts](../../../../tests/browser/controls.spec.ts#L1059) gồm chăm sóc 214,612 s, cây 218,539 s, câu 118,576 s. Cả 5 tệp JSON từ D khớp từng byte với C sau sửa. 360/360 cấu hình không phát hiện giao thẻ, 10.800/10.800 điểm nhận đúng, cạnh nhỏ nhất 44 CSS px. Bản ghi của cây và câu trùng trước/sau. Không dùng kết quả chẩn đoán để cấp PASS.
- PB-02 chuột 76,695 s, P08 79,057 s và PA-01 89,009 s FAIL ở [walk](../../../../tests/browser/support.ts#L213), hạn 12.000 ms như D143. Không thay hạn, không kết luận nguyên nhân khi chưa đối chứng.
- Báo cáo `mobile104` sau D gồm cả lịch sử trước lần sửa này. 29 lượt, 4 lần gọi D kể cả lần dừng ở static, 9.447,724 s, 164 lượt browser và 1.933 lượt unit qua. Tính riêng lượt D cuối để đánh giá bản hiện tại.

| Chi phí production | D143 byte / gzip | D144 byte / gzip |
|---|---:|---:|
| index CSS | 136173 / 27280 | 136635 / 27354 |
| index JS | 452256 / 150985 | 452256 / 150985 |
| Lake | 1241178 / 368516 | 1241178 / 368515 |

Gzip zlib mức 6, CSS tăng 74 byte. Không thêm mã JS runtime, vòng lặp hoặc lượt vẽ. Không đo lại P03 trên SwiftShader vì không đổi đường đọc input hay camera. Giữ [chẩn đoán và giới hạn trước đó](../qa.md). P2 porch 3 × 60 s mỗi bản chưa có kết quả phần cứng.

## E · Hàng đợi và giới hạn

Delta tài liệu `07hZDK` T0/P0 qua kiểm tĩnh trong 0,98 s. Đầu vào runtime khớp D, 0 ca trình duyệt mới, 0 dùng lại. Exit 2 do checkpoint D còn mở. Báo cáo sau E ghi 30 lượt, 9.448,699 s.

**Development Acceptance · PARTIAL.** Đã sửa giao thẻ trên các kích thước yêu cầu. Phạm vi PR #29, không đóng UI-04, chưa đủ điều kiện merge. Xem lại diff từ base, ảnh, video, 12 cặp sơ đồ ở ba chiều rộng hiển thị và các liên kết. Điểm dừng vẫn là 10.4.

**Release Acceptance · PARTIAL.** [Phase 11](../../../../phases/11-qa.md#mobile104) giữ riêng [97 ca D144, 9 ưu tiên](hardware-mobile104.json) và [D143](../hardware-mobile104.json). Sáu ca đối chứng cũng đã chạy trên Cloud. Không gộp hai queue khác nguồn hoặc ghi đè bản gốc. Trường head là commit trước sửa `dc05363`, nguồn bản mới là `7dda3b9d4e132b719fd5e961f356fc13f4e7fff2f5fc2868b96154fe85420df1`. Dùng checkout chứa thay đổi D144 và [điều kiện baseline](../qa.md) trên Windows GPU thật, ưu tiên Iris Xe. Chạy trong thư mục test-results riêng để giữ queue cũ.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.4/cards/hardware-mobile104.json test-results/hardware-mobile104.json
npm run test:hardware -- --queue test-results/hardware-mobile104.json --workers 1 --list
npm run test:hardware -- --queue test-results/hardware-mobile104.json --workers 1
```

Android Chrome và iOS Safari thật còn UNVERIFIED. Kiểm ngón đang giữ cần khi chuyển mục tiêu, đổi tay, nhiều loài, phông chữ và thanh trình duyệt thực, notch hai bên, mất capture, cảm giác bấm, quỹ đạo phao từ ném tới thu dây, PA02-01 và độ trễ chạm. Đợt này thử gà Bơ, dâu tây, trước khi ném và lúc chờ cá. Không suy rộng sang mọi trạng thái câu, cỡ chữ hay thiết bị.

## Lệnh đã chạy

Dùng cache và `slow_life_cloud_run` của Cloud cho CLI có preview. Hai lệnh review sau sửa cùng lý do kiểm lại phần thay đổi.

```sh
npm run test:plan -- --mode delta --session mobile104 --workers 1
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'animal care stays clear' --review
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'field checks' --review
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'field checks plot' --review --reason 'The rendered eye reached the neighbouring empty bed. Plant the adjacent beds too for deterministic crop UI without changing gameplay or assertions.'
npm run test:dev -- --session mobile104 --workers 1
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'animal care stays clear' --review --reason 'The care card previously overlapped Run at all three sizes and clipped the pet button. Reserve the configured thumb lane and verify actual care, plot and fishing hits.'
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'field checks' --review --reason 'The care card previously overlapped Run at all three sizes and clipped the pet button. Reserve the configured thumb lane and verify actual care, plot and fishing hits.'
npm run test:plan -- --mode delta --session mobile104 --workers 1
npm run test:delta -- --session mobile104 --workers 1 --reason 'After PR 29 D143 ran 47 browser IDs, reproduce the shared mobile CSS care overlap at all three sizes. Reserve both thumb lanes and verify the raised Run button, plot and rod on the new dist. Targeted geometry cannot cover the full HUD, multitouch, Mouse Look and save flows. Plan revokes all 47 IDs and adds three, retaining typecheck and lint. Compare the three known walk failures with D143.'
npm run test:plan -- --mode delta --session mobile104 --workers 1
npm run test:delta -- --session mobile104 --workers 1 --reason 'Static check U86tRs stopped before any browser case. Removed premature matrix and queue links until generated at E. After PR 29 D143 ran 47 browser IDs, reproduce the shared mobile CSS care overlap at all three sizes. Reserve both thumb lanes and verify the raised Run button, plot and rod on the new dist. Targeted geometry cannot cover the full HUD, multitouch, Mouse Look and save flows. Plan revokes all 47 IDs and adds three, retaining typecheck and lint. Compare the three known walk failures with D143.'
npm run test:report -- --session mobile104
npm run test:plan -- --mode delta --session mobile104 --workers 1
npm run test:delta -- --session mobile104 --workers 1
npm run test:report -- --session mobile104
```

# UI-05 · Accessibility & Interaction Polish · PARTIAL

[Ảnh và clip](review.html) · [Gate Phase 10](gate.md) · [144 ID Chromium](matrix.md) · [Máy thật](hardware-access105.json) · [D145](../../DECISIONS.md#d145)

## A · Phạm vi

26/12/2026. Checkout Cloud sạch ban đầu ở #26. Sau fetch, `origin/main` = `29e60565ac0124ee2ec2a3a77d3d1c4b492fe6c5` sau [#29](https://github.com/longnv99/slow-life-farm/pull/29). Không có nhánh nguồn trùng hoặc checkpoint cho `access105`. Nhánh mới `phase/10.5-accessibility`. Tích lũy từ `57d690f` trước 10.0. [Số đo gốc](../10.0/performance.md) do audit lấy trên build `a2fef3e`. UI-05, UX-01–03/06, SAVE-01–05 và gate cha theo [10](../../../phases/10-ux.md). Mốc hình [Cozy Soft Glass](../10.1/soft-glass/README.md), [Mobile V3.3 A](../10.1/mobile-v33/README.md) và [UI-04](../10.4/cards/review.html). Rủi ro chính là mất focus, gán lại Tab, nhấn lặp, thoát nhầm khi đang ghi, tràn chữ và che HUD.

Linux Cloud, Node 24.22.3, npm 11.19.1, Playwright 1.66.0, Chromium 156.0.8078.79. Cache hệ thống không có WebKit. Probe trong sandbox không mở được context. Qua môi trường Cloud có quyền mở browser, WebGL2 ANGLE SwiftShader, 1 worker, T2 Extended/P2 inventory theo diff chung camera, shell và túi. A có 141 ID, 50 mới, 0 tái dùng, 97 cần GPU. P2 cần baseline đúng máy trên `57d690f`. Giữ riêng các nguồn phần cứng cũ.

## B–C · Tự review và kiểm lại

- **Phím và Back**. Trước sửa, Shift+Tab trên Quay lại có thể ra khỏi bảng. Sau sửa vòng Tab bỏ mục ẩn hoặc khóa, vẫn đi từ biên nhận có tabindex âm. Phím gán cho Túi chỉ đóng bảng bằng chữ hoặc số ngoài ô nhập và lớp con. Enter/Esc lặp không kích hoạt lớp kế. Esc khi gán phím hủy gán trước. Back từ trình duyệt chuyển cho nút hủy của lớp trong, gồm cả phục hồi và kho cá. Vẫn chặn trong lúc ghi. Trả focus trực tiếp về nút HUD sau phím tắt, về đúng nút hỗ trợ hạt hoặc tổng hợp khi lùi trong túi. Giữ các đường thoát và điều kiện khóa của P13.
- **Phản hồi**. Có mô tả giá trị hiện tại của phím, Chạy và Tưới và thu. Chuyển cảnh báo trùng phím xuống chân bảng để không đè viền focus. Lỗi ghi cài đặt xuất hiện ngay khi đổi phím và giữ phím cũ. Sổ dùng tên Nhật ký ven hồ ở cả HUD và bảng, mô tả reset nêu rõ về hiên. Âm thanh hiển thị cảnh báo nếu thiếu Web Audio hay mở âm bị từ chối. Đếm ngược cá cắn tách khỏi vùng đọc trực tiếp. Giữ chữ, đồng hồ và thanh căng khi tắt âm/rung.
- **Thiết bị**. Cài đặt → Chuyển động → Rung thiết bị, mặc định bật với settings v1 cũ. Giảm toàn cục luôn chặn cả rung khi cá cắn và tiếp xúc. Giảm rung camera độc lập. Khi ghi cài đặt thất bại, âm/rung vẫn đổi trong phiên. Không đổi world v6, bảng giá, tốc độ, Assist, phần thưởng hay giao dịch. Không thêm dependency, geometry, texture, shader hoặc vòng vẽ.
- **Bố cục**. Lặp [phép nhân font của 10.0](../10.0/input.mjs) ở 1920×1080, 1366×768, 1024×768, 844×390, 667×375, 390×844. Tại ba cỡ nhỏ, 3 nhãn Tạm dừng tràn mỗi cỡ trên #29. Hàng cao theo nội dung, về một cột khi không đủ chỗ, tiêu đề và Hướng dẫn có vùng riêng. Sau sửa không có nút dưới 44×44 CSS px hoặc chữ tràn nút ở sáu cỡ đã kiểm. 10.0 từng ghi 8 nút tràn ở 390, danh sách khi đó khác. Riêng Chromium cảm ứng giả lập, viewport 683×384 DPR 2, phóng visualViewport lên 2 rồi về 1 và xoay 390×844. Đã sửa chữ “Theo hệ điều hành” bị cắt bằng độ rộng theo nội dung. Đối chiếu này chưa bao phủ font OS, zoom desktop thật hay toàn bộ bảng ở mọi cỡ chữ.
- **Tương phản**. Tính độ sáng tương đối sRGB theo (L sáng + 0,05)/(L tối + 0,05). Trên màu sẫm nhất của lớp kính kem 84% phủ đen (#D6CCB7), chữ #19351F đạt 8,39, phụ #465838 đạt 4,86 và cảnh báo #79241B đạt 6,33. #FFF8DE trên đầu gradient #586C38 đạt 5,46. Nút khóa #565242 trên #E5DCC6 đạt 5,74. Viền kép #102B19 và #FFF9DF đạt 14,38 giữa hai nét, so [viền cũ 1,67 trên kem](../10.0/accessibility.md). Đưa cả hai nét vào trong bảng nhỏ. Đây là mẫu token, chưa xác nhận mọi pixel sáng/tối/mưa hoặc trình đọc màn hình.

### Nhật ký cục bộ · T1/P0

| Lượt | Giây | Kết quả |
|---|---:|---|
| n8gfXZ | 34,77 | FAIL trước sửa. Shift+Tab mất mốc. HUD chưa hiện trong assertion đầu, ảnh lỗi có HUD sau đó. CLI cũng báo thay đổi input hoặc dist. |
| MVgS5D | 52,99 | Dùng waitForWorld như support.open trước chạm HUD. FAIL chữ lớn và Tab đóng Túi. Đây là hai ảnh trước. |
| TNVKDz | 17,39 | Static, typecheck, lint qua. |
| NxJWLx | 55,28 | Hai ca đi hết. Xem ảnh phát hiện thông báo trùng phím sát focus và menu dọc cao dư. |
| b58P8q | 66,34 | Hai ca đi hết sau tinh chỉnh. Kiểm phím, chuyển động, xung đột và lưu lỗi. |
| RQDWC4 | 5,30 | FAIL collection. Bộ lọc tên là chuỗi, không nhận toán tử lựa chọn. Tách đúng tên. |
| rOJ8nk → Js0mYS | 8,30 → 10,47 | Chạm và xoay. Đo lại độ rộng sau sửa select. Kiểm dọc ở lượt sau. |
| FwNzrE | 63,84 | Kiểm lại HUD, focus hai lối tắt, Esc lặp, native cancel mô phỏng và sáu viewport. Kiểm chữ và focus sau sửa. |
| LyvEPr → YyYxHf | 19,17 → 9,12 | Typecheck qua. ESLint phát hiện getComputedStyle thiếu khai báo trong replay. Đổi sang window.getComputedStyle và lint qua. |
| dMzKEp | 2,55 | 40/40 unit camera, audio và contact. |
| aFQPSk | 61,34 | Sau D đầu, FAIL lần nữa ở Tổng hợp dù Quay lại đã có focus trước Esc. |
| 6ChxDN | 2,89 | Bộ lọc toàn UI-05 vượt 2 ca cho phép ghi hình. Chưa chạy ca nào. |
| l8zXCs | 59,72 | Sau sửa lùi hai lớp. Đường gốc và kiểm thêm blur sau hủy reset đều đi hết. Hai ảnh sau. |
| qxMvaF | 13,61 | Kiểm lại phím, âm, xoay và trở về menu chính. Ảnh phím, chuyển động, dọc và clip từ đây. |
| e3TOK0 | 103,37 | FAIL cả hai cỡ khi kiểm J06 bằng Enter. Chọn Xem lô vừa cất làm mất focus. |
| iw5uII | 77,95 | Sau sửa lô. Hai cỡ giữ focus đúng món, Enter không tự gửi, số lượng 4 không đổi, Tab từ biên nhận cuối còn trong dialog. |

Các lượt có ảnh/video dùng `--review`, exit 2 khi đi hết, vẫn UNVERIFIED. PNG gốc chuyển WebP chất lượng 94, WebM sang H.264 CRF 18 không âm, không đổi tốc độ. Đã kiểm ảnh và các khung chuyển lớp. Clip nhanh do thao tác tự động. Tất cả nằm ngoài dist.

## Chi phí và độ trễ

[10.0](../10.0/performance.md) → [dữ liệu 10.5](access105.json), [cách chạy](replay.mjs). Chromium 156.0.8078.79, ANGLE Mesa llvmpipe LLVM 19.1.7 phần mềm, Low, DPR 1, 1366×768. Không ghi hình khi đo. Chơi mới rồi H17, P07, xen kẽ đứng và giữ W tới khi mở, nhả trong Túi. Ba cặp I/Esc mỗi điều kiện. Mốc rAF là cơ hội vẽ đầu với nút hiện, không phải pixel hay input vật lý. Dùng nút Tạm dừng khi đóng vì nút đầu nav nay có thể ẩn. Ghi cả lần đầu và giữ mọi mẫu trong vòng lặp. Đơn vị ms.

| 10.5 | Mở DOM | Mở rAF | Đóng DOM | Đóng rAF |
|---|---|---|---|---|
| Đứng | 18,4 / 8,0 / 9,1 | 422,2 / 461 / 464,8 | 8,5 / 5,3 / 5,7 | 424 / 467,9 / 421 |
| Giữ W | 13,8 / 9,5 / 7,9 | 556 / 499 / 483,4 | 8,4 / 4,7 / 4,5 | 597,7 / 481,8 / 436,8 |

- Trung vị đứng và giữ W, mở DOM 7,0 → 9,1 và 8,6 → 9,5. Mở rAF 462,5 → 461 và 496,9 → 499. Đóng rAF 533,5 → 424 và 476,1 → 481,8. Lần mở DOM đầu 28,3 → 18,4. Lượt chẩn đoán trước sửa Esc từng là 45,4. Cả 12 mốc rAF đều có đích hiện. Không kết luận nhanh hơn từ ba mẫu.
- React root commit mỗi chiều 3, riêng lần đầu mở khi giữ W ở 10.0 là 4. DOM HUD/Túi 257/153 → 85/149. Không thêm long task trong vòng đo (7 → 7 và 8 → 8), cực đại có sẵn từ khởi động 10.488 → 10.971 ms. Tổng dịch chuyển bố cục ngoài thao tác gần nhất từ 0 lên 0,0033 ngay từ lúc thức giấc, không tăng trong vòng I/Esc. Heap 43.739.904 trước đo, 44.459.372 trước mở lần đầu, 44.938.715 sau đóng lần cuối, không ép GC.
- HUD 20.975 → 24.218 ms từ navigation, có thêm menu và thao tác vào game. Không tách CPU/GPU hay thời gian đọc. J06 desktop sau vòng đo nhận “Đã cất 2 hạt cà rốt” và “Đã lấy 2 hạt cà rốt” sau 718 và 496 ms tính cả automation. So riêng bản cảm ứng dựng ở dưới. Không có dữ liệu bấm nhầm của người ở cả hai bản.
- Review phát hiện bộ đếm nằm dưới nhãn khu vực khi thời tiết offline. Lần sửa đầu tách được 72,52 px nhưng đồng hồ xuống dòng. Chuyển nguồn thời tiết sang hàng riêng. Lần cuối cách 139,48 px, một dòng giờ và không tràn ví. Giữ nguyên HUD compact và giấu số ô khi câu. Dùng inventory đã commit.

| Production | 10.0 kB / gzip theo audit | #29 byte / gzip theo D144 | 10.5 byte / gzip Node zlib 6 |
|---|---:|---:|---:|
| CSS | 24,43 / 6,53 | 136635 / 27354 | 138825 / 27742 |
| JS vào | 400,39 / 135,03 | 452256 / 150985 | 455474 / 152111 |
| Lake | 1239,94 / 371,48 | 1241178 / 368515 | 1241192 / 368526 |

Giữ cảnh báo chunk lớn của Vite. Không dùng kích thước nén khác bộ công cụ để kết luận GPU. P2 inventory 3 × 60 s mỗi bản, bộ nhớ đích, draw thực, stress và soak chưa xác minh.

## So thao tác với audit UI-00

[Đường chuẩn](../10.0/user-journeys.md) · [Biên đếm](../10.0/friction-matrix.md) · [Kết quả 10.3](../10.3/README.md) · [Dữ liệu 10.5](friction.json) · [Cách dựng](friction.mjs)

Chỉ đếm đường chính từ cùng điểm bắt đầu. Giữ riêng thao tác chọn vào game trên menu mới trước H17, các nhánh thử hủy/lỗi, chỉnh hướng và chờ. J02, J03, J06 và J13 dùng lại studio 09.9 trên dist hiện tại, fixture và cách chạy của 10.0 với menu mới. V2, Low, bước điều khiển, không vẽ từng khung. J02 và J03 dùng desktop, J06 và J13 giả lập cảm ứng. Đây là đối chiếu chẩn đoán, không chứng minh tốc độ thật hay thay thế ca D. Các dòng còn lại so thiết kế và ca liên quan trong ma trận D, chưa chạy lại trọn tuyến hoặc đếm lại trên người.

| Tuyến | Lệnh 10.0 | Đối chiếu 10.5 |
|---|---:|---|
| J01 · lần đầu | 5 | Giữ đường tới cửa sau H17. Menu mới yêu cầu chọn Chơi mới trước khi bắt đầu |
| J02 · quay lại | 4 | 2 trên HUD desktop rộng, Space → thấy xu và ô → W. Compact hoặc cần chi tiết vẫn vào Túi |
| J03 · trồng | 12 | 11 khi lần thu đã ghi. Tám lệnh chọn và dùng công cụ, I → Cất → đóng. Có thể đổi món |
| J04 · chăm sóc | 4 | Giữ các hành động. Kiểm thẻ với cần đảo tay và đường hủy |
| J05 · câu | 3+n | Giữ số nhịp theo dây và quyết định. Vẫn có báo cá cắn và thanh căng khi im lặng |
| J06 · túi | 8 | 7. Túi → Hạt cà rốt → Tăng → Cất → Xem lô ×2 → Lấy → Tiếp tục |
| J07 · quầy | 5 | Giữ mua, bán và xác nhận mở rộng, không gửi từ bước xem giá |
| J08 · bếp | 3 | Giữ khi đủ đồ. Thiếu nguyên liệu có thể lấy từ kho rồi trở lại đúng công thức |
| J09 · trang trí | 3 | Giữ nâng, xoay, đặt. Tách bản nháp và hủy |
| J10 · sinh hoạt | 7 | Không đổi công tắc, cửa, ghế và giường |
| J11 · cài đặt | 6 | Tách nhóm âm, điều khiển và chuyển động. Có thêm đổi nhóm và quay lại, không ghi tiết kiệm. Hủy gán trùng vẫn giữ phím cũ |
| J12 · cứu dữ liệu | 11 | Giữ các lần xác nhận và hủy. Tên nguồn và bản dự phòng riêng |
| J13 · túi đầy | 5 | 4. Mở kho → Cất lượng gợi ý → Trở lại với cá → Giữ. Không tự cất hoặc giữ |
| J14 · offline | 4 | Giữ quyền từ chối, báo nguồn thời tiết và đường lùi |

- **Kết quả**. J02 ở tick 0, 300 xu và 4/24 ô, W dịch Z từ 8,51 về 8,35. J03 có 2 xà lách được chọn lượng 1, sau ghi còn 1 ở mỗi nơi. J06 lô ×2, 6 hạt cà rốt về túi và 0 trong kho. J13 lần hủy giữ r1. Cất 6 hạt xà lách vẫn pending r2, sau Giữ và reload r3, 1 cá hồi và sổ kept = 1. Cộng bốn ví dụ giảm từ 29 xuống 24 lệnh. Không cộng cho cả phiên hoặc suy ra tỷ lệ giảm thời gian.
- **Lịch sử đo**. J06 lần đầu lỗi công cụ sau 30 s tìm Đặt lại góc nhìn đang ẩn. Bổ sung bước mở Tiện ích trước P07 theo support. Đây là chuẩn bị ngoài biên Túi. Sau đó đi đủ 7 lệnh. Bản ghi đầu chỉ lưu bản sao trước lúc gắn thời gian biên nhận. Sửa cách lưu, đo lại riêng ba tuyến có giao dịch. Dữ liệu giữ lần đầu, J06 sau sửa công cụ, lượt có đồng hồ và J06 sau sửa focus. Khai báo structuredClone trong script sau khi kiểm ESLint.
- **Biên nhận dựng**, tính từ trước gửi đến thấy thông báo và hai rAF, có cả automation. J03 126 → 2.325 ms, J06 chạm 243/153 → 140/121 ms, J13 108 → 134 ms. Riêng J03 cần kiểm lại vì thời gian cao, r114 → r115 thay vì r115 → r116 ở lượt đầu. Cùng lượng và chênh một revision ở từng lần cất. Chưa tách ảnh hưởng của trình duyệt, ghi nền và mô phỏng. Giữ trong danh sách đối chứng trên máy thật. Không dùng làm kết quả P2 hay thời gian IndexedDB.

- **Bản cuối J06**. Hai lần đầu lô đúng nhưng focus về BODY sau khi nút Xem lô biến mất. Dựng lại bằng phím ở 667 và 1366, cùng lỗi. Sau sửa, chạm chuyển focus đến Hạt cà rốt với lượng 2, trước khi gửi lệnh lấy. Biên nhận cất và lấy 169/146 ms. Đóng về Mở túi đồ. Dữ liệu J02, J03 và J13 bên trên ở lượt trước tinh chỉnh focus lô. Ca tự động U03, C12 và SAVE trên dist cuối được tách trong ma trận D.

## D · Nghiệm thu tích lũy

**T2 Extended/P2 inventory**, Chromium SwiftShader, 1 worker. A → D thêm 3 ID UI-05. Mỗi plan D có 144 ID, 53 mới, không tái dùng browser, phần cứng 97 gồm cả 6 ca đối chứng. Ước tính PB-05A khớp 79 ca, 1.458 s nối tiếp. D107 có 23 ca khớp, 873 s. Hai ước tính chỉ cho phần khớp. Dự trù 45–50 phút theo lịch sử D144, khoảng 45 phút mỗi delta theo lượt đầu. [Ma trận từng ca](matrix.md) giữ nguyên FAIL lần đầu và kết quả sau sửa. Không dùng chẩn đoán để cấp PASS.

| Lượt | Trước trình duyệt | Chromium |
|---|---|---|
| D · XALMNb · 2.654,30 s · exit 1 | Static, 90/90 kiểm chiến lược, 673/673 unit trong 28 tệp và build PASS. Typecheck, lint CACHED_PASS từ LyvEPr và YyYxHf | 49 PASS, 4 FAIL, 91 DEFERRED_HARDWARE |
| Delta · esA7wb · 2.704,55 s · exit 1 | Static, 90/90 kiểm chiến lược, typecheck, lint và build PASS. 120/120 unit controls và weather chạy mới. CACHED_PASS 26 tệp, 553 ca từ XALMNb | 50 PASS, 3 FAIL, 91 DEFERRED_HARDWARE |
| Delta · vBO7a8 · 2.747,08 s · exit 1 | Static, 90/90 kiểm chiến lược, typecheck, lint và build PASS. Chạy lại 120/120 unit, dùng lại 553 ca trong 26 tệp | 50 PASS, 3 FAIL, 91 DEFERRED_HARDWARE |

**UI-05 · tự phát hiện và kiểm lại.** Lượt D đầu Esc giữ ở Tổng hợp về thẳng Tạm dừng. Ảnh và cây truy cập không còn nút Tổng hợp. Focus trở về bằng requestAnimationFrame, trong khoảng chờ sự kiện lặp có thể rơi vào body và kích hoạt cancel gốc của dialog. Tái hiện ở C sau khi xác nhận nút Quay lại có focus. Đổi sang trả ngay khi React gắn lại nội dung ở Túi và menu chính, chặn Esc lặp trên window. Thêm kiểm bỏ focus có chủ đích sau khi hủy tạo nông trại. Giữ đường cũ và timeout. Ba ca kiểm hẹp đã đi hết. Bản dựng thay đổi vì App, Cozy và Inventory dùng chung. Phải kiểm lại P13, các bảng khác, pending và lưu trong delta dù C đã qua. Không tự retry.

**J06 · tự review sau delta**. Khi đối chiếu focus từng bước trong JSON, phát hiện Xem lô vừa cất bỏ mất focus dù số lượng đúng. Tái hiện bằng Enter trên cả hai cỡ UI-01. Bổ sung assertion cho lượng, focus và snapshot trước gửi. Chuyển focus sang món đang xem. Enter ở ô số chỉ chuyển focus về nhóm, Tab từ biên nhận sau nút cuối về đầu bảng. Giữ đường bấm đúp, đổi tab thường và Lấy ra túi như cũ. Kiểm lại bằng phím và chạm. Delta tiếp theo thu đủ 53 ca vì thay đổi trong Inventory và Tab ảnh hưởng các dialog khác, bao gồm cả kho khi có cá và bàn phím số. Hai lượt delta đều giữ base gốc.

**Đối chiếu D144 trên vBO7a8**. Khớp đủ 141 tên cũ. Sau sửa, 47 PASS, 3 FAIL, 91 hoãn giữ nguyên. Cả ba ca mới trong [controls](../../../tests/browser/controls.spec.ts) PASS, gồm cả ca Esc. Kiểm toàn vẹn 13/13 gồm SAVE-01–05, FISH-05, bản v5, lỗi ghi, khôi phục, xung đột hai tab. 3/3 khởi động, 32/32 độc lập và 2/2 shader. Không có PASS cũ chuyển thành FAIL. Giữ cảnh báo bundle lớn và giới hạn của từng ID.

**Ba FAIL chưa giải quyết** trên cả ba bản dựng. [PB-02](../../../tests/browser/contact.spec.ts#L32) 79,210 s, [P08](../../../tests/browser/fishing.spec.ts#L292) 78,762 s và [PA-01](../../../tests/browser/movement.spec.ts#L31) 77,902 s ở delta. Cùng hết 12.000 ms trong [walk](../../../tests/browser/support.ts#L213) trước khi tới thao tác cần kiểm. Đối chứng riêng ở cả ba lượt hết 15.000 ms, stopWalk=false. Hai lượt đầu không có sự kiện, lượt cuối chỉ ghi HUD ở 17.780 ms, thiếu mẫu sau W. Không quy lỗi cho phần cứng khi chưa có dữ liệu. Không nới hạn. 91 ca hoãn gồm 43 đi bộ ngoài mẫu, 37 thời gian thực và 11 đo thời gian.

## E · Bàn giao

Delta tài liệu `kUT2wE` T0/P0 xác minh tĩnh qua trong 1,35 s, exit 2. Đầu vào khớp bản vBO7a8, 0 browser mới, 0 tái dùng. Checkpoint D chưa đóng. Báo cáo tại mốc này có 22 lượt CLI, 8.771,683 s, 3 lượt hồi quy và 177 lượt browser kể cả kiểm hẹp. Các số này không phải số ID duy nhất. Tách các script chẩn đoán trên dist khỏi thống kê CLI. Đối chiếu đủ 53 kết quả với progress của 14 nhóm ở từng lượt rộng. 97 ca trong queue khớp ID cần máy thật, 9 ưu tiên.

**Development Acceptance · PARTIAL.** Phần độc lập đã triển khai. Chưa nghiệm thu toàn bộ UI-05 hay [gate cha](gate.md). Đã rà diff gồm test và tệp mới, ảnh, clip, liên kết, chi phí và nguồn kiểm. Chưa đề nghị Ready for Review khi gate còn thiếu, dừng ở PR vào main.

**Release Acceptance · PARTIAL.** [Phase 11 chưa mở](../../../phases/11-qa.md#access105). Chưa có P2, stress, soak, Iris Xe, máy yếu, kiểm Chrome/Edge thực, Safari iOS/Android Chrome thật, WebKit, TalkBack, VoiceOver, tầm với, Assist và độ mỏi trong playtest. Giữ PA02-01, P2 porch và mọi queue cũ riêng theo nguồn. Xem [10.4 sau sửa](../10.4/cards/qa.md) và [10.4 gốc](../10.4/qa.md). Giữ nguyên các gate đã mở trước Phase 10.

### Tự kiểm trên bản production

1. Ở menu chính, Tab đến Cài đặt, Enter rồi Shift+Tab. Kiểm viền ở hai đầu. Trong Điều khiển, đổi Chạy và Tưới và thu. Thử gán I cho Tiến, Esc hủy gán rồi Esc về nhóm. Tắt âm, tắt rung, bật Giảm toàn cục, tải lại và kiểm từng giá trị. Đổi camera không được đổi lựa chọn thức giấc.
2. Vào game, mở Tạm dừng → Túi → Tổng hợp. Giữ Esc, chỉ trở về Túi. Mở Lưu và khôi phục, chọn tạo mới rồi hủy ở xác nhận. Kiểm focus, không thay dữ liệu. Khi có khóa chuột, lần Esc đầu nhả khóa. Chỉ vào lại Mouse Look sau cử chỉ mới.
3. Dùng I để mở Túi, cất 2 hạt cà rốt và xem lô. Kiểm tên, lượng và tồn trước khi lấy. Nhấn Enter ở lượng, kiểm không tự gửi. Lấy xong, Tab từ biên nhận không rời bảng. Đóng trả về nút Túi.

### Cách chuyển kiểm phần cứng

[Queue cuối](hardware-access105.json) sao nguyên từ `test-results/hardware-access105.json`, 97 ca, 9 ưu tiên. Trường head là HEAD trước commit `29e6056`. Nguồn D145 `4aa112167677c2733a87d72f536f3e489a4f9f7600e024d4f070dd43cc9017e1`. Không gộp với queue 98 ca trước sửa Esc, nguồn `63171785`, hoặc 97 ca trước sửa focus lô, nguồn `ef5fdde6`. Ưu tiên PB-02 cả chuột và chạm, P08, PA-01, thu hoạch kép, PB-04 và LIFE-01 chuột/chạm. Kiểm renderer và dùng Chromium GPU thật trên Windows, ưu tiên Iris Xe. Giữ máy, driver, Hz, nguồn, tải nền, preset, công cụ và cache đo như nhau. Lấy baseline ở checkout sạch `57d690f` theo [Budget](../../PERFORMANCE_BUDGET.md). Mỗi bản P2 inventory 3 × 60 s.

```powershell
npm run test:plan -- --session access105base --workers 1 --baseline --perf P2 --route inventory --conditions access105
npm run test:changed -- --session access105base --workers 1 --baseline --perf P2 --route inventory --conditions access105
```

Trên checkout chứa thay đổi D145, dùng thư mục kết quả riêng, kiểm checksum, ID và phiên bản qua runner. Đọc remaining.json sau chạy nếu còn nghĩa vụ.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.5/hardware-access105.json test-results/hardware-access105.json
npm run test:hardware -- --queue test-results/hardware-access105.json --workers 1 --list
npm run test:hardware -- --queue test-results/hardware-access105.json --workers 1
```

### Lệnh Cloud

Dùng cache và `slow_life_cloud_run` theo [Cloud](../../CLOUD_DEVELOPMENT.md) cho lệnh mở browser. Các lượt C tách đúng tên, chỉ ghi dưới đây bộ lọc sau cùng. Các lý do kiểm lại theo nhật ký B–C và kết quả D. Không chạy lại nghiệm thu ngoài checkpoint.

```sh
scope="--session access105 --workers 1 --task phase --base 57d690f --scope ui,input,camera,save,fishing,farm,audio --route inventory --conditions access105"
npm run test:plan -- $scope
npm run test:dev -- --session access105 --workers 1
npm run test:targeted -- --session access105 --workers 1 --suite tests/unit/camera.test.ts --suite tests/unit/audio.test.ts --suite tests/unit/contact.test.ts
npm run test:plan -- $scope
npm run test:changed -- $scope
npm run test:targeted -- --session access105 --workers 1 --suite tests/browser/controls.spec.ts --name 'UI-05 U03' --review --reason 'The UI-05 filter selected three cases before review and ran none. Isolate U03 after aFQPSk with synchronous inventory focus and window repeat guard, including explicit blur in Saves.'
npm run test:targeted -- --session access105 --workers 1 --suite tests/browser/controls.spec.ts --name 'U06 U07' --review --reason 'Check both ways of returning to the landing menu synchronously after the U03 fix. Keep the original zoom, sound, remap and rollback assertions.'
node docs/evidence/10.5/friction.mjs C --diagnostic J02 J03 J06 J13
node docs/evidence/10.5/replay.mjs --diagnostic
npm run test:plan -- --mode delta --session access105 --workers 1
npm run test:delta -- --session access105 --workers 1 --reason 'D XALMNb ran 53 Chromium IDs, 49 passed and 4 failed. U03 left the bag after repeated Escape, reproduced in aFQPSk. Restore inventory and landing focus in the layout commit and block native repeated Escape at window, with an additional explicit blur case. C now covers all three UI-05 cases but not all dialogs, pending, P13 or save regression on the rebuilt shared shell. The cumulative plan invalidates all 53 browser IDs and retains 26 unit files. Compare PB-02, P08 and PA-01 with D144 and D on this new build.'
npm run test:targeted -- --session access105 --workers 1 --suite tests/browser/inventory.spec.ts --name 'Pause focus, quantity and committed round trip' --review --reason 'e3TOK0 failed to focus the batch on both widths. Verify synchronous selected-item focus, Enter on quantity without submitting and tab wrap from the last receipt after keyboard and double-click use.'
node docs/evidence/10.5/friction.mjs C --diagnostic J06 --reason 'Check compact touch focus after the batch preview change.'
node docs/evidence/10.5/replay.mjs --diagnostic
npm run test:plan -- --mode delta --session access105 --workers 1
npm run test:delta -- --session access105 --workers 1 --reason 'After esA7wb ran 53 browser IDs (50 pass, three known walk timeouts), J06 recorded lost dialog focus on batch preview. Both widths failed keyboard reproduction e3TOK0. Restore focus on the selected stock button, retain quantity group focus on Enter and trap Tab beyond the last control. iw5uII and J06 touch cover the fix but not nested and pending panels, numeric keyboard, P13 or all dialog boundaries. New shared UI dist invalidates 53 Chromium IDs. Retain 26 unit files, compare the three walk failures with D144 and both previous builds.'
npm run test:plan -- --mode delta --session access105 --workers 1
npm run test:delta -- --session access105 --workers 1
npm run test:report -- --session access105
```

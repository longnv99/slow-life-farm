# Known issues
## Phase 00 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P00-01 | Thấp | Vite cảnh báo chunk Lake vượt 500 kB minify. Đã tải riêng khi có WebGL2. Giữ cảnh báo, theo dõi kích thước và thời gian tải khi thêm world. | Render | OPEN |
| P00-02 | Thấp | R3F 9.8.2 khởi tạo THREE.Clock đã deprecated trong Three 0.187.0. Chưa ảnh hưởng smoke test. Theo dõi bản tương thích, không sửa node_modules. | Render | OPEN |
| P00-03 | Cần xác minh | Chưa có Android/iOS thật. Đã thử viewport và đa chạm bằng Chromium. Xác minh lại trên Chrome Android và Safari iOS trước nghiệm thu thiết bị. | QA | UNVERIFIED |
| P00-04 | Đã sửa | Chrome/Edge báo 404 khi tải biểu tượng tab. Thêm public/lake.svg và liên kết trong index.html. Chạy lại bốn test desktop thành công. | UI | CLOSED |

- Chưa có world save, farm clock gameplay, FSM hoặc reward để chạy regression. Theo dõi ở Phase 02/04/05. Cảnh thử chưa dùng để duyệt art, balance hoặc stress budget.
- Khi máy khởi tạo shader chậm, loop ghi cảnh báo và bỏ thời gian vượt quá 5 bước theo TECHNICAL. Thông báo mất WebGL cho phép tải lại, chưa có cơ chế phục hồi một phiên gameplay.

## Phase 01 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P01-01 | Đã sửa | Ở 667×375, CSS của footer giữ kích thước nút desktop, gây chồng lên vùng điều khiển. Chuyển về 44×44 px ở màn hình nhỏ. Playwright kiểm tra giao nhau ở ba viewport cảm ứng. | UI | CLOSED |
| P01-02 | Đã sửa | Đường phụ cắt tường nhà kính, góc kho và hàng rào. Nắn đường qua cổng, dời thông và kiểm tra di chuyển dọc từng đoạn đường. Sửa nhận diện khu ở lối vào sân gà và kho. | World | CLOSED |
| P01-03 | Đã sửa | Chỉ số 0 bị coi là không có lệnh khi chọn lại bàn tay. So sánh undefined và thêm test chuỗi phím 2–6 rồi 1. | Input | CLOSED |
| P01-04 | Trung bình | Chromium dùng SwiftShader trên bản đầu chụp được 6 viewport nhưng test desktop quá 60 giây. Dừng lượt chạy chậm, giảm tam giác mặt đất và bật GPU cho Playwright. Kết quả cuối dùng GPU Intel, chưa xác minh hiệu năng bản cuối trên renderer phần mềm. | QA | OPEN |
| P01-05 | Thấp | Nội thất kho tối, một số khe ván lọt sáng, tán thông gần máy có thể thấy các mặt phẳng giao nhau. Kiểm tra lại art và ánh sáng ở Phase 09. Cỏ, hoa và đất thấp là chi tiết có thể đi qua. | Art | OPEN |

P00-01 và P00-02 còn mở. Chunk Lake 944,45 kB minify. Có cảnh báo THREE.Clock và bỏ bước khi tải shader chậm. P00-03 vẫn UNVERIFIED trên điện thoại thật. Hiện mới đo Chrome trên hành trình ngắn, chưa có stress 60 giây theo QA-01. Không đánh dấu đạt regression world save, farm clock, fishing FSM hay thưởng cá trước khi có module tương ứng.

## Phase 02 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P02-01 | Đã sửa | Tích lũy phân số phút khiến ba giống chuyển mầm muộn một nhịp. Làm tròn tỷ lệ khi so sánh và kiểm tra lại mốc 25/55/100%. | Farm | CLOSED |
| P02-02 | Đã sửa | Sau vuốt trên Chromium 667×375 có pointerdown/up ở cuốc nhưng thiếu click. Chọn công cụ và vật tư ngay khi nhấn, giữ click từ bàn phím. Test lại chọn cuốc, gieo, giữ tưới, di chuyển sang ô bên và pointercancel. | Input | CLOSED |
| P02-03 | Trung bình | Bản lưu tối thiểu chỉ giữ một revision trước. Thông báo lỗi và dừng canh tác nếu dữ liệu hỏng hoặc thẻ khác đã ghi. Có thể mất thay đổi chưa ghi xong khi kill tab. Chưa có trình khôi phục, khóa chủ động, nhập/xuất hoặc reset world. Tiếp tục ở Phase 05. | Save | OPEN |
| P02-04 | Thấp | ETA dùng tốc độ hiện tại, sẽ đổi khi độ ẩm qua ngưỡng 20%. Không có dịch vụ mưa trực tiếp hoặc nhà kính đang chơi. Kiểm tra trong nhà kính ở Phase 06 và nối môi trường ở Phase 08. | Farm | DEFERRED |
| P02-05 | Cần xác minh | Playwright giả lập cảm ứng, đã kiểm tra phát nguồn Web Audio trong context đang chạy. Chưa nghe và đánh giá cảm giác chơi trên Android/iOS thật. Chưa đo stress vườn đầy, chưa duyệt art cuối. | QA / Art | UNVERIFIED |
| P02-06 | Thấp | Chưa có giao dịch hoặc kho nhà để giải phóng chỗ khi túi đầy. Thu hoạch bị chặn an toàn, tiếp tục khi có chỗ ở Phase 05. Gói hạt tạm chỉ gồm xà lách, phân khởi đầu hữu hạn. | Farm | OPEN |
| P02-07 | Đã sửa | Mở SVG trực tiếp khi chuẩn bị IndexedDB khiến Chrome/Edge yêu cầu favicon.ico và báo 404. Dùng trang HTML cùng origin có khai báo biểu tượng trước khi mở game. Giữ kiểm tra console, chạy lại 9/9 ca liên quan thành công. | QA | CLOSED |

P00-01 vẫn mở với chunk Lake 953,44 kB minify. Không thay đổi renderer nền, driver hay phiên bản R3F để xử lý P00-02, P01-04, P01-05. Save farm và Farm Clock đã có regression riêng. FSM và thưởng câu cá vẫn UNVERIFIED.

## Phase 03 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P03-01 | Đã sửa | Sau khi né nhau ở cửa chuồng, điểm phía trước có thể trống nhưng đường tới đó cắt qua con bên cạnh hoặc cột cửa. Kiểm tra hướng tiến ở cự ly gần và tìm lại đường sau 0,5 s nếu đoạn bị chắn. Giữ timeout 8 s và yêu cầu cả hai điểm khuất camera khi đặt lại. Test mưa ngay sau vuốt ve, hai lượt 524 s và test cố tình chặn chỗ ngủ. | AI | CLOSED |
| P03-02 | Đã sửa | Shader vẽ bóng tiếp xúc cuối khung hình có thể thiếu viewMatrix. Test đọc thêm ma trận lúc WebGL nhận dữ liệu, theo dõi góc quay qua delta vuốt và tránh bắt đầu vuốt trên nút hủy. Ảnh cận cảnh cũng giúp sửa lông cánh chìa ngang và mỏ cúi sâu vào máng. | QA / Render | CLOSED |
| P03-03 | Thấp | Cảnh đang chơi dùng điều kiện ngày thường và giấc ngủ ngắn. Mưa, đêm và chuyển về ngày đã kiểm tra bằng mẫu trong mô phỏng. Đợi nguồn thời tiết và ánh sáng đồng bộ ở Phase 08. | Environment | DEFERRED |
| P03-04 | Cần xác minh | Chromium cảm ứng chạy trên GPU desktop. Chưa đo Android/iOS thật, chưa nghe duyệt âm, chưa duyệt art, chưa thử 16 con hoặc QA-01. Bóng dưới chân là texture tiếp xúc. | QA / Art | UNVERIFIED |
| P03-05 | Thấp | Mở lại game sẽ tính lại hành vi ở vị trí lưu. Thời gian chờ vuốt có thể lệch dưới một giây vì đồng hồ active lưu theo giây nguyên. Cần bản game hỗ trợ world v2 sau khi đã nâng bản lưu. Giữ giới hạn ghi và khả năng phục hồi của P02-03. | Save | OPEN |
| P03-06 | Đã sửa | Test ba ngón phát hiện một phần tử ma trận thay đổi khoảng 7 × 10⁻¹⁸ sau khi thả tay. Tính nội suy từ hiệu hai giá trị để giữ nguyên chính xác góc đứng yên. Giữ nguyên kiểm tra bằng nhau của Phase 01. | Render | CLOSED |

P00-01 tiếp tục theo dõi kích thước chunk Lake. Không can thiệp phiên bản R3F hoặc GPU. Khi túi đầy, P02-06 cũng áp dụng với trứng. Chưa có module câu cá để xác minh regression.

## Phase 04 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P04-01 | Đã sửa | Cự ly 3 m ban đầu có thể kéo hết trước khi đủ thời gian đứt dây. Giới hạn bước thu ở cự ly gần và kiểm tra giữ liên tục với cá yếu nhất. | Gameplay | CLOSED |
| P04-02 | Đã sửa | Test desktop ngắm theo vị trí dừng ước lượng, tâm ngắm lệch về máng. Dùng tọa độ ma trận WebGL như ca joystick, kiểm tra lại ăn, vuốt, nước và trứng trên desktop và cảm ứng. Không sửa AI hoặc nới điều kiện. | QA | CLOSED |
| P04-03 | Đã sửa | Sau khi đóng menu, con trỏ của test còn ở tọa độ nút Tiếp tục. Đưa về vùng cảnh trước khi giữ chuột. Thêm kiểm tra đồng hồ đứng yên khi mở sổ, chờ đúng thông báo nhả mồi sau khi đóng sổ. Giảm cập nhật phản chiếu do thay đổi góc rất nhỏ khi câu. | QA / Render | CLOSED |
| P04-04 | Trung bình | Thời gian frame mẫu 10 giây dao động, mẫu desktop đồng thời với kiểm tra mã thấp hơn mục tiêu 60 FPS. Chưa đo theo ba preset hoặc stress QA-01. Vẫn có cảnh báo kích thước chunk Lake. | Render | OPEN |
| P04-05 | Thấp | Chỉ có túi 24 ô, chưa chuyển được đồ sang kho nhà. Khi đầy, kết quả đã lưu chờ quyết định hoặc có thể thả và vẫn giữ kỷ lục. Nếu tắt cưỡng bức trước khi IndexedDB xác nhận thì lần ghi cuối có thể chưa bền vững. Lỗi ghi dừng phiên, cần kiểm tra tab khác hoặc dung lượng trước khi tải lại. Game cũ không đọc được world v3. | Save | OPEN |
| P04-06 | Cần xác minh | Thử mẫu sáng, ngày, chiều, đêm và các thời tiết trong domain. Cảnh hiện là ngày trời trong. Hành lang nước, dây võng và bóng cá là mô phỏng gần đúng, phao phóng lớn ở xa để dễ thấy. Cân bằng qua chơi thử, nghe âm, rung thiết bị, art cuối và Android/iOS thật còn chờ đánh giá. | QA / Art | UNVERIFIED |

Đã có regression FSM, dữ liệu thưởng, nông trại và journal. Không mở rộng sang giao dịch, Live Weather, phục hồi save đầy đủ hoặc backend.

## Phase 05 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Trạng thái |
|---|---|---|---|
| P05-01 | Đã sửa | P02-06 và phần túi đầy của P04-05 đã có kho, quầy và đường cất đồ khi chờ giữ cá. Khi cả hai ngăn đầy, có thể thả cá, bán nông sản ở quầy rồi lấy đồ ra. Cây và trứng chờ tại nguồn. | CLOSED |
| P05-02 | Đã sửa | Phần phục hồi và đa thẻ của P02-03 đã có khóa ghi, kiểm tra revision, JSON, bản sao và xác nhận tạo mới. P03-05 vẫn áp dụng cho sai số đồng hồ vuốt ve. Các build cũ không đọc được v4. | CLOSED |
| P05-03 | Trung bình | IndexedDB phụ thuộc origin và hồ sơ trình duyệt. Nếu đóng cưỡng bức trong lúc ghi, chỉ bản đã commit được bảo đảm. Khi thiếu dung lượng hoặc xung đột, dừng ghi và cho xuất bản trong bộ nhớ trước khi tải lại. Không tự đồng bộ các thẻ. Thẻ chỉ xem cần tải lại để nhận quyền sau khi thẻ đang ghi đóng. | OPEN |
| P05-04 | Thấp | Giá trứng, cá, phân và mức cứu trợ còn chờ chơi thử. Tệp JSON có kiểm tra cấu trúc và số lượng, không xác thực nguồn gốc. Việc nhập có chủ ý sẽ thay toàn bộ thế giới, không cộng dồn tài nguyên. | OPEN |
| P05-05 | Cần xác minh | Android và iOS thật, giới hạn dung lượng thiết bị, UX khi chơi dài, art và stress QA-01. Vẫn còn cảnh báo chunk Lake trên 500 kB. | UNVERIFIED |
| P05-06 | Đã sửa | Nút Tất cả bị ngắt dòng ở màn hình nhỏ. Giữ độ rộng nút và cho trường nhập co giãn. Đã kiểm tra lại ảnh 667×375 và 390×844. | CLOSED |
| P05-07 | Đã sửa | Ca reset và nhập đọc IndexedDB trong lúc trang cũ đóng. Test chờ sự kiện tải tài liệu và canvas mới sau xác nhận thay thế. SAVE-02–04 qua khi chạy lại. | CLOSED |

## Phase 06 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Trạng thái |
|---|---|---|---|
| P06-01 | Đã sửa | Khi thay đổi ẩm, luống từng yêu cầu vẽ lại bóng và phản chiếu dù hình học không đổi. Tách cập nhật màu đất khỏi thay đổi hình học, giảm chi tiết cây xa. Giữ số liệu trước và sau trong [evidence/06](evidence/06/). | CLOSED |
| P06-02 | Trung bình | FPS trung vị che khuất khung hình dài khi vườn đầy. Có lượt đầu chỉ đạt 43,02 FPS trung bình dù trung vị 59,88. Xem số đo lặp trong [PROGRESS](PROGRESS.md). Còn cảnh báo chunk Lake >500 kB. Chưa tách được chi phí của GPU, biên dịch shader, GC và lịch chạy máy đo. | OPEN |
| P06-03 | Thấp | Giá vật nuôi, sản phẩm, chuồng, đất, kính và hệ số khí hậu theo giống là cấu hình thử nghiệm. Chưa có kết luận về nhịp kiếm tiền sau nhiều phiên. Không có chi phí duy trì. | OPEN |
| P06-04 | Giới hạn | World v5 đọc v1–4 hợp lệ, các build cũ không đọc v5. Bản mới cấp đủ 24 ô khởi đầu sau di trú. Các giới hạn IndexedDB và đóng cưỡng bức trong P05-03 vẫn áp dụng. | OPEN |
| P06-05 | Cần xác minh | Đã kiểm tra mưa, nóng và đêm bằng tín hiệu đưa vào mô phỏng. Chưa có chu kỳ thời tiết trực tiếp. Chưa duyệt hình, âm thanh, thao tác lâu trên Android/iOS thật, ba preset hiệu năng và thử nghiệm dài hạn. | UNVERIFIED |
| P06-06 | Đã sửa | Cạnh bảng hạt giống chạm cần điều khiển trên màn hình ngang. Đổi cách tính chiều rộng, kiểm tra hai mép trên ảnh và bằng kích thước thật của các nút ở 667×375 và 844×390. | CLOSED |
| P06-07 | Đã sửa | Tải lại ngay khi nhận thông báo thu hoạch từng có thể đọc bản trước giao dịch. Chờ đúng lượt ghi túi trước khi hiện xác nhận, giữ nguyên thời gian hiển thị thông báo. Bảng thông tin cũng chờ phiên bản đã ghi. Unit có lượt ghi nối tiếp, ca cà chua trong kính và hai lượt nhấn đúp thu xà lách rồi tải lại ngay đã qua. Giới hạn đóng cưỡng bức trước khi ghi xong vẫn theo P05-03. | CLOSED |

## 15/12/2026 · Audit Kit 1.1 trên 6cbf4ab

Các mục lịch sử giữ nguyên theo từng phase. Phần kho và phục hồi cũ xem P05-01/02. Phần nhà kính của P02-04 và thử 16 con của P03-04 đã có bằng chứng 06, thời tiết thật và gate tải nặng vẫn chưa đóng.

| ID | Mức và trạng thái | Bằng chứng và hành động tiếp |
|---|---|---|
| K11-01 | Cao · OPEN · hồi quy PARTIAL | Chromium 160, [animals.spec.ts](../tests/browser/animals.spec.ts) dòng 143, kiểm tra revision phải tăng sau reload. Timeout 10 s ở cả desktop và touch giả lập trên lượt 45/47. Chạy riêng hai ca tái hiện **2/2 lỗi**, revision đứng ở 39 và 38. Trước reload đã kiểm hai trứng và comfort. Các assertion sau dòng 143 không chạy khi timeout. Chưa đủ bằng chứng mất save hay nguyên nhân chậm. Cần phân biệt thời điểm canvas hiện với lúc frame và farm bắt đầu chạy, kiểm writer lock, activeSeconds, revision, trứng, tên, bond và sản phẩm sau reload trên cả hai input. Giữ test gốc và chạy lại trước khi đóng hồi quy. |
| K11-02 | Rủi ro tích hợp · 07 | [validFarm](../src/farm/farm.ts) đối chiếu tồn cá với kept − sold và decoder giới hạn trường. Trừ cá khi nấu mà không migration sẽ tạo snapshot không hợp lệ. Xem [phương án](LIFE_ECONOMY.md). Không phải lỗi nấu hiện có, tính năng chưa được xây. |
| K11-03 | Rủi ro tích hợp · 06A/06B | Gương so chính xác tọa độ camera, targetAt lấy mắt tương đối với nền, controls trong test giả định pitch và sensitivity cũ. Đo mirror khi thêm bob, kiểm LOS, cast, dừng và reset trước/sau đổi pose. Không quy đây là nguyên nhân P06-02 khi chưa trace. |
| K11-04 | Chưa xác minh · 09–11 | Trần per-pass CPU/GPU, tam giác, tải lạnh, retained heap và máy đích chưa có số chuẩn. Giữ P00-01, P00-02, P01-05, P05-03, P06-02–05 cùng các hạn chế thiết bị, art, balance và audio cho đến khi có đo/duyệt tương ứng. |

### K11-01 · đối chiếu trace desktop

Chạy riêng Playwright với `-g "desktop.*chicken care" --trace=on` trên cùng dist vẫn FAIL. Đọc các sự kiện trả về của snapshot trong trace. Mốc thời gian là ms từ đầu trace, không phải Farm Clock.

| Sự kiện | Bắt đầu → kết thúc (ms) | Quan sát |
|---|---|---|
| Snapshot trước reload, ghzd@375 | kết thúc 78.227,386 | World v5, revision 37, activeSeconds 177, túi 2 trứng. Mè bond 5, produced 1, collected 1. |
| Reload và kiểm canvas, ghzd@378/380 | 78.239,597 → 78.675,628 | Canvas đã visible. Không có phép đo session ready ở đây. |
| Đọc thứ nhất, ghzd@383 | 78.684,402 → 78.697,957 | Kết quả snapshot trùng toàn bộ với trước reload. |
| Đọc thứ hai, ghzd@386 | 78.826,058 → 88.751,555 | Vẫn cùng snapshot. Lệnh evaluateExpression mất 9.925,497 ms. Ở 88.714,617 ms có cảnh báo Fixed loop dropped excess steps 129. |

Chưa quan sát revision **mới** trong giới hạn 10 s. Lệnh evaluate bao gồm cả chờ trình duyệt, đây không phải số đo thời gian riêng của IndexedDB. Tải cảnh và khởi tạo renderer là giả thuyết cần đo riêng, chưa xác định nguyên nhân. Hai kết quả trùng cho thấy dữ liệu đã lưu có mặt trên lượt desktop có trace, không chứng minh simulation chạy lại hoặc giải thích lượt touch. Trace có overhead. Khi được giao sửa, giữ assertion hiện hành, đo riêng mốc app ready, frame, tick và commit trên hai loại input, kiểm nội dung độc lập với chờ revision.

Không sửa code trong lượt tài liệu. [PROGRESS](PROGRESS.md) lưu lệnh và kết quả. Không đổi trạng thái lịch sử AN-06 hay đánh dấu PASS lại từ những test khác.

## 06A · PA-01 · 15/12/2026

**K11-01 vẫn OPEN, mức cao.** [Baseline a9f7402](evidence/06A/PA-01/base.txt) và [lượt đầy đủ PA-01](evidence/06A/PA-01/chromium.txt) đều qua desktop, trượt touch giả lập 844×390, lần lượt 38 → 38 và 39 → 39 trong thời hạn 10 s. Touch baseline trùng một phần với lượt quay thử. [Chẩn đoán riêng](evidence/06A/PA-01/extra.txt) trên cùng build sau khi các phép đo khác đã dừng tái hiện lỗi trên cả hai input. Giữ nguyên điều kiện tăng revision sau canvas visible. Đọc thêm sau khi assertion đã thất bại 3 s rồi ném lại lỗi ban đầu.

| Chromium | Canvas gắn DOM / thấy khóa world | Callback sau lượt vẽ đầu | Gọi put current / complete | Lần đọc đầu → đọc sau timeout |
|---|---|---|---|---|
| Desktop 1366×768 | 546 / 551 ms | 10.291 ms | 12.231 / 12.238 ms | revision 39 → 40, activeSeconds 178 → 180, 2 trứng |
| Touch giả lập | 431 / 432 ms | 8.826 ms | 10.749 / 10.751 ms | revision 36 → 38, activeSeconds 176 → 180, 2 trứng |

Mốc tính theo performance.now của trang sau reload. Canvas gắn DOM và thời điểm Playwright xác nhận visible có thể khác nhau. Lần đọc đầu trên hai profile sạch khớp túi trước reload, tên Bơ/Mơ/Mè, Mè bond 5, đã thu 1 trên 1, hunger >98. Log có hunger và thirst từng con. Thấy khóa ở origin và có commit mới. Chưa thấy mất trứng hoặc kẹt writer trong các lượt này. Không dùng đọc muộn để công nhận PASS.

Phần lớn thời gian trôi qua trước khi quan sát frame đầu. Sau đó khoảng 1,92–1,94 s tới lần yêu cầu ghi, phù hợp nhịp lưu mỗi hai giây active. Khoảng từ put tới complete là 7/2 ms, chưa bao gồm chờ trước put. Chưa có dấu thời gian chính xác session ready, tick đầu hoặc trace tách khởi tạo CPU/GPU. Cần cô lập phần khởi động cảnh trong việc riêng, giữ nguyên tick, autosave, nội dung và timeout. Chưa chỉnh pipeline khởi động hay save trong PA-01.

**K11-03 / P06-02 tiếp tục theo dõi.** [So ba lượt](evidence/06A/PA-01/README.md) cho thấy thêm frame phản chiếu khi hãm, không thấy tăng đỉnh draw hoặc p95 trên tuyến. Spike khi xoay và chọn cần vẫn có ở hai bản. Chưa đủ dữ liệu để kết luận trên máy thật hoặc toàn bộ farm đầy. Giữ P06-05 và K11-04 mở cho playtest, thiết bị và profiling còn thiếu.

# Slow Life · 10.1 Refinement · 21/12/2026

[Đối chiếu 63 cặp](review.html) · [Đường mở, dữ liệu và khác biệt](matrix.md) · [Hình học](geometry.json) · [Vùng bấm](stress.json) · [D134](../../../DECISIONS.md#d134)

## PR #24 · Final QA

[Phân tích, kết quả và rủi ro](final-qa.md) · [Ma trận browser](browser.md) · [Đối chứng W](walk-control.json) · [Queue hiện hành](hardware-final24.json). Chủ dự án đã duyệt thiết kế. 25/28 PASS trên Cloud. Ba FAIL còn lại ở bước di chuyển. Hai ca P10 riêng cũng dừng ở bước này. Chờ duyệt merge, Development và Release PARTIAL.

## PR #24 · Lịch sử sau sửa lỗi

[Sửa lỗi và đối chiếu](stabilization.md) · [28 ca Cloud](browser.md) · [63 cặp](review.html) · [Thông tin luống](inspection.webp) · [Đo responsive](responsive.json). Development Acceptance và Release Acceptance đều PARTIAL. UI-01 và lint đã PASS sau sửa. 22 ca Cloud PASS gồm bốn kết quả tái dùng, sáu FAIL còn giữ từ thăm dò. [Hàng đợi D108](hardware-stable24.json) có 91 ID và P1. Chờ chủ dự án thử lại.

## Lịch sử D134 tại c5f754e

Các con số và trạng thái dưới đây thuộc lần bàn giao trước. Mở [thư mục tại c5f754e](https://github.com/longnv99/slow-life-farm/tree/c5f754e8597c6db54949db4c05364bdf5a8d39f9/docs/evidence/10.1/refinement) để xem bộ ảnh, tọa độ và hàng đợi cũ đúng phiên bản.

**Development Acceptance · PARTIAL, chờ chủ dự án thử.** Nhánh `phase/10.1-ui-refinement` từ main `db77a5c9f9fd6a0ec3a5cfdc9ed0cd8a29cf8aa5` (#23). D85 cho phép triển khai 44 mã S01–S44 theo 63 mẫu. Mốc mã cuối `da3f86c`. Dừng ở Draft PR. Giữ D132, D133 và [bằng chứng trước](../implementation/README.md).

**Release Acceptance · PARTIAL.** Giữ FAIL lint, UI-01 và các gate cũ. Chưa nghiệm thu 10.1, 10.2 hoặc phát hành. Phần phụ thuộc máy thật UNVERIFIED tới 11. Tạm dừng 10.1A.

## Kiểm bằng hình và thao tác

Dùng Vite production với Chromium 156, WebGL 2 phần mềm. Ảnh đích WebP nguyên gốc từ bộ Refinement, một tệp cho mỗi mẫu. Actual là ảnh màn hình game nén WebP 89 sau khi font sẵn sàng. Mở review.html cục bộ cùng hai thư mục ảnh. Chọn ảnh để đọc ở kích thước gốc. Các cặp lấy theo nhóm trong quá trình sửa, chụp lại phần bị tác động. Ảnh cuối cho Túi, Pause, Settings và túi đầy ở af61042, Giới thiệu ở da3f86c. Các cặp khác ghi nhận build của bước tương ứng. Không đưa ảnh bằng chứng vào mã chạy.

- Menu và lỗi dùng hồ sơ riêng, chặn hoặc làm chậm chunk khi cần bắt trạng thái tải. Những hành trình trong cảnh dùng V2, chủ yếu Low, fixture createFarm hoặc fixture QA 09.0, đồng hồ và góc nhìn điều khiển được theo quy trình VA-09.9. Đặt sẵn đồ, mùa vụ, lượt câu, thời gian hoặc nguyên liệu để vào trạng thái hiếm. Có thao tác thật từ HUD, I, Esc và Tab. Hình không chứng nhận từng giao dịch hoặc toàn bộ tiến trình chơi tự nhiên.
- Ở 1366×768, frame Túi trước sửa [103,41,1160,687], sau [232,118,902,532]. Chọn Hạt xà lách với 100 xu, ba loại hạt và phân bón ×6. Pause từ [113,60,451,648] thành [104,115,496,538]. Settings độc lập [201,110,964,548]. Đã sửa chồng hàng khi kín 24 ô, vị trí Trang bị, thanh số lượng ngang thấp, nhịp hàng phím và chiều cao Giới thiệu. Ví mở tổng hợp, đàn. Dữ liệu và các lý do khóa vẫn lấy từ game.
- Hình học dùng CSS px theo [x,y,rộng,cao], so bốn thành phần riêng với layout.json. 58 khung tương ứng, sai lệch tuyệt đối lớn nhất 3,172 px. 02, 08, 09, 50, 57 không có khung dialog chính. 228 vùng bấm đã ghép, sai lệch tối đa 4 px. Trường matchedControls gồm nhãn mẫu, nhãn runtime, rect mẫu và chênh lệch lớn nhất. Xem controls để đối chiếu rect thực. 04, 52 và 62 khớp cả 7 nút. Viền focus có thể nằm ở Cài đặt sau khi quay lại. Nền 3D, vật liệu trong cảnh, con số và chuyển động thay đổi. Không suy ra sai số của toàn bộ pixel hoặc mọi control từ các cặp đã đo.
- Riêng 12 chỉ hiển thị cấu hình chất lượng hiện tại. Không thêm Auto. 12 và 14 dùng slider 80 px cùng giá trị trong hàng, khác ô mẫu 130 px. 15 giữ vùng bấm cả hàng, mặt phím 83 × 44. Hình món ăn, cá, vật nuôi, tư thế và thứ tự món tùy tài nguyên và dữ liệu thực. Tọa độ Action Menu theo đích, có kiểm giới hạn túi. Giữ phím tương tác hiện hành. Xem từng dòng trong bảng kể cả mẫu dùng lại.
- Đo trước khi bấm ở 1920×1080, 1366×768, 1335×807, 1280×720, 1024×768, 844×390, 667×375 và 390×844. Tám viewport × ba bảng × bảy cấu hình gồm 100%, tăng cỡ chữ tính được từng phần tử lên 125/150/200% và giảm viewport CSS theo ba hệ số zoom. Đây là mô phỏng, zoom trình duyệt và cỡ chữ OS thực vẫn cần đo riêng. Thay đổi dọc/ngang trong cùng phiên. 168 tổ hợp, 448 vùng (đóng và thanh thao tác Túi, Tiếp tục, Quay lại), 2.240 điểm ở tâm và các cặp 22/78%. Không bị cắt bởi visualViewport hoặc ancestor, cạnh nhỏ nhất 44 px. Không tràn ngang bảng, không đổi rect header và nút sau khi cuộn nội dung đến cuối (83 tổ hợp có thể cuộn). Không dùng scrollIntoView. Ma trận trước sửa riêng hàng lưới, sau đó chụp lại 03/36/51/55/61. Input numeric chặn 999999. Bàn phím ảo còn cần máy thật.

## Dữ liệu và chuyển động

- Hồ sơ trống ở menu chưa có current, 0 canvas và 0 H17. Chơi mới tạo revision 1 với farmClock 0. Reload, mở Giới thiệu và Cài đặt không đổi snapshot. Hủy được focus khi thay thế. Bấm đúp xác nhận ghi revision 2, trước thay thế bằng đúng snapshot 1, một farm:enter. Về menu sau lưu hiện Tiếp tục. Đã quan sát thẻ thứ hai chỉ đọc, lỗi khi abort IndexedDB, WebGL 2 không sẵn sàng và cá chờ sau reload. Xử lý cá chờ trước menu và trước canvas. Câu có điều khiển tại bến với túi còn ô và kín ô, cất bớt khi cần, kết quả count = kept = 1, pending null.
- Legacy steady true/false thành Bật/Tắt toàn cục. Thiếu trường dùng hệ điều hành. Trong tình huống OS giảm, game Tắt toàn cục và bật riêng giảm rung, H17 bắt đầu/kết thúc 1/1 sau khi pause và tiếp tục. Đồng hồ shader lửa tăng 1,917 → 2,750, độ ấm 0,918 → 0,999. Không lấy rung camera làm cờ chặn FOV động, môi trường, lửa hoặc tay. Giữ tùy chọn con khi giới hạn toàn cục tạm có hiệu lực. H08 kiểm cả đường gọi cũ và tắt riêng từng lớp.
- Trên Cloud, một lần ghi nhận farm:loaded 2,15 s, farm:enter 2,40 s, H17:start 18,21 s từ navigation, một canvas, tắt hoạt cảnh. I tới khi có dialog 46/25 ms, Esc 32/15 ms. Phép thử khác ở 667×375 đo thời gian tường từ phím đến hai requestAnimationFrame, mở/đóng Túi có kính 229/264 rồi 309/202 ms, nền đặc 71/153 rồi 169/117 ms. Thứ tự cố định, hai lượt, scene điều khiển từng bước, gồm chi phí Playwright. Đây là chẩn đoán khựng, chưa đủ kết luận nguyên nhân hay ngân sách GPU.
- Gzip mức 6 (byte) từ main đến da3f86c, CSS 10.232 → 15.599, JS đầu 135.055 → 139.002, Lake 366.629 → 366.847. Vite vẫn cảnh báo chunk Lake >500 kB trước gzip. Nền menu theo chiều màn hình, [nguồn và dung lượng](../../../ASSET_MANIFEST.md). Không tạo scene phụ.

## D108 · refine101

1. Base sạch #23, đối chiếu màn cũ và test:plan. D dùng `npm run test:changed -- --session refine101 --task sub-phase --base db77a5c9f9fd6a0ec3a5cfdc9ed0cd8a29cf8aa5 --scope ui,inventory,save,input --perf P2 --route inventory --conditions refine101 --workers 1` cùng cờ với plan. T2 Extended/P2. Plan 110 ID, 27 có thể chạy Cloud, 89 có nghĩa vụ máy thật, gồm nhóm lấy mẫu giao nhau. D107 khớp 23 ca, khoảng 873 s. PB05A 79 ca, 1.458 s. Không chạy T3.
2. C T1/P0 trên Chromium SwiftShader, UI-02 PASS. UI-01 FAIL chờ footer 15 s. Thử riêng khi không nén ảnh, vượt 15 s ở Enter trên Tạm dừng sau khi tiếp tục. Snapshot lỗi cho thấy dialog đã mở và Tiếp tục có focus. Giữ cả hai FAIL. Kiểm tra chẩn đoán Low 667×375 điều khiển bước riêng đã bấm Tạm dừng, hủy thay thế, trả focus, bấm đúp cất 4/12 dâu và lấy lại đủ 12, kho 0. Chưa chứng nhận latency hoặc đóng lỗi D133.
3. D 37,21 s, delta D 35,15 s sau sửa H08 và 48, cả hai dừng tại ESLint toàn repo với 480 lỗi trong 29 tệp bằng chứng 10.0, 10.1/concepts và 10.1/soft-glass cũ. Runner 82/82 và typecheck đạt. ESLint riêng 46 tệp TS/TSX/MJS sửa đổi sạch. Build production đạt. D chưa chạy browser hay đo GPU.
4. Targeted 26 tệp unit theo plan, lần đầu 522/525. Ba FAIL H08 trên Low/Medium/High do lời gọi steady cũ vẫn có khói. Giữ assertion và thêm kiểm tra giới hạn độc lập. Sau sửa chạy đúng tệp surroundings, 18/18 đạt. Tổng hợp 525 ca có kết quả đạt qua hai lượt, chưa có lượt toàn bộ xanh trên SHA cuối. test:report trước E ghi 6 lệnh, 214.545 ms, 2 lượt rộng, 540 lượt unit đạt kể cả trùng, 3 lượt browser (1 PASS, 2 FAIL), tái dùng 1 bước build, 0 tệp unit và 0 ca browser, 0 phép đo P2. Plan và kiểm tra thủ công ghi riêng.

### Phase 11 · QA và chủ dự án

[Queue](hardware.json) hợp lệ cho mã da3f86c, 110 ID còn thiếu, gồm 20 ưu tiên và P2 Inventory, 3 × 60 s mỗi bản. Giữ riêng queue 109 ID D133 và các nghĩa vụ D126/D128. Trên Windows với GPU đã xác minh, tại đúng mã nguồn, dùng PowerShell.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.1/refinement/hardware.json test-results/hardware-refine101.json
npm run test:hardware -- --queue test-results/hardware-refine101.json --workers 1
```

Đo Iris Xe, Chrome/Edge theo project, phím và chạm Android/iOS thật, bàn phím số, safe area, xoay, độ tương phản mưa/tối, zoom, phản hồi mở lại, tải đầu, H17, giảm chuyển động, blur và thao tác lập tức sau Tiếp tục. Rà lỗi ghi, nhập file, checkpoint và rollback trước release. Giữ UNVERIFIED phần phụ thuộc thiết bị và các nghĩa vụ chưa chạy.

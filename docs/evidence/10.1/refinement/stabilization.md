# PR #24 · Sửa lỗi và kiểm tra lại 10.1 Refinement

[63 cặp ảnh](review.html) · [Ma trận](matrix.md) · [Hình học](geometry.json) · [Responsive](responsive.json) · [Ảnh trước khi sửa](https://github.com/longnv99/slow-life-farm/tree/c5f754e8597c6db54949db4c05364bdf5a8d39f9/docs/evidence/10.1/refinement/actual)

Mốc được review là `c5f754e8597c6db54949db4c05364bdf5a8d39f9`, đồng nhất với HEAD local, remote và Draft PR #24 trước khi sửa. Base main `db77a5c`. Giữ thiết kế D134 và cả 63 ảnh gốc. Phạm vi lần này là lỗi thao tác, hình học và lint. Không thay đổi dữ liệu lưu, cân bằng, camera hay trạng thái nghiệm thu.

## UI-01 · Chẩn đoán trên production

- **FAIL ban đầu** tại 667 × 375. Chromium SwiftShader có khoảng cách hai requestAnimationFrame tới 15.183 ms lúc WebGL khởi tạo, dài hơn thời hạn 15.000 ms của một thao tác. Trong lượt theo dõi độc lập, H17 bắt đầu tại 13,67 s, hoàn tất 23,00 s và footer xuất hiện 23,03 s tính từ navigation. Chờ footer bằng polling rAF trong ngân sách một thao tác có thể hết hạn trước khi game sẵn sàng.
- **FAIL khi mở lại Pause**. Sau Escape → Enter, dialog đóng và trả focus về body do không có nút mở đang focus. Playwright tự focus nút khi dùng locator.press nên che lỗi bàn phím. Trong trace, yêu cầu bắt đầu ở 41,57 s phía runner, trình duyệt nhận focus ở 53,43 s và keydown ở 53,44 s. Dialog đã mở lại ở 53,47 s, keyup tới ở 56,72 s sau khi runner báo hết 15 s. Đồng hồ trang và runner lệch khoảng 0,25 s. Không quan sát thấy thất lạc click, listener trùng hay H17 khởi động lại. Thử chỉ đổi readiness vẫn gặp timeout khi chủ động focus bằng Playwright ở 1366 × 768.
- **Sửa**. Sau khi React đóng dialog Pause gốc, layout effect trả focus về Tạm dừng bằng ref rồi gắn lại input khi đang chơi. Giữ cleanup của bindInput, điều kiện paused và nhịp render. UI-01 mở qua Tiếp tục với fixture 12 Dâu tây và cấu hình Low. Observer theo dõi DOM và kiểm footer, context WebGL 2, chương trình render và H17:complete trong hạn 120 s của test. Giữ hạn 15 s của thao tác. Gửi Enter thật ngay khi HUD có focus. Không sleep hay bỏ assertion.
- Đi qua H17, Escape, Resume, mở lại Pause, Lưu & khôi phục → Tạo nông trại mới → Hủy bằng Esc → Quay lại, Túi đồ, chọn Dâu tây, tăng tới 4, bấm đúp cất. Snapshot còn 8 trong túi và 4 trong kho. Lấy ra 4, quay về đúng cấp và focus, mở lại túi bằng I, đối chiếu 12 và kho ban đầu. H17:start và H17:complete đều đúng một lần.

## Thao tác trên luống

[Xem cây khi đang cầm tay không](inspection.webp). Trên bản cũ Xem cây gửi act và đóng thẻ khi đổi dụng cụ. Trên bản sửa, Xem đất và Xem cây mở thông tin tại chỗ, dùng dữ liệu Inspector và state gắn với mã luống. Quay lại thao tác hoặc nút đóng thoát khỏi thông tin. Không gửi lệnh mô phỏng. Giữ nguyên phím act và đường gợi ý công cụ.

Điều kiện hiển thị và kiểm tra trước khi thực thi dùng chung hàm. Lệnh mang mã luống và số lần nhấn qua Input → Lake → Interaction. Kiểm lại tia nhắm, quyền ghi, ô tay, tài nguyên, độ ẩm, cooldown, giai đoạn, sức chứa và trạng thái bận theo từng lệnh. Đổi công cụ và xử lý một yêu cầu trong cùng tick. Chọn hạt chỉ chọn túi hạt. Nhổ cây giữ xác nhận riêng và focus an toàn.

Unit tách mục tiêu cũ, lệnh trùng và điều kiện hết hiệu lực. Kiểm thực nghiệm có điều khiển theo VA-09.9 bằng Chromium trên dist, V2 Low, cả hai giá trị toolHelp. Trên cây dâu, thẻ mở giữ nguyên Bàn tay, snapshot trước/sau click giống nhau, revision luống và vật phẩm không đổi sau bước mô phỏng. Hủy Nhổ cây tại Giữ cây, tưới làm revision 10 → 11. Đồng hồ thế giới vẫn chạy khi đọc thông tin.

## Đối chiếu vùng bấm

Đo theo CSS px ở viewport của từng mẫu. Δmax = max(|Δx|, |Δy|, |Δrộng|, |Δcao|). Chỉ ghép nhãn giống hệt xuất hiện đúng một lần ở mỗi phía của cùng màn. Không loại theo sai số. Trong 560 vùng mẫu và 573 vùng game, ghép 245 cặp, còn 315 vùng mẫu và 328 vùng game chưa ghép. Có nhãn lặp, tên biểu tượng khác nhãn trợ năng, dữ liệu động và trạng thái hiển thị khác nhau. Sai lệch lớn nhất 66 → 4 px. Các mục chạm 4 px là 15 Khôi phục điều khiển mặc định và 37 Cá nướng, Súp rau. 58 cặp khung chính có Δmax 3,172 px. Không suy ra mọi pixel hay cả 63 màn đã đạt.

`uniqueLabelMatches` lưu [nhãn, rect mẫu, Δ trước, Δ sau]. Xem `controls` để lấy rect runtime, `unmatchedTarget` và `unmatchedRuntime` để tìm phần chưa ghép. `matchedControls` là phép ghép riêng của D134 có cả bí danh. Không cộng 228 cặp cũ vào 245 cặp trên.

| Mẫu | Điều khiển | Trước (px) | Sau (px) |
|---|---|---:|---:|
| 12 | Góc nhìn dọc | 52 | 2 |
| 14 | Độ nhạy camera chuột | 52 | 2 |
| 14 | Độ nhạy vuốt | 52 | 2 |
| 16 | Dùng vị trí của tôi | 5,1094 | 0,1094 |
| 16 | Tiếp tục | 5 | 2 |
| 41 | Thử trong Creative | 66 | 0 |
| 43 | Bỏ bản nháp | 66 | 2 |
| 46 | Tải lại | 5,4062 | 0,4062 |
| 57 | Hiện giao diện | 6,0469 | 0,0469 |
| 59 | Quay lại | 7,2031 | 1 |
| 59 | Nhận 3 hạt xà lách | 7,2031 | 1 |

Tại 1366 × 768, cả hai nút Creative chuyển từ x = 870, 195 × 46 tới x = 804, 260 × 48. Giới hạn selector ở footer kệ trên desktop. Ba slider đã được cho phép, mỗi input 130 × 44, số căn giữa, vẫn dùng giới hạn, bước và bàn phím thật. Độ nhạy vuốt tăng lên 1,1 bằng phím rồi trả về 1. Chất lượng vẫn lấy cấu hình hiện hành. Ảnh 06, 12, 14, 16, 41, 43, 46, 57, 59 chụp lại trên production. Dùng lại 54 ảnh của các nhóm không thay đổi hình thức. Nền 3D, dữ liệu, tư thế, quyền và focus vẫn có thể khác mẫu.

Kiểm tra bổ sung trên dist với đồng hồ điều khiển được, OS giảm chuyển động, game Tắt toàn cục và giảm rung riêng. Sau khi đóng Settings, Resume và phát cặp sự kiện pagehide/pageshow persisted, số mốc bắt đầu và kết thúc H17 vẫn 1/1. Xem đất trong cả tám viewport không tràn ngang, khung trong viewport, nút đạt tối thiểu 44 và có thể cuộn tới Quay lại thao tác. Đây là kiểm tra tách biệt, không thay thế các ca thời gian thực. Bản review độc lập giải mã đủ 126 ảnh, đi được tới mục 63, bản đối chiếu trước/sau giải mã đủ 27 ảnh của 9 nhóm.

## Chi phí và lint

| Vite production · gzip kB | Trước | Sau |
|---|---:|---:|
| CSS | 15,85 | 16,05 |
| JS khởi động | 140,70 | 141,08 |
| Lake | 371,75 | 371,94 |

Cảnh báo Lake trên 500 kB trước nén còn tồn tại. Không thêm tài nguyên game. Thời gian SwiftShader là chẩn đoán trên Cloud, không đo ngân sách GPU thật.

Trích cây main db77a5c ra thư mục tạm, dùng cùng dependency chạy ESLint toàn kho. FAIL 480 lỗi trong 29 tệp, gồm 470 no-undef, 6 unused vars, 3 irregular whitespace và 1 no-useless-escape. Bỏ khỏi lint đúng bảy snapshot không bảo trì, gồm concepts/shared/{art,game,review}.js, trình đóng gói HTML một lần concepts/measurements/offline.mjs và soft-glass/{icons,prototype,review}.js. Giữ các script đo và tái hiện trong lint, khai báo môi trường Node và trang trình duyệt cùng các global chỉ đọc do từng nhóm harness cung cấp. Giữ rule, mã nguồn, tài liệu gốc và workflow CI.

## Responsive và bằng chứng thực nghiệm

Đo trên Chromium 156 WebGL 2 phần mềm ở 1920 × 1080, 1366 × 768, 1335 × 807, 1280 × 720, 1024 × 768, 844 × 390, 667 × 375, 390 × 844. Với mỗi viewport kiểm Túi đồ Hạt xà lách, mô tả dài Hạt cà chua, Pause, Đồ họa, Điều khiển, Thời tiết, Kệ, Creative, Hỗ trợ hạt giống. Dùng dữ liệu đầu game 100 xu, ba loại hạt và phân bón mỗi loại 6. Dùng dữ liệu đủ điều kiện cho Hỗ trợ và nhận đúng 3 hạt. Trên đất trống, xem với toolHelp bật và tắt giữ tay, luống và hạt. Xới tăng revision 0 → 1. Chọn hạt chuyển sang Túi hạt khi HUD cập nhật, không gieo, còn 6.

[72 tổ hợp](responsive.json) có 752 lượt đo nút, input, select và cả liên kết ở Thời tiết. Kiểm tràn control, chiều rộng bảng và các vùng nội dung, kích thước hai cạnh, scrollHeight của dialog, vị trí thanh tiêu đề và chân khi cuộn vùng con, khả năng nhận pointer của các nút HUD. 18 lượt có nội dung cuộn trong vùng được dò. Không ghi nhận vi phạm ở các phép kiểm này. Đối chiếu ảnh giúp phát hiện thêm liên kết Quyền riêng tư bị khuất ở mép, đã xếp chung hàng và chụp lại 16. Ở 1366 × 768, Túi 902 × 532, Pause 496 × 538, Settings 964 × 548. Không suy diễn an toàn với mọi font, safe area vật lý, trình duyệt hoặc toàn bộ trạng thái game. Giữ riêng [stress D134](stress.json).

## Kiểm thử D108 · stable24

- A/B kiểm tra mốc SHA và PR, tái hiện UI-01 trên dist, xác minh lint ở main. Kiểm tra hồi quy trước sửa chức năng xem và lệnh trên luống phát hiện lỗi. Sau sửa 24/24 test trong lượt unit tập trung.
- C T1/P0. Lint, typecheck, selector 83/83, collection 113 ID trong 21 tệp. 28 tệp unit PASS 562/562, gồm phạm vi cũ, ba ca mới và phụ thuộc bổ sung. Ba lượt mới độc lập `--suite tests/browser/inventory.spec.ts --name "UI-01 Pause" --fresh` tại 667 × 375 PASS 55,517 / 70,003 / 62,441 giây. UI-01 desktop 1366 × 768 PASS 74,381 giây, UI-02 PASS 3,122 giây. Đo thời gian thân ca riêng với chi phí CLI. Sau đó chỉ sửa thêm CSS Thời tiết, kiểm lại nhóm này trên dist và lập lại kế hoạch D.
- D T2 Extended/P1. Lệnh `npm run test:plan` và `npm run test:changed` cùng cờ dưới đây. 113 ID, kế hoạch Cloud 28 lượt mới, 0 tái dùng, còn 91 nghĩa vụ máy thật gồm ca thăm dò trùng. PB05A 79 ca có số liệu 1.458 s, D107 23 ca có số liệu 873 s, ước lượng kế hoạch 15–30 phút. Các con số này là dự báo.

```text
--session stable24 --task fix --base c5f754e8597c6db54949db4c05364bdf5a8d39f9 --scope ui,inventory,input,save --perf P1 --route inventory --conditions stable24 --workers 1
```

[Chi tiết 28 ca theo lượt](browser.md). Chromium 156.0.8078.79, SwiftShader, một worker. Ca UI-01 không đổi thời hạn, vẫn theo dõi focus và snapshot. Các phép kiểm HUD, cài đặt và các lượt chơi từ save nặng dùng cấu hình Low hiện có trong trình duyệt thử. Không sửa giá trị mặc định của game.

1. D lần đầu mất 1.164,14 s, 10 PASS, 18 FAIL. Typecheck, lint, 83 kiểm tra strategy, build và 27 tệp unit 505/505 PASS. Cùng mã game sau sửa CSS, hands 57/57 được kiểm riêng, tổng 562/562. Không chạy T3.
2. Delta 1 mất 887,81 s, 15 PASS mới, 4 PASS tái dùng, 9 FAIL gồm 6 lỗi giữ từ D. Đã sửa kỳ vọng canvas sai ở nhánh cá chờ. Khi phục hồi v5 kiểm cá xuất hiện trước menu và chưa có canvas. Nhánh chơi đợi handoff thực rồi kiểm canvas. Dùng phím tắt Pause và Túi sau khi kiểm nút, giữ các đối chiếu backup, revision và vật phẩm. Mở đúng nhóm Điều khiển khi dữ liệu cài đặt hỏng. Đo biên HUD, chồng lấn và renderer chung một lần, giữ kiểm tra hai khung hình. Kiểm tra trực quan mẫu 16 phát hiện liên kết xuống dòng bị khuất, đã kiểm lại sau căn hàng.
3. Delta 2 kiểm lại hai tệp spec sau khi tách bước đọc IndexedDB sang trang quan sát cùng nguồn cho Chơi mới và nhập lại. Lần trước ảnh đã thấy 100 xu nhưng polling trên trang đang render hết 10 s. Ở hành trình v5 ba lần vào world đã hết 120 s tại HUD thứ ba. Dành thêm 60 s mỗi lần vào lại world cho ba ca lưu nhiều lần khởi động, giữ giới hạn thao tác. Ca đo biên WebGL 2 riêng dùng 120 s và kiểm canvas sau khi đã có khung hình, do khoảng cách khung hình 14,6 s ngay khi khởi tạo và hai lần đo ảnh trước mất 66 và 74 s. UI-01 không dùng điều chỉnh này. Cả hai delta đều dùng build và 27 receipt unit hợp lệ. Mỗi khi sửa tệp spec, các ca thuộc tệp được chọn lại theo D108. Không retry tự động.

## Sáu FAIL cần đối chứng

Giữ FAIL thực tế của lần D đầu. D108 yêu cầu chạy lại sáu ca trên máy thật dù đã chạy thăm dò trên Cloud. Không dùng kết quả khác để đổi trạng thái của chúng. Không gặp BLOCKED_ENVIRONMENT trong lượt này.

- PB-02 hết 60 s khi chờ ma trận góc nhìn đầu ở Nhà gỗ. P08 và PA-01 hết hạn khi Playwright bấm Đặt lại góc nhìn. Cả ba dừng trong porch trước phần thu hoạch, câu và di chuyển cần kiểm. Chưa kết luận nguyên nhân chỉ từ phần mềm kết xuất.
- Loading chờ nút Bỏ qua 10 s, trace ghi khoảng cách rAF 12,6 s. Ca VA-08C mất context đã khôi phục canvas, footer và H17, sau đó hết hạn tại Đặt lại góc nhìn. VA-08C touch ghi H17 hoàn tất 22,71 s, ba touchstart khoảng 33,04 s, trễ sau khi nút đã biến mất. Phải đối chứng trên trình duyệt đủ nhanh và thiết bị cảm ứng thật.
- Hai ca P10 đi bộ với toolHelp bật và tắt thuộc nhóm walk chưa có kết quả tự động trên phần cứng. Kiểm tra trực tiếp bằng bước mô phỏng có điều khiển và unit được ghi riêng ở trên. Không đổi các ca chưa chạy thành PASS.

## Kết quả và điểm dừng

Delta 2 mất 1.088,69 s, 18 PASS mới và 4 PASS tái dùng trên 28 ca. 6 FAIL cũ, 0 BLOCKED_ENVIRONMENT, 85 ID chưa chạy do cần phần cứng. Exit 1, checkpoint còn mở. 13/13 ca integrity có PASS. Hai kích thước HUD WebGL và thử nghiệm Settings với localStorage hỏng đều PASS. Cùng bản game cuối `425331b` qua D và hai delta, UI-01 667 × 375 đạt liên tiếp 45,6 / 47,6 / 42,3 s, 1366 × 768 đạt 61,6 / 65,0 / 78,7 s. UI-02 đạt 2,1 / 2,4 / 2,6 s. Phiên bản gồm chỉnh sửa test là `169c675`.

**Development Acceptance · PARTIAL.** Chờ chủ dự án review runtime và sáu lỗi thăm dò. Còn rủi ro khởi động chậm, hành trình thực trên GPU và touch. Giữ Draft PR #24. Không đề xuất merge, không mở 10.1A hay 10.2.

**Release Acceptance · PARTIAL.** GPU, độ mượt và thiết bị thật UNVERIFIED. [Queue stable24](hardware-stable24.json) đã kiểm hash nguồn, gồm 91 ID (85 chưa chạy cộng sáu ca cần đối chứng, 12 ưu tiên) và P1 Inventory 1 × 30 s. Giữ kết quả cũ cùng queue D134 riêng theo revision, không dùng PASS từ mốc khác để đóng gate. Trên Windows với GPU đã xác minh ở Phase 11 dùng lệnh dưới đây. Kiểm tay nhập số, bàn phím ảo, touch thật, safe area, xoay màn, OS giảm chuyển động và các lớp hoạt ảnh, phản hồi ngay sau Resume, khởi động, chữ lớn, tương phản trong mưa/tối và chi phí blur.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.1/refinement/hardware-stable24.json test-results/hardware-stable24.json
npm run test:hardware -- --queue test-results/hardware-stable24.json --workers 1
```

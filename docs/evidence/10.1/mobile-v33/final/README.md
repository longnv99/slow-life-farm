# PR #25 · Mobile V3.3 A · Kiểm tra cuối

> Cập nhật sau nghiệm thu · Chủ dự án đã duyệt và merge [PR #25](https://github.com/longnv99/slow-life-farm/pull/25) tại `07e4f9b`. Các nhận xét về Draft bên dưới ghi lại thời điểm kiểm trước merge. Kết quả và hàng đợi gốc được giữ nguyên.

[Ảnh trước và sau, 13 mẫu A và ảnh game](review.html) · [Bảng 116 ca](browser.md) · [Đối chứng PB-02 và P08](comparison.md) · [Hàng đợi](hardware-mv33final.json) · [Phase 11](../../../../../phases/11-qa.md)

**Đủ bằng chứng để review giao diện. Giữ Draft.** Development Acceptance và Release Acceptance đều **PARTIAL**. Hai ca FAIL trên cả main và PR, các ca chưa chạy cùng P1 vẫn mở. Không bỏ gate theo D85, D108 và D135. Chuyển lịch máy thật sang Phase 11 theo yêu cầu của chủ dự án không cấp quyền merge hay mở Phase 11.

## Lỗi và cách sửa

Ở bản đã review, truy vấn chiều rộng ≤620 px áp bố cục dọc cho màn hình ngang. Công thức nửa chiều cao trừ lề trên và 114 px chỉ còn 42 px trên màn 320 px và 24,5 px trên màn 285 px. Tiêu đề cùng hàng nút cần 88 px trước khi tính viền. Khung con cao 4 px toàn đệm. Khi mở hạt, Chạy bị đẩy lên Tạm dừng. Menu che logo, Túi đồ chỉ hiện một phần danh sách.

- Màn hình ngang nhỏ đặt thao tác dưới HUD bên trái. Chi tiết nằm giữa cần di chuyển và tâm ngắm, chỉ nội dung cuộn. Nút đóng có vùng 44 × 44, hình tròn 20 px cách hai mép 6 px. Xem cây, Nhổ cây và Quay lại dùng biểu tượng, giữ nhãn tiếng Việt và bước xác nhận. Đã chọn Giữ cây và mở lại thẻ.
- Giữ góc dưới cho cả hai tay. Trên màn hình rất thấp, cụm nút xếp hai hàng. Dải hạt cuộn ngang khi cần. Tách logo và menu, trả Túi đồ về hai cột khi nằm ngang. Tiêu đề và hàng thao tác cố định, danh sách và chi tiết có vùng cuộn riêng.
- Lượt quét đầu phát hiện thêm nhãn hạt đè tâm ngắm khi lề dưới 34 px và chiều cao 285 px. Ở 844 × 320 với lề hai bên 54 px, Ẩn giao diện chạm vùng Đóng thao tác. Đã đưa nhãn lên trên tâm ở chiều cao ≤320 px và dành hai hàng cho Tiện ích khi mở. [Đo lại 27 trường hợp](geometry-recheck.jsonl) không còn giao nhau, không cắt hàng nút.
- Giữ nguyên hình ảnh Cozy Soft Glass, bộ icon và cách chơi. Ở 926 × 345, bề rộng bề mặt hotbar, hạt, tiện ích và hàng mở rộng lần lượt là 272, 404, 182 và 138 px, gồm viền và phần nền vẽ thêm. Bước chạm 44 px theo UI-01. Không đổi ngưỡng walk, điều kiện nhận thưởng, save, renderer, camera hay thời tiết.

## Bằng chứng theo phiên bản

| Mốc | Môi trường và dữ liệu |
|---|---|
| [aa1285d](https://github.com/longnv99/slow-life-farm/commit/aa1285d3928a92305d20eb9d16eb3292470c9fc1) | Mốc đã duyệt. [66 phép đo](geometry-before.jsonl) và [ảnh trước](before/). |
| [c338c19](https://github.com/longnv99/slow-life-farm/commit/c338c1983150545bd551289651703e6bae187780) | [281 phép đo](geometry-after.jsonl), [nhật ký thao tác](interactions.txt), [ảnh sửa lần đầu](after/). Các phát hiện còn lại ở nhãn hạt và Tiện ích được giữ nguyên trong dữ liệu thô. |
| [0a47674](https://github.com/longnv99/slow-life-farm/commit/0a47674a9e5c23f6af1825d2e5319bb6936a1647) | Bản kiểm bước D. Đổi vị trí nhãn hạt và thẻ khi mở Tiện ích, bổ sung ca hồi quy vùng an toàn. [Đo lại](geometry-recheck.jsonl) trên cả ba trạng thái. |
| [a4fa9a3](https://github.com/longnv99/slow-life-farm/commit/a4fa9a367133cfa17d689bfe52744c2a74cc7c47) | main và merge-base. [Quan sát từng frame của hai ca lỗi](observations.json). |

Ngày 22/12/2026. Game production trên Linux Cloud, Chromium 156.0.8078.79, WebGL2 ANGLE Vulkan SwiftShader. Ảnh chụp và đo UI dùng V2 Low, cảm ứng Chromium giả lập hoặc chuột desktop, điều khiển WASD qua game. Từng ca tự động dùng cấu hình của spec. Không dùng ảnh mẫu thay runtime. Phiên bản, viewport và trạng thái của ảnh xem trong gallery hoặc dòng có trường `pic`. Các ảnh mẫu 2× lấy từ [bộ A](../target/). Ánh sáng, số tiền, cây, vị trí và giờ phụ thuộc bản lưu. 13 cặp khớp hướng hình ảnh, có khác biệt chủ đích về kích thước vùng chạm, biểu tượng thay chữ trên thẻ và đường viền focus.

### Ma trận CSS px

| Nhóm | Kích thước | Kiểm tra |
|---|---|---|
| Ngang nhỏ | 568 × 320, 600 × 285, 620 × 320, 621 × 320, 640 × 320, 667 × 285, 667 × 375 | Thao tác, chi tiết, hạt, Túi đồ, Tạm dừng. Đi qua 620/621 và xoay khi đang mở. |
| Ngang | 740 × 360, 812 × 375, 844 × 320, 844 × 390, 896 × 414, 926 × 345, 932 × 430 | Chi tiết, hạt, Túi đồ và Tạm dừng. Đối chiếu 13 mẫu tại 926 × 345. |
| Dọc | 320 × 568, 375 × 667, 390 × 844, 430 × 932 | Các khung chính, chiều cao nội dung và các vùng cuộn. |
| Tablet | 768 × 1024, 1024 × 768 | Hai hướng cảm ứng, cùng bốn trạng thái chính. |
| Desktop | 1366 × 768, 1920 × 1080 | Chuột, menu chính, Tạm dừng, đóng và mở lại Túi đồ, không dùng compact. |

Trên nhóm ưu tiên còn kiểm menu chính, các nhóm Cài đặt, Nhật ký, thời tiết Đà Lạt và Creative, hộp xác nhận. Dùng viewport thay đổi chiều cao để mô phỏng toolbar và CSS giả lập hai bên 44 hoặc 54 px, trên 8 px, dưới 21 hoặc 34 px. Giữ cơ chế visualViewport hiện có. Chưa kiểm toolbar thật, zoom và notch thật.

| Khung | Cao thẻ trước → sau (px) | Vùng nội dung trước → sau (px) |
|---|---|---|
| 568 × 320 | 42 → 156,4 | 4 → 66,4 |
| 600 × 285 | 24,5 → 155,5 | 4 → 65,5 |
| 620 × 320 | 42 → 156,4 | 4 → 66,4 |
| 621 × 320 | 156,4 → 156,4 | 66,4 → 66,4 |
| 926 × 345 | 160 → 160 | 70 → 70 |

Với lề 54 px hai bên, 8 px trên, 34 px dưới, vùng nội dung vẫn cao 92 px ở 568 × 320 và 57 px ở 600 × 285. Đã thử cuộn hết nội dung, phần đầu và chân cố định. Ở 844 × 320 khi mở tiện ích, mép trên thẻ dịch từ 83,2 tới 98 px, dưới đáy nav 96 px. Ở 600 × 285, nhãn hạt kết thúc tại y = 130,5 px, phía trên tâm ngắm. Hình expanded-fixed và fixed-safe trong thư mục after thuộc bản 0a47674. Các ảnh còn lại trong after thuộc c338c19. Không chụp được đúng khung hình đang chồng nút Tiện ích trước sửa. Bằng chứng trước sửa của trạng thái này là tọa độ swap-actions và phép thử giao điểm.

Dữ liệu JSONL dùng `screen` theo chiều rộng, cao. `safe` theo trái, phải, trên, dưới. `bars` lấy từ getBoundingClientRect theo x, y, rộng, cao, tiếp theo là phần tràn ngang và dọc. `extra` là các hình chữ nhật trong thẻ. `min` là cạnh ngắn nhất của mục tương tác được đo. `issues` ghi cả cảnh báo. `outer-scroll` ở menu chính do hoa trang trí tuyệt đối vượt mép hộp `overflow:visible` theo entrance.css. Không có cuộn trang hay nút ra ngoài. Các viền vẽ thêm của nav, footer, huy hiệu icon và vạch trên thanh căng dây không phải vùng chạm. Danh sách dài có thể cuộn bên trong khung. Thứ tự các hộp đo lại bắt đầu từ bảng đang xét, cần di chuyển, cụm hành động, hotbar, header, nav, tâm ngắm và nhãn nếu đang chọn hạt.

### Thao tác

- Di chuyển khi chọn công cụ và giữ hành động, đổi nhanh công cụ rồi về Bàn tay. Quan sát pointerup, pointercancel, lostpointercapture. Đã đổi bên cần đi, ẩn và hiện HUD, bật tắt tiện ích, vào lại menu, qua năm nhóm Cài đặt. Không thấy lỗi trang hoặc vòng ResizeObserver trong lượt này.
- Chọn lần lượt 9 ô. [Danh mục game](../../../../../src/farm/config.ts) có 8 giống và một ô phân bón, không có giống thứ chín. Kích thước và vị trí tương đối của chín ô giữ nguyên. Đây là kiểm truy cập, không khẳng định có hạt để gieo cho ô số lượng 0.
- Quăng, hủy, quăng lại, tạm dừng khi chờ, tiếp tục, cá cắn, giật cần, giữ và thả để điều chỉnh dây, giữ cá. Nhật ký IndexedDB của cá chép đổi từ 2 lần bắt và 1 giữ sang 3 và 2, tồn kho từ 1 lên 2, pendingCatch về null. Không thấy toast che hộp nhận cá. Thao tác này không thay kết quả P08 hay PB-02.

## Kiểm thử tự động và chi phí

| Bước | Kết quả |
|---|---|
| A · main → aa1285d | T2 Extended và P1 garden. Ban đầu 4 ca mới, 26 có thể dùng lại trước khi đổi CSS. Đối chứng hai ca chạy riêng, 1 worker mỗi lần, [giữ log và phép tính](comparison.md). |
| C · UI-04 mới | Lần đầu hết hạn lúc Playwright chờ click Tiện ích trong khâu chuẩn bị. Chuyển sang hàm touch của UI-04 hiện có, kiểm điểm chạm bằng elementFromPoint. Hai lượt sau, trước và sau bổ sung vùng an toàn, đều đạt assertion Playwright. Chế độ diagnostic chỉ dùng chẩn đoán, runner ghi UNVERIFIED ở C. |
| D · 0a47674 | T2 Extended, P1 garden, 31 Chromium mới theo plan, 0 tái sử dụng. Ước lượng D107 là 873 giây cho 23 ca có đối chiếu, PB05A là 1.458 giây theo lịch sử. Thực tế toàn D mất 1.889,37 giây. |
| Static, typecheck, lint, Vite | PASS |
| Selector, unit | PASS 84/84 và 424/424, 23 file unit |
| Chromium | 30 ca thực thi trong số 31 dự kiến do runner dừng nhóm walk sau hai lỗi. 28 PASS · 2 FAIL · 44 BLOCKED_ENVIRONMENT · 42 DEFERRED_HARDWARE · 0 UNVERIFIED. Mã thoát 1. Không coi danh sách plan là PASS. |
| UI-04 | PASS cả ca hồi quy mới và ca chín ô. Kiểm khung, vùng chạm, clip, điểm bấm, nội dung tối thiểu 40 px, xoay và lề an toàn. |
| P1 garden | DEFERRED_HARDWARE. Không đo FPS đại diện trên SwiftShader. |

```sh
npm run test:targeted -- --session mv33final --suite tests/browser/inventory.spec.ts --name "UI-04 small landscape" --workers 1 --diagnostic
npm run test:plan -- --session mv33final --base a4fa9a3 --task fix --scope ui,inventory,fishing,farm,environment --route garden --workers 1
npm run test:changed -- --session mv33final --base a4fa9a3 --task fix --scope ui,inventory,fishing,farm,environment --route garden --workers 1
npm run test:report -- --session mv33final
```

Chi phí tới hết D theo test:report là 2.501,33 giây cho 4 lượt trong cây làm việc này, gồm 3 lần C và 1 lần D. Chẩn đoán riêng ở hai cây Git khác được ghi trong comparison.md.

Lượt thủ công production trên c338c19 chạy nối tiếp, 09:55:20–10:30:49 UTC. Nhóm menu 201 giây, HUD 952, luống 560, câu cá 370, desktop 46. Dùng ngữ cảnh riêng và bản lưu thử. Các lượt thủ công, chẩn đoán và gate D có mục tiêu khác nhau.

| Bundle gzip (kB) | aa1285d | 0a47674 | Thay đổi |
|---|---:|---:|---:|
| CSS | 22,99 | 23,34 | +0,35 |
| JS chính | 142,72 | 142,72 | 0,00 |
| Lake | 371,94 | 371,94 | 0,00 |

Theo Vite production, CSS chưa nén tăng từ 115,87 lên 118,54 kB. So với aa1285d chỉ CSS thay đổi trong src. Không thêm thư viện, asset runtime, listener, observer hay đọc layout mỗi frame. Ảnh WebP chỉ ở docs. Chưa xác minh FPS, độ ổn định dài hạn hoặc hiệu năng GPU thật.

## Vấn đề mở và Phase 11

- **FAIL** PB-02 và P08 dừng ở walk:174 trong 12 giây trên aa1285d và main. D tái hiện trên 0a47674. Cùng trần 5 bước mỗi khung, 30–35 tick quan sát được trong các lần chẩn đoán không đủ đi tới đích. Chưa có bằng chứng timeout riêng của PR. Phần chuột sau điểm dừng vẫn **UNVERIFIED**.
- **BLOCKED_ENVIRONMENT** chỉ áp dụng cho các ca chưa chạy được runner xác định sau hai mẫu walk và đối chứng W. **DEFERRED_HARDWARE** cho các ca yêu cầu timing hoặc phần cứng và phép đo P1. Kiểm tiếp [chi tiết từng ca](browser.md). Không thay đổi hai test lỗi hoặc điều kiện gameplay.
- **Hàng đợi** 91 ca, 8 ưu tiên. Đối chiếu được 74/74 mục từ mv33plot và 8/8 ưu tiên cũ vẫn được ưu tiên. Giữ cả tệp cũ và mới nguyên vẹn. Không cộng chồng hai danh sách hoặc suy PASS máy thật từ kết quả Cloud.
- Chủ dự án hoặc QA chạy trên Windows có GPU thật, ưu tiên Iris Xe, lưu build, GPU, kênh, phiên bản, Hz và DPR. Kiểm Chrome và Edge độc lập, P1 garden với Chromium đủ điều kiện. Thử iPhone Safari và Android Chrome, toolbar, safe area, đa chạm, mất capture, chữ 200%, đọc màn hình, ổn định và pin. Xem checklist Phase 11. Chưa xác minh chính sách bảo vệ nhánh trên GitHub.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.1/mobile-v33/final/hardware-mv33final.json test-results/hardware-mv33final.json
npm run test:hardware -- --queue test-results/hardware-mv33final.json --workers 1
```

# 10.1A · Tinh chỉnh cuối và hồi quy

[PR #26](https://github.com/longnv99/slow-life-farm/pull/26) · [D137](../../../DECISIONS.md#d137) · [Phạm vi](../../../../phases/10.1A-mouse-look.md) · [Hồ sơ gốc](../README.md)

**Development Acceptance · PARTIAL. Release Acceptance · PARTIAL.** Chủ dự án đã chấp nhận hướng điều khiển. Giữ nhánh `phase/10.1a-desktop-mouse-look` và Draft #26, không chuyển 10.2. Quyết định merge vẫn ở chủ dự án. Kết quả dưới đây gắn với mã `e16035b4d37c2d4935edd94bb196a7dfe46e025b` sau mốc review `4ef29b425d9b9216c227183c708081c70f7ce1d9`. Base `07e4f9bdf5d1416f3fd466682801395dcf4f533e`.

- [Nguyên nhân, test đỏ và xanh, vòng đời, lệnh và giữ](input.md). Hai lỗi review có test tái hiện trước sửa. Kiểm thêm nhấp lại sau Esc khi trình duyệt đã nhả nhưng sự kiện chưa tới. Kéo vẫn mặc định. Chỉ nhấp chủ động mới xin quyền. Giữ các ngưỡng kéo và quét, độ nhạy, chuyển động, giảm rung, quyền focus và cách kiểm giao dịch.
- [Tám lỗi cũ và các kết quả mới](regression.md) · [Ma trận D](matrix.md) · [Trace chẩn đoán](trace.json). Đối chiếu từng ID với [D gốc](../matrix.md). Không xóa lịch sử, không chuyển timeout thành lỗi môi trường.
- [Cài đặt, lời nhắc HUD và khung nhỏ](layout.md) · [Bundle, chi phí và P1](performance.md) · [Đối chiếu ID máy thật](hardware.md).

## D108 · Một phiên look101a

Plan delta đầu phiên đọc lại checkpoint còn mở. C dùng test mới giới hạn theo tên, sau đó chạy một lần cho mỗi chẩn đoán browser. D tính lại trên toàn diff so với main, gồm input, shell, settings, tải cảnh, lưu, câu và farm. Chỉ thay test mới trong controls, không sửa ngưỡng, spec trình duyệt, cách đi bộ hay cơ chế tick. Quan sát tạm của C đã được tháo trước D. Không tự retry.

```sh
npm run test:plan -- --mode delta --session look101a --workers 1
npm run test:delta -- --session look101a --workers 1 --reason 'Verify final late-grant ownership, click transitions, immediate Escape re-entry and hint clearance on the cumulative diff after the targeted reproductions'
npm run test:report -- --session look101a
```

**D · T2 Extended + P1 porch.** Cloud Linux x64, Chromium 156.0.8078.79, WebGL2 ANGLE Vulkan SwiftShader, 1 worker. Cần 121 ID, dự kiến chạy 34, tái dùng 0. Nhóm 93 cần phần cứng có 6 ca thăm dò giao nhau với 34. Mục tiêu 15–30 phút và 1–3 phút. PB-05A khớp 79 ca với 1.458 s, D107 khớp 23 với 873 s. Không ngoại suy phần thiếu.

| Mốc | Unit | Chromium PASS | FAIL | DEFERRED_HARDWARE | Giây D | Exit |
|---|---:|---:|---:|---:|---:|---:|
| 7771c2a · run-YiXDd5 | 456/456 | 26 | 8 | 87 | 3.501,68 | 1 |
| e16035b · run-ahI6dP | 518/518 | 10 | 24 | 87 | 4.582,27 | 1 |

**NEEDS FIXES.** Hai lỗi đã tái hiện đều qua regression unit sau sửa. Chưa xác nhận lỗi input nghiêm trọng mới hoặc thưởng trùng. D có 24 timeout, gồm 8 FAIL cũ và 16 ca từng đạt, trong đó cả ba ca UI-01A. Chưa đủ bằng chứng để xác nhận đường khóa, đổi UI và giao dịch trên bản cuối. Đề nghị giữ Draft và kiểm các điểm này trước khi xét merge. Không hạ điều kiện nghiệm thu. D có 0 BLOCKED_ENVIRONMENT, 0 UNVERIFIED và 0 CACHED_PASS.

Static, strategy 85/85, typecheck, lint, Vitest 23 tệp và production build đều PASS. Test report theo phiên có thêm lượt targeted, số trong bảng chỉ đếm ID của đúng lần D. Sau D chỉ cập nhật hồ sơ. E chạy plan delta, test:delta với lý do ghi bằng chứng và test:report cùng phiên. Kiểm tài liệu không cấp PASS lại cho browser.

## Kiểm Pointer Lock theo tầng

**Chromium native qua Playwright.** Không giả API trong P13 native. Lượt C có quan sát chỉ đọc `run-EP10C0` đã hoàn thành các assertion của spec, runner giữ UNVERIFIED, exit 2 vì là diagnostic. Xem mục UI-01A trong [trace](trace.json). Thời gian sau đây tính bằng ms trên trang.

```sh
npm run test:targeted -- --session look101a --workers 1 --suite tests/browser/controls.spec.ts --name 'P13 native' --diagnostic --reason 'Measure native act serial on lock and next click, W input delivery and frame progress with the same read-only D107 observer'
```

| Mốc | Quan sát |
|---|---|
| 40.990–40.997 | Down trên canvas và up, press 0, hàng đợi rỗng. |
| 67.009–72.977 | Đã khóa, 80 px sang phải cho yaw −0,24 rad. Click sau có đúng một act, press 1. Snapshot click đọc lại cùng serial. aimId trống, hiện phản hồi Hướng tâm. Chứng minh phát lệnh, chưa chứng minh giao dịch trên đích thật. |
| 101.593–130.209 | Shift+W, A rồi D kết hợp xoay. Tại 110.789, X 0,009 và Z −0,036 m. Nhả A ở Z −0,682 m, yaw −0,48 rad. |
| 141.299 và cuối | Esc đã trả chuột, không mở Pause, hết phím. Tick cuối 140, X 0,496 và Z −1,751 m, yaw −0,30 rad. |

**D trên cùng mã.** Cả ba ca từng đạt ở D cũ nay FAIL. P13 native quá 10 s khi đợi đọc khóa sau click đầu. Ca fullscreen quá 180 s khi click nút, chưa tới Túi. Ca mô phỏng đã thấy denied nhưng quá 180 s khi đọc yaw sau kéo. C không thay được kết quả D. Nhả quyền khi mở Túi, không tự khóa sau khi đóng, không nhận delta lúc UI giữ focus có bằng chứng unit và D cũ. Cần xác nhận lại trên đúng bản này.

**Mô phỏng.** Thiếu API, từ chối, cấp muộn và các tình huống đổi chủ dùng giả lập API và EventTarget. Phép kiểm tương tác world dùng simulation. Phép đo Settings trên DOM thật và thẻ HUD đại diện có phạm vi riêng. Xem [ma trận input](input.md) về giới hạn của API void chỉ báo sau 60 giây khi đã tháo scene. Không có timer xin lại.

**Ảnh và clip cũ còn dùng được.** [Cài đặt](../settings.webp) · [Xoay và di chuyển](../mouse-look.mp4) · [Túi và Kéo](../inventory.mp4) · [Câu](../fishing.mp4) · [Cách ghi và tốc độ phát](../README.md). Các clip minh họa trình tự thao tác và không xác nhận vị trí lời nhắc sau sửa. Giữ kết quả cũ kể cả clip câu UNVERIFIED.

## Điểm dừng và Phase 11

111 ID, 30 ưu tiên. Trong đó có đủ 98 ID và 14 ưu tiên trước review. Thêm 13 ID và nâng ưu tiên 3 ID đã có. Không cộng hai hàng đợi. Cả 24 FAIL và 87 DEFERRED_HARDWARE đều có trong hàng đợi mới.

[Hàng đợi của mã hiện tại](hardware-look101a.json) · [Cách chạy và đối chiếu từng ID](hardware.md). Tại checkout khớp với queue hiện tại, có thể dùng trực tiếp đầu ra của runner trên Windows.

```sh
npm run test:hardware -- --queue test-results/hardware-look101a.json --workers 1
```

Kiểm lại lỗi trên GPU thật cùng điều kiện và cùng ngưỡng, đối chứng main, lưu trace từ trước điểm dừng tới sau thao tác. Ưu tiên nguy cơ mất điều khiển, sai đích hoặc ghi thưởng hai lần. Kiểm Windows Iris Xe, Chrome và Edge, quyền OS, fullscreen và Esc, chuột thường và polling cao, laptop lai nhiều ngón, Safari iPhone và Chrome Android. Đo độ trễ, độ mượt, FPS và frame pacing. Giữ P1 porch và các nghĩa vụ cũ tới Phase 11 hoặc trước phát hành. Chưa chứng nhận thiết bị thật.

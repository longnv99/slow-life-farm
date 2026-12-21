# UI-00 · Biên bản audit trước thiết kế · PARTIAL

**Development Acceptance** · Theo [D129](../../DECISIONS.md#d129) và [10.0](../../../phases/10.0-audit.md), đã thực hiện phần khảo sát độc lập trên `phase/10.0-ui-ux-audit`, [PR #21](https://github.com/longnv99/slow-life-farm/pull/21). Base `57d690f`, lúc đầu `a2fef3e`, đồng bộ tới `a9a49a0` gồm bổ sung phạm vi steady. Cùng mã game. Giữ nguyên tài liệu ban đầu. Đề xuất chưa được duyệt. Dừng tại 10.0, chưa mở 10.1 hoặc triển khai Pointer Lock.

**Release Acceptance** · UI-00 vẫn PARTIAL. Có bằng chứng trước sửa, còn nhánh chỉ đọc mã, chưa kiểm đủ từng biến thể bằng hai kiểu nhập, chưa có playtest hoặc nghiệm thu phần cứng. Chẩn đoán không thay hồi quy hay cấp PASS cho game. Không có thay đổi giao dịch, schema, input, UI, dependency, pipeline hoặc triển khai.

|Yêu cầu|Bằng chứng|Kết quả và giới hạn|
|---|---|---|
|Kiểm kê, đường vào, ra, hủy, lỗi, focus, ID|[44 mục](screen-inventory.md) và [sơ đồ](navigation-flow.md)|Đã lập bản đồ. Focus tự nhiên và nhánh có ký hiệu M còn UNVERIFIED khi chạy|
|Vòng chơi và ma sát|[J01–14](user-journeys.md) và [số nhấn](friction-matrix.md)|Có mẫu cho cả 14, gồm các đoạn độc lập, fixture và thời gian tăng tốc. J11 chưa có bộ chọn preset trong game. J14 chỉ kiểm đổi trạng thái mạng. Thời gian người thật UNVERIFIED|
|Desktop, touch, bàn phím và 6 cỡ|[Điều khiển](desktop-controls.md), [che khuất](mobile-audit.md), [trợ năng](accessibility.md)|30 ảnh cùng năm tình huống, 53 ảnh bổ sung. Có mất focus, tràn chữ, đích nhỏ và giới hạn kéo. Không xác nhận chậm WASD từ chênh lệch nhỏ trong 24 tick|
|Một thay đổi Giảm rung|[Đối chứng OS, reload, cũ, H17, H06, H08 và Bite](motion.md)|Có tác động ngoài camera trên cả hai loại nhập. Biên độ gió, tay, uniform nước, FOV động bật, loa và motor còn thiếu|
|Đọc, lưu, phục hồi, cá chờ|[Bảng lỗi](navigation-flow.md) · [r1→r3](measurements/pending.json) · [r1→r4](measurements/recovery.json)|Không thấy nhân cá hay mất bản trong các mẫu. Chưa kiểm mọi migration, double submit, xung đột ghi, kill giữa chừng hoặc cache offline|
|Chờ khung, render và chi phí|[Đứng so với giữ W](performance.md)|Đếm React root commit, tách DOM và rAF. Không đo chi phí riêng từng component, GPU hay độ trễ vật lý|
|Bằng chứng và xử lý|[Review](review.html) · [mỹ thuật](visual-audit.md) · [20 vấn đề](issues.md) · [10.1–11](recommendations.md)|19 mục đã quan sát hoặc tính, UX18 giả thuyết. 5 lệnh có thể giảm là ước tính. Chưa sửa để so sau|

## A–E · D108

- **A** · Phiên `ui100audit`, base tích lũy `57d690f`, một worker. Plan ban đầu T0/P0, 0 mới, 0 dùng lại, không phân bổ browser hay GPU. Kiểm mã nguồn, guard, đường vào và AC UI-00. Không chạy lại 09.
- **B–C** · `npm run build` thành công, 464 ms theo Vite, cảnh báo chunk Lake. Bảy tệp dist khớp SHA-256 của [build đo](measurements/build.json). Chromium Linux 156.0.8078.79, Low, DPR 1, llvmpipe. Profile Playwright riêng, không dùng save cá nhân. Các công cụ đọc dist, dùng fixture thử, ép lỗi trong context thử. Chỉ live dùng thời gian vẽ thực của browser. Đồng hồ studio có thể tiến nhiều tick trước khi vẽ. Không trộn các số này.
- **Kiểm gói** · `node --check` cho tám công cụ. `node docs/evidence/10.0/check-review.mjs` kiểm trang qua HTTP loopback ở sáu cỡ, lọc mức và ảnh, tìm màn, phím, modal, số dòng và decode 83/83. Cloud chặn điều hướng file trực tiếp. So kênh RGBA với PNG phát hiện sai khác tối đa 4 khi mã hóa quality 55. Mã hóa lại quality 100, so kích thước và toàn bộ kênh trùng 83/83. 23 JSON đọc được. Không đưa tệp báo cáo vào dist.
- **D** · `npm run test:plan -- --session ui100audit --base 57d690f --workers 1` rồi `npm run test:changed -- --session ui100audit --base 57d690f --workers 1` trên toàn diff. T0/P0 static PASS 286 ms, một worker, 0 browser, 0 dùng lại, không đo P1–3. `git diff --check 57d690f` sạch, không đổi src, tests, scripts, package hoặc .github. 199 đường dẫn cục bộ trong tài liệu audit có đích tồn tại.
- **E** · `npm run test:report -- --session ui100audit` sau D ghi một lượt PASS tĩnh, không có hồi quy được chạy. Chỉ thêm kết quả vào biên bản. Plan delta không nhận cờ chọn của final. Khi dùng riêng `--mode delta --session ui100audit`, CLI báo thiếu snapshot hợp lệ. Theo D108 dùng lại plan toàn diff và test:changed cùng cờ như bước D. Chỉ dùng kết quả tĩnh cho gói tài liệu.

## Tái lập phần chẩn đoán

Chạy tuần tự từ gốc trong **bản sao kiểm thử** có dependency và Chromium của dự án. Các script ghi JSON cùng tên trong bản sao. Giữ bằng chứng gốc, không chạy đè bản đã lưu. Studio C dùng [fixture](../09.0/farm.json) và [công cụ lịch sử](../09.9/studio.mjs). Cờ C là tên thư mục kết quả của studio. steady tạo bản đồng hồ tạm trong test-results để bỏ thiết lập bắt buộc của fixture. Các tham số reason dưới đây chú thích thay đổi cách thử. Không phải lệnh test:changed.

```bash
mkdir -p test-results/ui100
npm run build
d=docs/evidence/10.0
node "$d/live.mjs"
node "$d/survey.mjs" C desk touch pending
node "$d/survey.mjs" C garden animals lake phone
node "$d/survey.mjs" C kitchen home --reason 'Tách bếp khỏi tuyến ghế và trang trí'
node "$d/survey.mjs" C first
node "$d/live.mjs" motion --reason 'Đo khi W thực sự làm thay đổi vị trí ngoài hiên'
node "$d/recovery.mjs" C
node "$d/recovery.mjs" C faults --reason 'Dùng context chung cho hai thẻ và tách fixture lỗi'
node "$d/input.mjs" C
node "$d/input.mjs" C layout --reason 'Dùng tên lệnh CDP setSafeAreaInsetsOverride'
node "$d/steady.mjs" C
node "$d/pair.mjs" C
node "$d/measure.mjs"
node "$d/check-review.mjs"
```

Ảnh gốc ở `test-results/ui100/<tên>.png`, tạo WebP bằng `convert "$png" -define webp:lossless=true -quality 100 "$webp"`. Chỉ lấy ảnh có tên trong [gallery](screenshots/). Hash build nằm ở `test-results/va099/C/build.json`. Xem cả trường lỗi trong JSON, không dùng exit code của probe để kết luận game đạt.

**Lượt không trọn** · [Từ ghế](measurements/home-first.json) chưa tới bếp sau 30 s, đổi đường qua cửa. [Recovery](measurements/recovery.json) tới r4 trước khi vướng context một trang, tách [hai thẻ](measurements/faults.json). [CDP](measurements/input.json) không có lệnh inset ban đầu, dùng [Override](measurements/layout.json). [H17 đầu](measurements/steady-first.json) chờ 30 s khi frame mới chưa tích đủ tick. Chỉ đo bổ sung desktop bằng `node "$d/steady.mjs" C desk --reason 'Bù số tick khởi tạo còn thiếu trước khi đọc H17'`. Giữ lượt touch gốc. Không tăng timeout hoặc giảm assertion. Bảng lệnh trên là cách tái lập với công cụ sau điều chỉnh.

## Mốc kiểm tiếp

Theo [D128](../09.9/tests.md), giữ riêng 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED, [122 ID](../09.9/hardware.json) gồm 33 ưu tiên và P2 cabin. D126 riêng 102 ID, 19 FAIL và 83 hoãn. Không chạy, gộp hoặc chuyển trạng thái. Không sinh hàng đợi ID mới cho audit tài liệu.

[Phase 11](../../../phases/11-qa.md#va09) đối chứng Iris Xe và máy yếu, phím đầu, Alt+Tab, PA-03a, ngón thật trên Android/iOS, bàn phím ảo, zoom, notch, audio/haptic, TalkBack/VoiceOver, stress và chơi lâu. Đo người mới tự tìm cửa, người quay lại tìm tài nguyên, điều khiển khi xoay, lỗi chọn và thời gian J01–14 trên cùng fixture. Giữ từng queue theo build. Không cần thử máy thật ở phiên này.

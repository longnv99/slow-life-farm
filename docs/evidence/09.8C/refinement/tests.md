# Kiểm chứng VA-08C theo D108

[Phòng duyệt](review.html) · [Chi phí](performance.md) · [Bằng chứng D125](../tests.md) · [D123](../../09.8B/refinement/failures.json)

## A đến C

- A dùng base 1256eb4, session refine98c, một worker. T2 Extended do scene, world, tay, chuyển động, camera, input, phiên, UI, audio. P2 cabin yêu cầu máy có GPU. Cloud chỉ có Chromium SwiftShader. Tách lượt so startup, kiểm hình, mô phỏng trình duyệt, nghiệm thu D và phần cứng.
- B và C cục bộ kiểm riêng handoff, chăn, freeze, Skip, OFF, các sự cố và thời gian. T1/P0 run-wQOICQ thực thi 135/135 unit xanh nhưng runner trả FAIL do fingerprint thay đổi. Mtime node_modules trùng lúc tạo .vite lần đầu, 02:50:19 UTC. Không có receipt dùng lại. Sau khi cache ổn định, run-wUm9nu đạt 135/135, 9,37 s. Typecheck riêng phát hiện thiếu tham số lost của useFirstFrame. Đã sửa ở 5e9a0da và typecheck lại thành công.
- Chromium chẩn đoán T1/P0 run-ZQEGop, 96,64 s, không cấp receipt. [Log](diagnostics.json) ghi hai FAIL. Desktop kết thúc ở 16.434 ms, timeout 10 s chờ alert trước khi thấy nút để inject mất context. Ảnh cây UI còn trạng thái mở khung cảnh. Touch có farm:loaded 543 ms, nút 18.283 ms, footer 25.663 ms, hết hạn trong touchscreen.tap. Không có click nút được ghi ở lượt này. 936cc5e đồng bộ desktop theo sự kiện webglcontextlost và gửi ba tap Playwright thành chuỗi không chờ từng vòng CDP. Thêm kiểm đếm ba touchstart isTrusted, vẫn đòi click thật và đúng HUD. Giữ deadline và các assertion cũ.
- Đường tải giữ điều kiện status trước khi nhả chunk, kiểm thêm dấu draw chính. LIFE-02 dùng lại cổng world và footer sau reload trước khi click nút thật. PA-01 đọc viewMatrix pass màn hình có sẵn từ trackScene trước khi dùng getter đồng bộ của WebGL. 1366 × 768 giữ nguyên kiểm bounds từng phần tử, kiểm frame và ảnh. Thêm marker thời gian cho cả sáu ca. Không tự đổi FAIL thành lỗi hạ tầng.
- [Snapshot phiên](safety.json) xác nhận v6, toàn bộ world và revision 17, không phát sinh ghi trước tick. [Snapshot clip](snapshots.json) tách mốc đầu vào và mốc giao quyền. [Các script và lệnh](README.md) dùng production với step thủ công, tách khỏi nghiệm thu. Tab ẩn và persisted trong probe là sự kiện mô phỏng. Giữ riêng thử nghiệm phần cứng.

```sh
npm run test:targeted -- --session refine98c --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/farm-session.test.ts --suite tests/unit/camera.test.ts --suite tests/unit/hands.test.ts
npm run test:targeted -- --session refine98c --workers 1 --suite tests/browser/loading.spec.ts --name VA-08C --diagnostic
```

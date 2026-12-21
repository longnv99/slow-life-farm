# D130 · Biên bản 10.1 vòng 1

**Development Acceptance** · Theo D85, chủ dự án giao riêng art direction và prototype. Nhánh `phase/10.1-cozy-design-concepts`, base 0ab52eb7763c126e5c59580754b8d80390b72c4b của [PR #21](https://github.com/longnv99/slow-life-farm/pull/21) đang mở khi bắt đầu. Checkout cũ ở 57d690f, sạch. Không ghi đè audit. Giao ba mẫu và [phòng duyệt](review.html). Chờ quyết định của chủ dự án.

**Release Acceptance** · **UI-01 PARTIAL**. Chưa triển khai trong cây UI game, chưa kiểm dữ liệu thật hoặc nghiệm thu phần cứng. [UI-00 PARTIAL](../../10.0/acceptance.md), 20 vấn đề, D126 và D128 giữ nguyên. Không chạy hay gộp hai queue cũ. Không có ID gameplay mới cho vòng này.

|Phần|Bằng chứng và kết luận cục bộ|
|---|---|
|Ba hướng × tám màn|[24 ảnh](comparison.md) và [thông số](art-direction.md). Có thêm ba kiểu thao tác trên cây, Mè, khay, thư viện, trạng thái save, cá và sổ. Chưa duyệt mỹ thuật.|
|Thành phần, tiếng Việt và trợ năng|[Đo](accessibility.md) 468 tổ hợp, min 44, sáu cỡ, chữ 200%, safe area giả lập 667, 3 cặp font và màu. PASS cho tập kiểm prototype.|
|U01–07, P08–10, F01/02/06/07/08, A07, I01–06, C11–13, H12–15, S04–06, UX20|[Luồng](measurements/flows.json), [mẫu bổ sung](measurements/states.json) và [gallery cuối](measurements/gallery.json). PASS các đường mô phỏng đã chạy. Không phải PASS ID gameplay.|
|Chi phí|[Kết quả](performance.md) và [nguồn](references.md). Không thêm runtime, dependency, schema, WebGL hay dịch vụ.|
|Đối chiếu|[20 phát hiện](ux-issue-mapping.md) và [trình tự thử](recommendations.md). Giữ UNVERIFIED thiết bị, playtest và hồi quy khi tích hợp.|

## D108 · ui101r1

A · T0/P0, base 0ab52eb, 1 worker, 0 browser phân bổ, 0 dùng lại, không tuyến thay đổi. B–C · `npm run build` exit 0 để lấy cảnh từ dist, cảnh báo chunk Lake >500 kB. Chỉ dùng Playwright chẩn đoán độc lập ngoài runner gameplay, không làm mới PASS cũ.

Các lần phát hiện trước khi hoàn thiện được giữ riêng. Bố cục đầu có 23 tổ hợp báo lỗi, bao gồm va chạm bảng hạt, chữ vòng tròn, tâm ở 200% và đo cả prompt đã ẩn. Có 404 favicon. Sau sửa đúng phạm vi kiểm lại 108 tổ hợp. Thay đổi tiếp ở điều khiển chung và lưới đồ, kiểm toàn bộ bộ mẫu cuối, 468 lượt qua. Luồng đầu không tìm thấy value dạng số trong dropdown. Sau sửa phát hiện Giữ bị khóa do khoảng chặn sau Cất. Tách khóa đúng lệnh. Kiểm lại cả hai nguồn nhập trên A/B/C, gallery và offline. Bổ sung tình huống và phím trả focus, kiểm riêng 51 trạng thái và hai bản gallery. Không tăng timeout hoặc bỏ assertion.

### Tái lập trên bản sao

Giữ nguyên evidence đã bàn giao. Từ gốc repo dùng cấu hình trình duyệt ở [Cloud](../../../CLOUD_DEVELOPMENT.md). Cần Node, Playwright và Chromium hiện có. Với ảnh nền cần build sản phẩm và đúng phiên bản [studio](../../09.9/studio.mjs). Các bước dưới ghi vào bản sao, không chạy song song.

```sh
mkdir -p test-results/ui101
d=docs/evidence/10.1/concepts
# Chỉ khi cần dựng lại nền
npm run build
node "$d/measurements/scenes.mjs" C
node "$d/measurements/targets.mjs" C
# Phục vụ docs/evidence như hướng dẫn trong README ở shell riêng
cd "$d"
python measurements/fonts.py
node measurements/contrast.mjs
node measurements/offline.mjs
node measurements/check.mjs --shots
node measurements/flows.mjs
node measurements/states.mjs
node measurements/perf.mjs
```

PNG nguồn trong test-results/ui101, chuyển WebP bằng ImageMagick quality 93 cho nền và 94 cho ảnh màn hình. Fontconfig kiểm glyph. Kiểm cú pháp node --check, Lightning CSS và html5lib riêng. Bản HTML đơn nhúng CSS, JS, ảnh, font và giấy phép, phát sinh bên ngoài repo để tránh nhân bản ảnh. Probe offline dùng trang rỗng setContent không kết nối mạng.

### Kết quả D và E

Trên e3249ea, chạy `npm run test:plan -- --session ui101r1 --base 0ab52eb --workers 1` rồi `npm run test:changed -- --session ui101r1 --base 0ab52eb --workers 1`. T0/P0 static PASS 138 ms, exit 0. `npm run test:report -- --session ui101r1` xác nhận một lượt tĩnh, 0 ca browser runner, 0 tái dùng, không queue mới. Kiểm riêng 120 tham chiếu tài liệu nội bộ, 32 WebP trong thư mục, 4 HTML, 5 CSS, JS/MJS và JSON. Không đổi src, public, tests, package, workflow hoặc hồ sơ cũ trong evidence. Bản bổ sung sau D chỉ ghi biên bản.

Plan E `--mode delta --session ui101r1` báo thiếu snapshot final hợp lệ sau T0. Theo D108 dùng lại cặp plan và changed trên base tích lũy, vẫn chỉ kiểm tĩnh. Không dùng lượt này thay thế số đo hay mở gate.

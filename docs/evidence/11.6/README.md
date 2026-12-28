# 11.6 · Typography & Multi-language

Nhánh `codex/phase-11-6-i18n`, base `f4c58a8`, phiên `mali116`. [Phạm vi](../../../phases/11.6-i18n.md) · [Manifest](manifest.json) · [Glyph](glyphs.json)

## Phạm vi và cách kiểm

- **TYPE-01** · Nguồn thiết kế Slow-Life-Mali-Preview.zip, SHA-256 `574293510ef740abfdca15d0eaf1dcb74931734ca4162f4e7061cfedffb54a17`. Đối chiếu menu, lưới chọn và Chung. Giữ nguyên logic vô hiệu Tiếp tục khi chưa có save, thanh cuộn của cài đặt và các mục nằm ngoài hình minh họa.
- **LANG-01** · [Hai hành trình](../../../tests/browser/i18n.spec.ts) chạy Chromium, desktop 1280 × 720 và cảm ứng giả lập 390 × 844. Thiết bị it-IT, kiểm English dự phòng, chọn lần lượt 11 tiếng, tên truy cập Chơi mới, font được tải, mã ngôn ngữ không chồng tên, biên nút menu, chiều ngang hàng Chung, cùng document, tải lại giữ Deutsch, đổi sang Thái qua Chung, Esc trả focus, Theo thiết bị xóa lựa chọn.
- **LANG-02** · [Unit](../../../tests/unit/i18n.test.ts) kiểm 895 mục mỗi bảng đích, tên vật phẩm, chuỗi động mẫu, ưu tiên thiết bị và vùng. So cmap WOFF2 với văn bản, nhãn chọn và tên riêng ở các trọng lượng yêu cầu bằng fontTools. Cmap không kiểm vị trí dấu, chất lượng dịch, độ rõ trên GPU hoặc mọi chuỗi ghép. Dữ liệu tiếng Việt giữ nguyên tại nguồn. Bản tiếng Anh soạn thủ công, chín bảng khác có hỗ trợ dịch máy ngoại tuyến bằng Bergamot và mô hình Mozilla qua @langle, đã sửa thủ công một số thuật ngữ. Không đưa mô hình, công cụ hay dependency dịch vào game.
- **LANG-03** · Trước khi xét Ready cần kiểm trực quan trong game đủ locale, cả màn hình ngang hẹp, HUD, biển, túi, bếp, câu cá, hướng dẫn, lỗi lưu, trình đọc màn hình và nội dung dài. Kiểm cách chia số ít/số nhiều, thứ tự từ ở thông báo ghép, định dạng thập phân, tên riêng và lời dịch tự nhiên. Không suy từ menu sang toàn bộ game.

## Chi phí

Cùng checkout và lệnh `npm run build`, tổng kích thước file thực tế, không cộng thư mục hay ảnh QA.

| Phạm vi | f4c58a8 | Sau |
|---|---:|---:|
| Font WOFF2 gồm logo | 114.192 B | 495.596 B |
| Riêng logo | 45.508 B | 45.508 B |
| dist | 3.741.991 B | 4.626.165 B |
| JS đầu vào gzip theo Vite | 154,28 kB | 320,44 kB |
| Lake gzip theo Vite | 372,47 kB | 372,60 kB |

Mali 173.456 B chia theo trọng lượng và dải Unicode. Ba font Đông Á sau subset cùng 276.632 B, chỉ dùng khi cần, kể cả khi mở bảng có đủ tên bản ngữ. Giữ cảnh báo chunk lớn của Vite. Các bảng dịch được đóng gói chung để chuyển tức thì, không gọi dịch vụ. Offline cần tài nguyên game đã có trên máy. Chưa xác minh khởi động lạnh mất mạng, không thêm service worker.

## Tự rà soát

Phát hiện và phục hồi phần theme dùng chung bị mất khi thay font. Collection đầu lỗi import JSON trong Node, chuyển sang kỳ vọng độc lập. Lượt review OKIoWo phát hiện tràn nút tiếng Indonesia và Bồ Đào Nha, mã ngôn ngữ đè tên và nút đóng kéo rộng. Đã sửa kích thước, vị trí, thứ tự CSS và kiểm lại trong EhLwTI, UP0wcd. Một lượt chưa mở được trình duyệt do lock Vite còn từ PID zombie. Đã kiểm đúng PID, tiến trình con và cổng trống trước khi lưu lock vào log. Các lượt review chỉ dùng đối chiếu. Bổ sung lớp chữ cho biển trên hai ảnh nền và xử lý các nhánh Mouse Look còn thiếu sau review.

## D108 · mali116

[Ảnh và clip](review.html) · [Hai lượt rộng theo ID](qa.json) · [Mẫu UI-05](pause.json) · [Queue riêng](hardware-mali116.json)

T2 Extended / P1 garden, Chromium SwiftShader, một worker. Ảnh và clip từ bản production 3236004, review xbqFrI. Hai hành trình chạy được ở chế độ review. Runner D vẫn xếp hai ca này vào hàng chờ phần cứng. Bản e1799e2 sửa tiêu đề điều khiển và số ít, số nhiều của đơn vị tiền sau khi chụp.

1. D 0vgY8Y tại 3236004 mất 4.080 giây. 93 strategy, 547 unit qua. Chromium 57 PASS, 7 FAIL, 93 DEFERRED_HARDWARE. Ba lỗi UI-05 tiêu đề được sửa bằng cách để hàng tự giãn theo chữ và tăng chiều cao dòng. Kiểm hẹp lClwhF qua sáu ca. Nte8fI qua bốn unit i18n.
2. PB-02, P08, PA-01 chạm ngưỡng walk 12 giây đã có trong [D149](../11/hotfix/README.md). REL-01 chạm 60 giây ở Esc sau khi HUD báo ngoại tuyến. Lượt riêng VrC8YG cũng hết 60 giây, khi đợi HUD báo ngoại tuyến. Chưa xác định nguyên nhân. Giữ nguyên ngưỡng và lịch sử.
3. Delta P4MQdn tại e1799e2 · 93 strategy và 548 unit qua. Chromium có 60 PASS, 4 FAIL, 93 DEFERRED_HARDWARE, 0 UNVERIFIED. P1 garden chờ GPU. Không tái dùng ca khi đầu vào build thay đổi. Không dùng FPS phần mềm để kết luận.

```sh
npm run test:changed -- --session mali116 --task phase --scope ui --base f4c58a8 --workers 1 --perf P1 --route garden --conditions mali116
npm run test:plan -- --mode delta --session mali116 --workers 1
npm run test:delta -- --session mali116 --workers 1 --reason "UI-05 heading overflow fixed and currency pluralization added after 64 Chromium and 547 unit cases. Shared UI build changed. Targeted checks cannot cover gameplay. Preserve D149 and REL-01 failures."
npm run test:report -- --session mali116
```

Trên máy GPU khớp đầu vào, dùng đúng queue của 11.6. Giữ [queue D149](../11/hotfix/hardware-cloud11.json) riêng tại nguồn cũ.

```powershell
Copy-Item docs/evidence/11.6/hardware-mali116.json test-results/hardware-mali116.json
npm run test:hardware -- --queue test-results/hardware-mali116.json --workers 1
```

**Kết luận delta** · 3.891 giây, exit 1. Ba lỗi tràn UI-05 đã qua cả lượt rộng sau sửa. PB-02, P08, PA-01 vẫn dừng tại walk (support.ts dòng 213). REL-01 qua kiểm HUD ngoại tuyến và focus Tiếp tục rồi hết 60 giây khi nhấn Esc lần hai (weather.spec.ts dòng 148). Chưa kết luận đây là lỗi môi trường. Không chạy thêm để lấy PASS. Cần đối chứng REL-01 trên máy nhanh hơn với cùng ngưỡng và giữ lỗi mở tới khi xác minh. Xét lại trước Ready sau khi xác minh các mục LANG-03, xử lý REL-01 và đối chiếu queue. Development Acceptance và Release Acceptance PARTIAL.

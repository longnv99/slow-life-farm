# Bể cạnh sofa · lần chỉnh hình trên PR #56

[Đổi góc và giờ trong trình xem](../review.html) · [Số đo từng khung](frames.json) · [Từ main đến bản bể đầu](../README.md) · [Nhật ký rút gọn](../journal/README.md)

## Trong game

Ảnh trực tiếp từ bản production Vite, Chromium 156, DPR 1. Dùng cùng save kiểm thử có 11 cá trong bể, 81,6 điểm và **Cỡ dễ ngắm**. Cảnh ngày dùng V2 lúc 10 giờ, đêm dùng V6 lúc 21 giờ. Chọn **Bể cũ** trong trình xem để so với ảnh trước khi chỉnh.

| Màn hình | Ngày | Đêm | Quản lý | 20 cá neon |
|---|---|---|---|---|
| Desktop High 1280 × 720 | [Cabin](desktop-room-day.webp) · [Ngắm](desktop-view-day.webp) | [Cabin](desktop-room-night.webp) · [Ngắm](desktop-view-night.webp) | [Cá đã chọn](desktop-manage.webp) | [98 điểm](desktop-twenty.webp) |
| Mobile Low 844 × 390 | [Cabin](mobile-room-day.webp) · [Ngắm](mobile-view-day.webp) | [Cabin](mobile-room-night.webp) · [Ngắm](mobile-view-night.webp) | [Cá đã chọn](mobile-manage.webp) | [98 điểm](mobile-twenty.webp) |

[Bể trống](mobile-empty.webp) · [Kết quả câu](desktop-landed.webp)

## Chi phí với 20 cá neon

Mỗi ô ghi **FPS trung bình / p95 thời gian khung hình tính bằng ms / trung vị số lượt vẽ WebGL** của toàn cảnh. Hai bản đều chạy WebGL2 qua SwiftShader trên Linux, Chromium 156 headless. Mobile giả lập cảm ứng ở 844 × 390, Desktop 1280 × 720. Mốc trước là bể đã có trên nhánh PR, sau lần rút gọn nhật ký.

| Cấu hình | Góc | Trước · b6be4ff | Sau · bể mới |
|---|---|---|---|
| Mobile Low | Đứng gần | 0.81 / 1593 / 56 | 0.82 / 1573 / 56 |
| Mobile Low | Đi ngang | 0.79 / 1455 / 100 | 0.77 / 1432 / 100 |
| Mobile Low | Quay lưng | 0.73 / 1574 / 66 | 0.76 / 1564 / 66 |
| Mobile Low | Ngắm bể | 0.85 / 1604 / 50 | 1.02 / 1067 / 50 |
| Desktop High | Đứng gần | 0.47 / 2978 / 59 | 0.53 / 1982 / 59 |
| Desktop High | Đi ngang | 0.40 / 2700 / 117 | 0.41 / 2603 / 117 |
| Desktop High | Quay lưng | 0.37 / 3358 / 130 | 0.38 / 3155 / 130 |
| Desktop High | Ngắm bể | 0.48 / 2647 / 54 | 0.57 / 1817 / 54 |

Số lượt vẽ trung vị giữ nguyên ở cả tám cặp. Khi đi ngang trên Mobile Low, FPS mẫu giảm nhẹ từ 0,79 xuống 0,77. Không kết luận nhanh hơn hay chậm hơn trên thiết bị thật. Đây là các mẫu ngắn trên bộ dựng hình phần mềm, có thể dao động theo tải CPU. Mốc trước chỉ khác mốc sau ở phần chỉnh hình trên nhánh PR, không so với phòng chưa có bể.

- Phiên đo dùng hai bản production, cùng Chromium, cùng góc máy và cùng save V2 lúc 10 giờ. Bể có 20 neon 3,5 cm, 0,50 g, tổng 98 điểm. Đứng gần và quay lưng ở (3,02 m, 6,65 m), quay lần lượt −π/2 và 1,57 rad, chúi 0,40 rad. Đi ngang giữ x = 3,90 m, yaw = −0,91, cho z = 7,40 − 0,95 × i/12 với i từ 0 tới 11. Ngắm bể dùng camera của game.
- Tại mỗi góc bỏ 4 khung làm nóng, sau đó ghi 12 khoảng giữa các callback requestAnimationFrame qua performance.now. FPS bằng 12 chia tổng thời gian tính bằng giây. p95 lấy phần tử thứ 12 sau sắp xếp, cũng là khoảng dài nhất. Số lượt vẽ lấy phần tử thứ 7 từ nhỏ lên. Đếm drawArrays, drawElements và hai hàm tương ứng có instancing. Lưu khoảng thời gian trong JSON sau khi làm tròn đến ms. Không lấy ảnh trong các khoảng đo.
- Số liệu trên gồm cả cabin, HUD WebGL và cảnh ngoài trời nếu hiện diện. Tách riêng bể khi ngắm có 3 lượt vẽ cho tủ và cảnh dưới nước, kính và bề mặt, cùng cả đàn cá. Đo bằng renderer.info của Three.js với đúng aquariumView. Bể Low chứa 20 neon dùng 17.539 tam giác (10.447 + 12 + 20 × 354). LOD cao khi ngắm dùng 73.011 tam giác tính từ chỉ số lưới (30.979 + 72 + 20 × 2.098). Bể trống không cần vẽ đàn.
- Vân cát, đá, lũa và vệt sáng lấy từ một ô RGBA dùng chung. Tính che sáng sẵn. Không thêm lượt vẽ phản xạ hay nguồn sáng động. Điểm neo ở gốc không di chuyển. Đầu lá uốn theo dòng. Low bỏ bọt, dùng một lớp vệt sáng trên nền và giảm số đốt lá. Lưới cá đơn giản bỏ hoa văn vảy bổ sung. Khi nhìn từ phòng, đàn trên 12 con dùng lưới đơn giản. Khi ngắm trên Low, dùng lưới đó từ 5 con.
- Giới hạn cập nhật chuyển động ở 30 Hz trên Low, 24 Hz ở khoảng trung bình trên High, 8 Hz khi xa. Dừng đồng hồ chuyển động khi bật giảm chuyển động. Bỏ qua cả nhóm khi khuất sau tường, ngoài khung nhìn, từ 12 m hoặc khi tab ẩn. Kích thước ba tệp đồ họa giảm 25.390 byte, xem [manifest](../../../ASSET_MANIFEST.md).
- Trình đo dùng bản sau trước khi căn thêm nhóm nút số lượng trong kho và chỉnh ngưỡng xếp cột. Những thay đổi CSS đó chỉ tác động cửa sổ quản lý và túi, ngoài bốn góc đo. Giữ kết quả gốc của lần đo trước trong [hồ sơ bản đầu](../README.md).

## Kiểm tra theo yêu cầu

T1/P0, phiên `reefc`, nền `b6be4ff`. Chỉ kiểm có lọc và chẩn đoán đúng cảnh bể theo chỉ đạo của chủ dự án, kể cả bước D. Không chạy full regression, changed, final, delta hoặc benchmark diện rộng.

```sh
npm run typecheck
node_modules/.bin/eslint src/render/aquatics/{anatomy,aquarium,cove,shoal}.ts src/ui/{Aquarium,FishDetails,Fishing,Inventory,Kitchen,cozy/Cozy}.tsx tests/browser/fishing.spec.ts tests/unit/graphics.test.ts tools/aquatics/{optics,cove}.mjs --max-warnings 0
npm run test:targeted -- --session reefc --workers 1 --suite tests/unit/graphics.test.ts --name "Fishing Overhaul meshes"
npm run test:targeted -- --session reefc --workers 1 --suite tests/browser/fishing.spec.ts --name "FISH-05 individual" --project chromium
npm run test:targeted -- --session reefc --workers 1 --suite tests/browser/fishing.spec.ts --name "FISH-05 individual" --project chromium --reason "Fit two-line Mali fish labels within the action height and stretch the adjacent favorite button for longer labels"
npm run test:targeted -- --session reefc --workers 1 --suite tests/browser/fishing.spec.ts --name "FISH-05 individual" --project chromium --reason "Removed stale Vite preview lock for defunct PID 28627 before exercising the two-line picker and favorite alignment fix"
npm run test:report -- --session reefc
npm run build -- --outDir /workspace/scratch/reef-ui
```

- PASS 5 ca unit trong `run-6NkOUU`. Kiểm lưới và UV, LOD, trọng số cây từ gốc tới ngọn, giải phóng vân dùng chung, chọn cá và dừng cập nhật khi ẩn.
- Giữ FAIL đầu `run-hQanfP`. Nhãn hai dòng đẩy ô chọn cá lên 51,59 px trong khi tim cao 48 px. Đã giảm đệm dọc và cho nút tim giãn theo hàng. Lần sau `run-Eh5TDU` FAIL khi khởi động Vite do khóa của tiến trình đã kết thúc, ca browser chưa chạy. Xác nhận PID 28627 ở trạng thái Z rồi dời đúng tệp khóa cũ. `run-T4bETw` PASS trên Chromium, dùng lại cùng build. Kiểm chiều cao và vị trí, hủy thả, yêu thích, cất kho, tải lại và giữ cá. Báo cáo giữ cả hai lần FAIL, tổng bốn lượt 23,45 giây.
- Typecheck, ESLint có lọc, build production đạt. Vite còn cảnh báo kích thước chunk trên 500 kB. Các ảnh và số đo chẩn đoán dùng Playwright ngoài bộ chạy, không cộng vào số ca PASS.
- Bản production 844 × 390 và 1280 × 720. Mở bằng nút cảm ứng hoặc E, chọn Shubunkin #1, mở quản lý, đánh dấu yêu thích rồi trở lại đúng cá thể. Đo trực tiếp cả hai hàng nút và ô chọn ngắm bể, nút quay lại, hai thẻ quản lý, tim và nút lấy cá. Tất cả cao 44 px trên Mobile và 48 px trên Desktop với nhãn tiếng Việt. Kiểm thêm bể trống trên Mobile. Trên Desktop V6 dùng vòng câu của game với bước cố định để mở màn hình kết quả và chọn giữ cá chép. Đã kiểm trạng thái cá chuyển sang túi.
- Kiểm riêng thành phần trên Chromium với nhãn tiếng Việt, Pháp và Đức. Đối chiếu ngắm, quản lý, cá cũ có bộ tăng giảm số lượng, chọn cá, xác nhận, bếp và kết quả câu. Phát hiện ở 568 × 320, danh sách xếp dọc cắt ngay hàng đầu tiên. Đã giữ hai cột tới ngưỡng 480 px. Kiểm lại cửa sổ quản lý 568 × 320 tiếng Pháp và 512 × 320 tiếng Đức. Cả hai có vùng danh sách cao 146 px cho hàng 48 px và không tràn ngang. Sau điều chỉnh này đã build lại. Các ảnh 844 và 1280 phía trên không chịu tác động của ngưỡng này.
- Trình xem trong kho có 23 ảnh giải mã được. Các ảnh Nhật ký là mốc của lượt rút gọn trước khi thay chân dung. Bản HTML bàn giao riêng kèm trình xoay cá dùng lưới và shader trong game, cùng clip 6 giây của riêng bể. Clip xuất 144 khung ở bước 1/24 giây nên không dùng để suy tốc độ máy. Bản Blender 4.3.2 là bản xuất tĩnh phục vụ chỉnh sửa, 90 mẫu đã chuẩn hóa chiều dài, dùng ảnh vảy đóng gói. Chuyển động và màu nước do game tính lúc chạy.

**Development Acceptance PARTIAL** chờ duyệt hình và nhịp chuyển động. **Release Acceptance PARTIAL** do GPU thật và thiết bị Android/iOS chưa xác minh. Đối chiếu 20 cá trên máy thật trước phát hành, nhất là khi đi ngang và khi mở camera ngắm. Vân của từng cá dùng ô atlas nhỏ nên sẽ mềm khi phóng rất lớn. Hiệu ứng ánh sáng và dòng nước là mô phỏng đơn giản, không tính khúc xạ vật lý hay va chạm với từng lá. Giữ nguyên gate và các tồn đọng của [lần trước](../README.md).

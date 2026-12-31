# Fishing Overhaul & Cabin Aquarium

Nền [main sau PR #55](https://github.com/longnv99/slow-life-farm/commit/0cb186258be65379ba6ee441e2140cb23d5bdee1) · [Thông số](../../FISHING.md) · [D172](../../DECISIONS.md#d172) · [Xem ảnh trên cùng một màn hình](review.html) · [Mẫu đo thô](frames.json)

**Bản hiện tại** · [Chuyển động cá trước và sau](motion/README.md) · [Bể 300 điểm và cá lớn](capacity/README.md) · [Tám chỉnh sửa sau khi rà PR và ảnh trước/sau](tankfix/README.md) · [Blender cho 85 biến thể còn lại](school/README.md) · [Ba mẫu cá Blender và đối chiếu 20 con](blender/README.md) · [Bể sau khi chỉnh ánh sáng, cá và thao tác](reef/README.md) · [Nhật ký rút gọn](journal/README.md). Các ảnh và số đo dưới đây giữ nguyên làm mốc trước khi chỉnh hình trên PR #56.

## Hình từ game

Ảnh Playwright chụp khung hình thật từ bản dựng production của Vite. Hai giờ giả lập dùng chính môi trường V2 lúc 10 giờ và V6 lúc 21 giờ của game. Bể trưng bày có 11 cá, tổng 81,6 điểm. Save kiểm thử được dựng bằng các hàm ghi sổ và thả cá của game trong trình duyệt biệt lập. Nông trại mới và save cũ đều bắt đầu với bể trống.

| Góc nhìn | Ban ngày | Ban đêm |
|---|---|---|
| Desktop High · 1280 × 720 | [Trong phòng](desktop-room-day.webp) · [Ngắm gần](desktop-view-day.webp) | [Trong phòng](desktop-room-night.webp) · [Ngắm gần](desktop-view-night.webp) |
| Mobile Low · 844 × 390 | [Trong phòng](mobile-room-day.webp) · [Ngắm gần](mobile-view-day.webp) | [Trong phòng](mobile-room-night.webp) · [Ngắm gần](mobile-view-night.webp) |

[Trước ở kệ cũ](mobile-before.webp) · [Bể trống](mobile-empty.webp) · [20 cá neon](mobile-twenty.webp) · [Quản lý](mobile-manage.webp) · [Nhật ký cá mới](journal/README.md) · [Bản trước khi rút gọn](desktop-collection.webp)

## Chi phí tại khu vực sofa

**FPS trung bình / p95 thời gian khung hình (ms) / số lượt vẽ mỗi khung hình**. Cột đầu dùng cùng góc máy trước khi có bể. Ba cột sau lần lượt dùng bể trống, một và hai mươi cá neon cỡ 3,5 cm, nặng 0,50 g. Đàn đủ 20 cá chiếm 98 điểm. Các số dưới đây thuộc toàn cảnh, bao gồm các lượt phản chiếu và bóng nếu có.

| Cấu hình | Góc | Trước | Sau, 0 cá | Sau, 1 cá | Sau, 20 cá |
|---|---|---:|---:|---:|---:|
| Mobile Low | Cận bể | 0,85 / 1498 / 53 | 0,82 / 1506 / 55 | 0,87 / 1391 / 56 | 0,84 / 1436 / 56 |
| Mobile Low | Đi ngang | 0,80 / 1353 / 96 | 0,73 / 1558 / 99 | 0,79 / 1356 / 100 | 0,80 / 1376 / 100 |
| Mobile Low | Quay lưng | 0,76 / 1544 / 66 | 0,72 / 1638 / 66 | 0,75 / 1589 / 66 | 0,73 / 1573 / 66 |
| Desktop High | Cận bể | 0,56 / 2096 / 56 | 0,55 / 1921 / 58 | 0,54 / 2239 / 59 | 0,54 / 1904 / 59 |
| Desktop High | Đi ngang | 0,39 / 3904 / 113 | 0,42 / 2545 / 116 | 0,43 / 2489 / 117 | 0,41 / 2530 / 117 |
| Desktop High | Quay lưng | 0,37 / 4068 / 130 | 0,39 / 3135 / 130 | 0,38 / 3122 / 130 | 0,37 / 3206 / 130 |

Hai cấu hình thử nghiệm dùng cùng bộ dựng hình phần mềm Chromium 156 headless trên Linux với WebGL2 ANGLE SwiftShader, DPR 1. Mobile bật cảm ứng và viewport di động. **Không dùng FPS này để suy ra hiệu năng trên điện thoại hoặc GPU desktop.** Số lượt vẽ có thể dao động do các chi tiết động trong phòng. Một số khung hình phần mềm mất vài giây. Mẫu ngắn có nhiễu lớn nên không kết luận tốc độ tăng hay giảm từ chênh lệch nhỏ.

- Cùng giờ V2, camera nhìn xuống 0,4 rad. Cận bể và quay lưng đứng ở (3,02 m, 6,65 m), yaw lần lượt −π/2 và 1,57. Đi ngang giữ x = 3,90 m, yaw = −0,91, dịch z từ 7,40 tới 6,50 m theo từng khung hình. Đây là tuyến camera được đặt trước để lặp cùng vị trí ở hai bản.
- Bỏ 6 khung làm nóng tại mỗi góc. Đo 18 khoảng giữa các callback requestAnimationFrame bằng performance.now. FPS bằng số khung chia tổng số giây. p95 lấy phần tử thứ 18 sau sắp xếp tăng dần, tức mức lớn nhất với cỡ mẫu này. Bọc bốn lệnh WebGL2 drawArrays, drawElements và hai biến thể instanced, lấy phần tử thứ 10 của 18 số đếm đã sắp. JSON lưu số mili giây làm tròn. Chạy lần lượt trên hai thư mục bản dựng riêng. Lượt đo sau dùng bản đã chốt mã dựng bể. Sau đo có sửa kiểm tra dữ liệu, xác nhận lưu, thuộc tính nạp JSON cho Node, lối tắt bếp và khoảng trống ở danh sách quản lý.
- Tủ và kính dùng hai lượt vẽ. Đàn dùng chung một lượt, cập nhật tư thế qua uniform. Với 20 neon ở gần, tổng hình học bể và cá khoảng 17.632 tam giác ở Low và 74.050 ở High. Low bỏ bọt, giới hạn nhịp bơi 30 Hz. Từ 4,8 m hạ tiếp chi tiết và nhịp còn 8 Hz. Khuất sau tường kín, ngoài khung hình, từ 12 m hoặc khi ẩn trang thì ngừng vẽ và cập nhật bể. Khung quản lý chỉ vẽ theo yêu cầu.
- Dung lượng thư mục assets trước và sau khi build là 6.099.803 → 7.846.027 byte, tăng 1.746.224 byte chưa nén. Trong đó lưới tủ và hai atlas chiếm 1.423.314 byte. Không kèm ZIP hay bản demo.

## Các kiểm tra đã chạy

Chỉ kiểm tra theo yêu cầu của chủ dự án cho phiên này, T1/P0 cùng đo chẩn đoán ở bể. Không chạy full regression, changed, final, delta hay benchmark diện rộng. Không thay đổi runner và gate. Phiên `fishc` lưu cả lần thất bại ban đầu và lần kiểm lại. Số ca ở bảng là số tên kiểm thử khác nhau đạt qua các lượt đã chạy, lấy kết quả lần thực thi cuối của từng ca.

```sh
npm run test:targeted -- --session fishc --workers 1 --suite tests/unit/$suite --name "$filter"
npm run test:targeted -- --session fishc --workers 1 --suite tests/browser/fishing.spec.ts --name "FISH-05" --project chromium
npm run test:targeted -- --session fishc --workers 1 --suite tests/browser/fishing.spec.ts --name "FISH-05 individual" --project chromium --reason "Removed stale Vite preview record after first case passed and PID 10977 became defunct, isolate unstarted case"
npm run typecheck
npm run build
npm run test:report -- --session fishc
```

Trong bảng dưới, mỗi bộ lọc ứng với một lệnh riêng. Khi kiểm lại có thêm `--reason` theo nguyên nhân ghi bên dưới.

| Tệp trong tests/unit | Bộ lọc | Số ca đạt |
|---|---|---:|
| album-profile.test.ts | `13.2` | 4 |
| cat-bond.test.ts | `13.1` | 6 |
| cat-navigation.test.ts | `Aquarium C` | 1 |
| cooking.test.ts | `07C`, `close to deadline` | 14 |
| decor.test.ts | `07D`, `Aquarium C` | 25 |
| environment.test.ts | `Fishing` | 1 |
| fishing.test.ts | `Fishing Overhaul`, `G03`, `G04`, `FISH-05`, `migrates`, `G02`, `PB-05B`, `keeps the same fishing timeline`, `indexes all 60` | 28 |
| graphics.test.ts | `Fishing Overhaul meshes`, `prepares a single hidden specimen`, `shares one atlas across all labels`, `keeps the room untreated` | 7 |
| i18n.test.ts | `every catalogue`, `Fishing Overhaul` | 2 |
| inventory.test.ts | `preserves`, `UI-03`, `refuses foreign` | 6 |
| migration.test.ts | `07B`, `Aquarium C` | 20 |

- **114 ca unit**. Đối chiếu riêng theo ID với ba bảng nguồn đã duyệt cho thấy cả 1.800 xác suất loài, 5.400 xác suất có điều kiện, 30 bộ thông số lực kéo và ghép bể, cùng giá, độ hiếm và quyền nướng của 90 dạng đều khớp. G03 kiểm 960 lượt có điều khiển, gồm cả Assist. Không đưa thao tác kéo tự động vào game.
- Sáu cá vàng 8 cm, 10 g chiếm 95,4 điểm. Khi mỗi con 14 g, tổng thành 102,6 và bị từ chối. Hai mươi neon chiếm 98 điểm. Chặn con thứ 21 ngay cả khi còn điểm. Kiểm nuôi riêng, loại ngoài hồ, tỷ lệ kích thước và ghép theo cả hai chiều. Kiểm đủ 90 mẫu ở hai mức chi tiết, chọn đúng UID và dừng hoạt ảnh khi khuất.
- Kiểm di trú v1–6, ba vị trí kệ bị thu hồi, album, mèo, giữ hoặc thả, lối đi, đích ngắm chuột và chạm. Ghi rồi đọc lại 7.148 cá thể. Kiểm không lặp giao dịch, từ chối số dư sai, rollback khi lỗi ghi và bảo toàn cá chờ khi túi đầy.
- **Hai ca FISH-05 trên Chromium**. Đã kiểm cá chờ kiểu cũ qua reload và thả. Với cá có mã, đã kiểm bảo vệ, chặn thả, cất vào kho, reload rồi giữ cá còn chờ. Đọc kết quả thực từ IndexedDB.
- Đã kiểm TypeScript, ESLint với `--max-warnings 0` trên các tệp TS và TSX thay đổi, build Vite và danh mục ngôn ngữ. Vite vẫn cảnh báo chunk JavaScript vượt 500 kB. Các gói index và Lake sau nén gzip lần lượt khoảng 263 và 327 kB.

## Nhật trình phiên fishc

Runner ghi 44 lượt lệnh trong 119,45 giây, 29 lượt PASS và 15 lượt FAIL ban đầu. Trong số đó có 3 lượt lỗi assertion, 2 lượt thay đổi đầu vào lúc chạy, 8 lượt dừng ở kiểm tra tĩnh hoặc khóa thử lại do liên kết và 2 lượt lỗi thu thập hoặc mở preview. Giữ nguyên các kết quả gốc. Đã kiểm lại đúng phần bị ảnh hưởng sau xử lý. Có 127 lượt unit đạt khi tính cả các lần lặp, tương ứng 114 tên ca khác nhau. Cả hai ca Chromium đã thực thi đều đạt. Thời gian trên không bao gồm việc chụp giao diện và đo riêng trong cabin. Runner không tạo hàng đợi hardware cho phạm vi này.

## Tự rà và xử lý lỗi

- Hiệu chỉnh fixture túi đầy để tính cả bốn ô ban đầu và xác nhận bán cá cũ trong ca 07C. Kiểm lại riêng các ca lỗi. So sánh tọa độ kệ với sai số dấu phẩy động thay cho so sánh tuyệt đối. Chạy lại đúng bộ lọc cho đầu vào i18n và mèo sau khi các tệp ngừng thay đổi.
- Sửa xác nhận ghi cũ đến muộn khi thả cá. Chỉ mở khóa khi cả sổ và cá chờ khớp bản ghi. Chỉnh lối tắt từ bếp để chọn cá nướng được và chưa bảo vệ khi có nhiều cá cùng loài.
- Kiểm tra tĩnh từng dừng do liên kết đến báo cáo chưa tồn tại. Bổ sung tệp, chạy lại các bộ lọc bị chặn và kiểm tra liên kết. Sửa thuộc tính import JSON cho bộ nạp ESM của Playwright. Sau ca FISH-05 thứ nhất, Vite để lại khóa của tiến trình đã kết thúc nên ca thứ hai chưa khởi động. Đã xác minh tiến trình defunct, lưu riêng khóa cũ và chỉ chạy ca còn thiếu.

## Kiểm tra trực tiếp trong game

Đã dùng bản dựng production, chạy trong Chromium với save riêng. Công cụ quan sát đưa nhân vật tới góc máy cố định. Đường vào bể vẫn đi qua đích ngắm trong phòng và lệnh E hoặc nút Tương tác. Bếp và quầy được mở trực tiếp ở bước kiểm bảng giao dịch, không bao gồm việc đi bộ từ cabin ra quầy.

- Trên Desktop High và Mobile Low, đã chọn cá vàng Shubunkin đốm #1, bảo vệ, đưa từ bể ra túi rồi trả lại. Vẫn là #1, 8,0 cm, 11,97 g, 6 xu, còn bảo vệ. Quản lý báo đúng 81,6 → 65,1 → 81,6 điểm.
- Sổ nhận 9 loài và 12 dạng trong 15 lượt. Dạng chưa biết không hiện ảnh. Mở xác nhận nướng cá #12 rồi hủy. Chọn bán cá #14 với giá đã chốt 4 xu. Sau xác nhận, số dư đổi từ 100 thành 104 xu, lịch sử chuyển đúng #14 sang đã bán.
- Lượt kiểm giao diện đầu tiên ở Mobile tìm mã #1 bằng biểu thức chính quy trên chuỗi DOM gộp. Ký tự số tiếp theo thuộc dòng đo nên công cụ không tìm thấy ranh giới. Ảnh cho thấy #1 đã ở túi. Kiểm lại theo tên dạng và đối chiếu mã sau ghi.
- [Lượt lên cá ban đêm](desktop-landed.webp) tại bến dùng lệnh giữ và nhả do công cụ kiểm thử cấp trực tiếp cho mô phỏng ở từng bước 1/60 giây. Cá phượng hoàng Electric Blue #16, 4,7 cm, 2,33 g và 11 xu được ghi khi lên bờ. Bấm Giữ cá trên giao diện chuyển cùng mã từ chờ sang túi. Kích thước hình cá trên tay được điều chỉnh cho khuôn hình. Số đo gốc vẫn quyết định giá và điểm.
- Trên màn hình 667 × 375, dấu chọn ở sát số điểm. Đã tăng khoảng trống bên phải và độ tương phản khi vô hiệu hóa nút thả cá. Kiểm lại ở hai chiều rộng 667 và 844 px. Số điểm cách mép phải 23 px, nội dung vừa khung và nút thả bị khóa đúng cho loài chỉ ở hồ.

## Phạm vi bàn giao

**Development Acceptance PARTIAL**. Sẵn sàng review theo phạm vi được giao. Chờ chủ dự án duyệt hình, cảm giác ném và kéo trên thiết bị thật. Giữ nguyên kết quả cũ và các lỗi ngoài phạm vi. Minh chứng chẩn đoán không thay thế nghiệm thu.

**Release Acceptance PARTIAL**. Chưa kiểm GPU desktop thật, Safari iOS, Android, chi phí nhiệt và pin hoặc lượt chơi dài. Chưa chạy toàn bộ luồng đi lại qua từng phòng trên browser hay duyệt ngôn ngữ với người bản ngữ. Trước khi phát hành cần thử lại với bể đủ 20 cá trên máy thật, quan sát chuyển LOD, độ trễ khi chạm, tránh nhau lúc đổi hướng, thu hồi ứng dụng và khôi phục save trên thiết bị.

Bể mô phỏng kính, đèn và bóng. Kiểm tra khuất dùng tường kín và khung nhìn, chưa xét che khuất bởi từng đồ vật trong phòng. Khoảng cách cá và lũa dựa trên vùng bao, vây dài có thể giao nhau lúc quay gấp. Nên giữ bản xuất v6 gốc nếu cần mở lại bằng phiên bản game cũ.

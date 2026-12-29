# 11.7B · Ghế bên cửa sổ

Từ `main` tại `90e1aa8` sau PR #38, nhánh `feature/11-7b-window-seat`, phiên `immersion117`. [D158](../../DECISIONS.md#d158) · [Cách chơi và playlist](../../../phases/11.7-lakeside.md)

## Tư thế và hình ảnh

Điểm mắt cách kính 43,8 cm, ở 30% chiều dài ghế tính từ bên trái, cao 1,36 m so với sàn. Hai đùi nằm dọc ghế, đầu gối chếch nhẹ vào trong. Đầu quay thêm 39,5° về hồ. Khi người chơi đứng dậy, camera lùi từ góc đầu cuối cùng về vị trí ban đầu. Giảm chuyển động bỏ qua đoạn nội suy.

Các ảnh mẫu 01, 02 và 03 trong `Slow-Life-Ghe-Cua-So.zip` được dùng để đối chiếu bố cục. Khoảng cách tới bến, cột hiên, khung kính và lối đi giữ nguyên theo bản đồ. Ở FOV mặc định 70°, đầu gối nằm ngoài khung cho tới khi cúi. Màn hình dọc cần quay đầu để thấy trọn bến hoặc khay.

## Chi phí theo cấu trúc

| Thành phần | Trước | Sau |
|---|---|---|
| Lượt vẽ ra màn hình khi ngồi | Một bình thường, hai khi ghép góc | Một ở mọi hướng. Gương nước giữ lượt riêng khi cần |
| Quần jeans | Chưa có | Một mesh gộp đùi, gối, chỉ và gấu áo. Ẩn khi đứng và khi vẽ phản chiếu |
| Vải và đệm | Mẫu dệt 128 × 128 | Dùng chung mẫu dệt. Thêm lưới mặt đệm 64 × 18 ô và biến thể shader vải để nén đệm tối đa 4,9 cm |
| Âm thanh và dữ liệu | Playlist cục bộ, một nguồn phát | Không đổi schema, playlist hoặc nguồn phát |

Đây là đối chiếu mã nguồn. Không đo FPS, thời gian GPU hay bộ nhớ trên thiết bị. Release PARTIAL, còn đối chứng máy thật.

## Ảnh trong game

[Mở thư viện ảnh ngoại tuyến](review.html) · [Mã SHA-256](SHA256SUMS) · [Ảnh lịch sử trước 11.7B](../11.7/portrait.md)

| Màn hình | 01 · Nhìn ra hồ | 02 · Cúi xuống | 03 · Quay sang radio |
|---|---|---|---|
| Máy tính 1366 × 768 | ![Hồ](desktop-lake.webp) | ![Đầu gối](desktop-down.webp) | ![Khay trà](desktop-radio.webp) |
| Ngang 844 × 390 | ![Hồ](landscape-lake.webp) | ![Đầu gối](landscape-down.webp) | ![Khay trà](landscape-radio.webp) |
| Dọc 390 × 844 | ![Hồ](portrait-lake.webp) | ![Đầu gối](portrait-down.webp) | ![Khay trà](portrait-radio.webp) |

Bốn ảnh bổ sung cho các điểm khuất trong bảng. [Nhìn thẳng ra bến trên màn dọc](portrait-dock.webp) · [Gối tựa và khay từ lối đi](landscape-approach.webp) · [Uống trà](landscape-sip.webp) · [Cúi hết mức](landscape-limit.webp).

### Cách chụp và đối chiếu

- Chromium WebGL 2 phần mềm trên Cloud. Dựng Vite production với App, cảnh và vòng lặp gốc. V5 mưa, tiếng Việt, DPR 1, Medium trên máy tính và Low trên hai khung cảm ứng. Gán vị trí xuất phát x = −2,16 m, z = 4,15 m, yaw 0, pitch −0,57 rad trong trang chụp tạm. Nhấn E thật để ngồi, chờ hoàn tất rồi lấy ảnh. Các góc tiếp theo dùng độ xoay và cúi của người chơi, không thay camera hay vật thể. Đọc ma trận khi render. Kiểm riêng input thật bằng các ca Chromium.
- Mẫu 01 có hồ lớn và gối quần ở đáy. Bản thực tế thấy thêm hiên và thanh cửa vì giữ cảnh thật. Ưu tiên yêu cầu để đầu gối ngoài cảnh mặc định. Trên màn hình dọc, lia thêm 0,53 rad về trái để thấy bến. Không xoay camera tự động theo tỷ lệ màn hình.
- Mẫu 02 dùng quần xanh, đường may nổi, gối mềm và khay nằm sau đầu gối. Đã chỉnh đỉnh đầu gối vuông, bóng ở nếp gấp, thêm gấu áo cho góc cúi sâu và kê thêm gối đỡ. Cả hai đầu gối là hình khối trong cảnh. Tấm đệm biến dạng theo chuyển động ngồi. Không dựng toàn thân.
- Mẫu 03 thấy mặt radio và quai tách. Đã xoay máy, giảm kích thước còn 84%, chuyển quai về phía tay phải, tách hai mục tiêu để đứng ngoài lối đi vẫn chọn được từng vật. Tách được nâng trước khi kéo qua đùi. Giữ hơi trà, mưa trên kính và nguồn sáng sẵn có. Không thêm tài nguyên mạng.

## QA targeted

Lệnh cho từng dòng là `npm run test:targeted -- --session immersion117 --workers 1 --suite <tệp> --name "<lọc>" --reason "<mục tiêu kiểm>"`. Chạy tuần tự. Chỉ liệt kê kết quả cuối theo bộ lọc và không đếm lại ca kiểm tách trà trùng tên. Giữ runner, ngưỡng và các giới hạn thời gian của dự án.

| Tệp | Lọc | Lượt cuối | Số ca đạt | Thời gian CLI |
|---|---|---|---:|---:|
| `tests/unit/lakeside.test.ts` | 11.7 window lens | 23Dx1c · PASS | 8 | 9.88 s |
| `tests/unit/fixtures.test.ts` | H05 window-seat | r6FBaF · PASS | 1 | 3.95 s |
| `tests/unit/fixtures.test.ts` | keeps the central ray | lWasg3 · PASS | 1 | 4.77 s |
| `tests/unit/lakeside.test.ts` | 11.7 standing targets | crtiZS · PASS | 1 | 5.64 s |
| `tests/unit/lakeside.test.ts` | 11.7 walk from bed | eAec0G · PASS | 1 | 4.14 s |
| `tests/unit/lakeside.test.ts` | 11.7 world direction | hQURxO · PASS | 1 | 4.29 s |
| `tests/unit/i18n.test.ts` | every catalogue | oI1bjF · PASS | 1 | 4.46 s |
| `tests/unit/lakeside.test.ts` | 11.7 tea | 2wWfpK · PASS | 2 | 7.99 s |
| `tests/unit/lakeside.test.ts` | 11.7 first radio focus | H0ei3n · PASS | 1 | 7.17 s |
| `tests/browser/lakeside.spec.ts` | 11.7 window seat touch | rFCJ6s · PASS | 2 | 277.05 s |
| `tests/browser/lakeside.spec.ts` | 11.7 rainy | QSiL2T · PASS | 1 | 189.61 s |
| `tests/browser/lakeside.spec.ts` | 11.7 first radio focus | RcdlJg · PASS | 1 | 112.23 s |
| `tests/browser/lakeside.spec.ts` | Mouse Look releases | BDVmEf · PASS | 1 | 31.15 s |
| `tests/browser/lakeside.spec.ts` | remapped Space and Tab | JkrTbM · PASS | 1 | 15.98 s |

### Các lần dừng và cách xử lý

- `vWp43S` sai khoảng cách mắt tới kính 45,8 cm. Dời mắt thêm 2 cm về phía cửa. `9dzTbp` và các lượt kiểm hình học sau đó đạt cùng giới hạn dưới 45 cm.
- `huubDH` radio che đường chọn tách từ x = 0, z = 4. Dời radio và tách, kiểm lại từ chính vị trí đó trong `crtiZS`.
- `QrxITb`, `rh9fu8`, `xRwZ6C` dừng ở bước kiểm liên kết khi báo cáo này chưa có. `mBWkXE` và `lQA9Hh` bị chặn ở bước tĩnh cùng nguyên nhân. Đã tạo báo cáo, kiểm lại các bộ lọc bị ảnh hưởng và giữ log gốc. Lượt chụp thử đầu tiên hết thời gian sau khi HUD tự ẩn. Phím đầu đánh thức HUD đúng thiết kế. Lượt chụp sau dùng phím riêng để đánh thức trước khi đứng.

### Kiểm lại chuyển động

Khi xem chậm clip ngang từ góc cúi sâu, có khung hình lúc rời ghế vẫn thấy gấu áo và đùi trên mặt đệm. Đã gắn độ dịch của chân với mắt trong đoạn chuyển trọng lượng, thu gối trước khi lùi ra lối đi và bổ sung ca hồi quy. Lượt `23Dx1c` đạt 8 ca camera, gồm kiểm theo từng tick khi đứng dậy. Thay đổi cuối chỉ tác động đoạn chuyển động. Góc ngồi ổn định và các ca Chromium dùng chế độ camera tĩnh giữ cùng vị trí. Ảnh desktop và dọc được chụp trước tinh chỉnh đoạn này. Kiểm riêng chuyển động đầy đủ bằng clip và ảnh ngang sau tinh chỉnh.

### Nghiệm thu phát triển

**Đạt 17 ca unit và 6 ca Chromium riêng biệt trong phạm vi yêu cầu.** Các kết quả trên là kiểm tra nhắm đúng phần thay đổi. Bản dựng chụp ảnh phục vụ đối chiếu thủ công, không tính thêm vào số ca đạt.

- H05, H06 và UX-04. Kiểm đường ngắm qua kính và hiên, tầm nhìn bến, hướng quay đầu, ngồi từ hai phía, vị trí khi đứng, giới hạn cúi và không thấy chân trong góc mặc định. Chiếu các góc vỏ máy, núm và tách sau khi quay đầu ở 65°, 70° và 90° trên bốn tỷ lệ. Kiểm khoảng hở tách với kính và các đỉnh của đùi, gối và gấu áo khi nâng và hạ ở 20 tổ hợp góc đầu.
- Cảm ứng. Đi từ giường đến ghế, chạm để ngồi rồi đổi 720 × 400 → 390 × 844 → 360 × 800 → 720 × 400. Giữ ngón tay qua lúc nút biến mất. Kiểm độ xoay khi đảo hướng, đưa khay vào khung, xoay màn hình khi đang nhìn radio, cúi, mở bảng khi playlist trống, đứng và ngồi lần nữa.
- Mưa. Ca chính mất 176,014 giây trong giới hạn 360 giây. Kiểm đổi bài, tua, âm lượng, hẹn và hủy hẹn, HUD tự ẩn, đánh thức bằng phím, uống trà, mở cửa, đi ra hiên, đồng hồ trong IndexedDB và một nguồn phát. Dùng WAV nhiễu tổng hợp qua HTTP Range trong fixture của ca này.
- Kiểm Mouse Look, focus sau khi đóng bảng, Space và Tab gán lại, 11 ngôn ngữ và âm thanh theo vị trí. Khi đưa tâm ngắm tới radio hai lần, không ghi nhận phát sinh biên dịch shader, tạo texture hay yêu cầu playlist. Không suy ra tốc độ khung hình từ kết quả này.

### Nghiệm thu phát hành

PARTIAL. Đã sẵn sàng để review phần ghế trong phạm vi trên. Chưa đo độ mượt thực tế trên máy cấu hình thấp, kiểm touch trên thiết bị thật hay Safari iOS. Không chạy full suite, toàn bộ E2E, D108 diện rộng, changed, final, delta hay benchmark theo chỉ định. Không thay đổi tiêu chuẩn kiểm thử, dữ liệu lưu hoặc danh sách nhạc chính thức.

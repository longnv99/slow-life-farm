# 13.1 · Black Cat Companion · Bug, mèo mướp cam

[Phạm vi và cách chơi](../../../phases/13.1-black-cat-companion.md) · [Quyết định D164](../../DECISIONS.md#d164) · [Clip tại ghế](bug.mp4) · [Tiếng meo và tiếng ngáy](voice.mp4) · [Xem ngoại tuyến](review.html)

## PR #47

[Gọi Bug và ngồi ghế cửa sổ](arrival.md) · [Chuông vòng cổ khi chạy và nhảy](collar.md) · [Rải hạt bằng tay, ảnh và kiểm thử](hand-feed.md) · [Video cho ăn trong cabin](hand-feed.mp4)

## Hotfix PR #46

[Ảnh Pause, lỗi trước sửa và kết quả kiểm lại](hotfix.md) · [Số đo và lệnh từng lượt](hotfix.json). Phạm vi gồm né cửa, gọi mèo, lỗi lưu khi giao dịch kho, nút trên điện thoại và âm thanh mèo. Các mục tiếp theo giữ số liệu trước hotfix.

## Bốn hoạt động khi nghỉ

[Clip cận cảnh](habits.mp4) · [Nhào đệm trong game](knead.mp4) · [Kết quả, chi phí và giới hạn](habits.md). Bug ngáp, vươn vai sau khi ngủ, liếm chân rửa mặt và nhào đệm. Bốn hoạt động dùng thêm một xương cho lưỡi. Từ `0cb0f63`, JS + CSS tăng 1.635 byte gzip, đưa chênh lệch với main lên 18.666 byte gzip. Giữ nguyên số tam giác và lượt vẽ ở cả ba mức.

![Bug nhào đệm trước khi cuộn tròn](knead.webp)

Các mục bên dưới ghi lại quá trình thực hiện đến `0cb0f63`. Clip ghế có tiếng được quay trước khi thêm bước nhào đệm.

## Trong game

[Bug](../../ASSET_MANIFEST.md#131--bug) có lưới mới dựng từ đầu trong Blender, má tròn và vân lông mướp cam vẽ theo hướng mọc. Đây là mẫu Ginger đã chọn trong năm mẫu dựng thử. Game nạp đúng một mèo với một bộ lông. Dáng đi bám theo quãng đường thực tế. Đuôi đổi độ cong dần từ gốc đến ngọn. [Ảnh khi chạy tới](walk.webp).

| Nhận nuôi trên máy tính | Mèo cạnh gối, cảm ứng ngang 844 × 390 |
|---|---|
| ![Gợi ý tên Bug](adopt.webp) | ![Ghế khi trời mưa](mobile.webp) |

| Nhảy lên đệm | Quay lại nhìn | Vuốt đầu |
|---|---|---|
| ![Bật lên](jump.webp) | ![Gặp mắt](sit.webp) | ![Chạm đầu](pet.webp) |

![Mèo ngủ khi radio đang phát](radio.webp)

Ảnh đặt tên, màn hình cảm ứng và ghế 844 × 390 lấy từ Playwright trên bản production. Cảnh mưa còn lại từ bản Vite production có bộ ghi tạm, cùng cảnh, ánh sáng, vật liệu và chuyển động trong game. Bản ghi chuẩn bị quan hệ đã nhận nuôi, đặt người chơi trước ghế, dùng lệnh ngồi, phát radio, mô phỏng xoay nhìn rồi vuốt. Góc nhìn thay đổi theo thao tác ghi hình, game không tự quay. Không thêm mã quay phim hay tài sản QA vào bản phân phối.

Dựng clip ở 18 hình/giây theo thời gian mô phỏng, không phải số FPS của máy. Ghép tiếng lấy từ Web Audio trong game vì đồng hồ radio chạy theo thời gian thực. Đoạn cuối giữ ảnh bảng điều khiển khi radio đang phát. Bài [Peace của HoliznaCC0, CC0 1.0](../../ASSET_MANIFEST.md) lấy từ thư viện radio có sẵn trong repo. Bản ghi có mưa và tiếng rừ rừ. Không thay playlist.

Ở bản mới, radio báo đang phát trong 174/174 khung chuyển động, có 0 mẫu chờ và 0 sự kiện kết thúc bài trong bản ghi. Xem [thời gian thực và sự kiện](cost.json). Lượt này không chứng minh việc lặp nhạc liền mạch.

[Bản thử trước](https://github.com/longnv99/slow-life-farm/blob/3fd956ee031fe72a62bfe2e5d6b48f363b9c8b99/docs/evidence/13.1/cost.json) đạt 201/203 mẫu đang phát. Hai khung 248–249 sau khi vuốt báo dừng rồi tự phát tiếp. Thời gian ghi thật vượt độ dài bài Peace khi lặp một bài. Chưa xác minh nguyên nhân hay độ liền mạch trên máy thật. Giữ [ghi chú kiểm tay](../../KNOWN_ISSUES.md).

Ảnh mẫu đặt đầu mèo sát quần jeans, đuôi ôm hông và khay ở bên phải. Bản dựng dời khay 49 cm dọc đệm, giữ góc tự do, kính và điểm mắt 11.7B. Từ góc nhìn dọc ghế, khay ở sau mèo, thấy thêm nội thất và mèo chiếm ít khung hình hơn ảnh mẫu. Bug trên trang GitHub của chủ dự án gợi ý tên, đuôi dựng và thói quen theo dõi phao. [Góc cũ từ 11.7B](../11.7b/README.md).

## Phạm vi chạy

Base `bfc2f5ff99b546a724701427442c97744683ba20`, nhánh `feature/13.1-black-cat-companion`. Phiên `cat131`, Node 24.22.3, Chromium 156.0.8078.79, WebGL 2 phần mềm Mesa llvmpipe qua ANGLE trên Cloud. Dùng wrapper cục bộ giống [ghi hình 11.7](../11.7/README.md) cho cả phát hiện renderer và bài trình duyệt. Runner báo `hardware:false`.

Theo yêu cầu chỉ kiểm thay đổi, mỗi dòng dùng `npm run test:targeted -- --session cat131 --workers 1 --suite <tệp> --name '<bộ lọc>' --reason '<lý do>'`. 42 ca unit và 3 ca Chromium đạt qua các lượt hợp lệ của cả phase. T1/P0 cho từng lượt, một worker, không tự retry. Đối chiếu chi phí riêng bên dưới. Mã sau `run-` giúp đối chiếu nhật ký cục bộ trong `test-results/`. Không cộng trùng ca chạy lại.

| Tệp trong tests/unit | Bộ lọc | Số ca | Lượt |
|---|---|---:|---|
| cat-bond.test.ts | 13.1 cat | 4 | PV3KRQ |
| migration.test.ts | upgrades exactly once without changing | 5 | 28YMBH |
| i18n.test.ts | every catalogue has the same nonempty entries | 1 | jQXOjV, EqsFJB |
| lakeside.test.ts | 11.7 standing targets | 2 | vMGTj2 |
| lakeside.test.ts | 11.7 window lens | 8 | 9iwtHs |
| lakeside.test.ts | 11.7 tea | 2 | JDK1l8 |
| cat-model.test.ts | cat model | 8 | Pr7ldB, G0S9uo trên các bản thử. 075zJe trên lưới mới, BOR2as sau khi thêm lông và ria, VaC18t sau khi thêm hàm |
| cat-navigation.test.ts | 13.1 cat | 6 ban đầu | 1Z9Yto, 4 đạt và 2 lỗi đã kiểm lại |
| cat-navigation.test.ts | 13.1 cat yields, 13.1 cat runs, 13.1 cat waits before joining | 3 đã tính ở trên | DL0qHM, 3yKyzO, Nt3Gks |
| cat-navigation.test.ts | 13.1 cat keeps the flower | 1 | IEzpMV |
| cat-interaction.test.ts | 13.1 cat | 4 ban đầu | TNmg2c, 3 đạt và 1 lỗi đã kiểm lại |
| cat-interaction.test.ts | 13.1 cat purr, 13.1 cat reserves, 13.1 cat responds | 3 đã tính ở trên | pxmqOO, 7aBCbX, YpryWY |
| cat-interaction.test.ts | 13.1 cat voice | 1 | iwdZsO |

### Lỗi phát hiện và kiểm lại

- Cửa dừng khi mèo lùi vào đường quét. Tính lối thoát trên cả cung cửa. Thêm kiểm tra đặt khay hoa lên vị trí mèo và đặt lại sau khi mèo đi.
- Phép đo khoảng dừng lấy mẫu khi mèo còn giảm tốc. Đo tại trạng thái quan sát sau khi chạy đón. Lượt `lKMVIx` sau đó cho thấy mèo chậm tránh mưa. Giảm thời gian chào khi mưa hoặc đêm, tính đường tránh người ngay từ đầu.
- Kiểm tra nhảy ở `kvHEvb` bắt được sai số quay khoảng 4 × 10⁻¹⁶ radian khi bay. Khóa hướng sau khi căn chân, `zkHLlB` qua. Kiểm lại sau khi chỉnh chỗ tiếp đất gần gối hơn.
- Đỉnh tín hiệu rừ rừ trước mixer vượt 1. Giảm biên độ nguồn và kiểm lại đầu, cuối, đỉnh chu kỳ. Typecheck phát hiện thiếu đối số nhấn trong fixture ghế, đã bổ sung.
- Các lượt kiểm góc ghế và model ban đầu cho kết quả xanh trong Vitest nhưng bị runner loại vì đầu vào thay đổi. Không tính các lượt `qf5400` và `8gGO4K`.
- `tests/browser/companion.spec.ts` với bộ lọc `13.1 desktop` kiểm world v6 cũ qua IndexedDB thật, ăn, vuốt, tên gợi ý, đổi tên, bản trước và gọi. Lần `xHqVR3` bấm khi hộp thoại vừa đóng, mã mục tiêu chưa khôi phục. Chờ xác nhận của game sau mỗi thao tác. `EEMCcj` đạt.
- Cùng tệp với `13.1 landscape Low` ở 844 × 390, bật cảm ứng. Dùng phím và chuột để đến ghế, chạm để ngồi, mở/phát/đóng radio, vuốt đổi hướng, vuốt mèo, uống trà và đứng lên. Kiểm trạng thái ẩn, khóa thao tác dùng tay, tình trạng phát của phần tử media, hướng nhìn và độ thân thiết lưu. Lượt `bK3X65` dừng ở kiểm liên kết tài liệu đang viết, `A2pHK3` dừng ở khóa preview của tiến trình đã thoát. Playwright `x2VR9Q` qua nhưng runner loại kết quả vì đầu vào thay đổi. Lượt ổn định `fHEv1o` đạt, 210,9 giây cả runner.

### Đổi sang mẫu tam thể sau `130ffed`

- Giữ cùng phiên và bộ lọc. Chỉ chạy 3 ca model, 1 ca bảng dịch và 2 luồng trình duyệt trực tiếp dùng mẫu mới. Các ca còn lại ở trên là kết quả ban đầu của 13.1. Không đổi thuật toán tìm đường hoặc dữ liệu lưu khi thay model.
- Khi xem tư thế, phát hiện đuôi xoắn khi dựng thẳng, chân bị kéo lệch lúc cuộn. Giữ hướng xoay liên tục dọc đuôi, căn lại khớp chân và hông. Kiểm lại điểm chạm tay, thở và dụi đầu. Ca mới kiểm UV, tổng trọng số, chỉ số xương và biên biến dạng của lưới thực ở năm tư thế. ESLint phát hiện bốn giá trị khởi tạo dư, đã bỏ và kiểm lại riêng tệp.
- `tests/browser/companion.spec.ts`, `13.1 desktop` đạt ở `2ctzxf` trong 62,1 giây. `13.1 landscape Low` đạt ở `IuXSLh` trong 200,8 giây. Cả hai dùng bản dựng mới và một worker.

### Tạo hình và chuyển động mới sau `3fd956e`

- Lưới cũ được thay toàn bộ. Tạo các tiết diện riêng cho đầu, má, tai, thân, bốn chân, cổ và đuôi. Khi giảm số tam giác, giữ thêm các vòng lưới dọc đuôi để tránh gãy góc. Tách ảnh hưởng xương theo vùng UV để bụng không bị kéo theo chân khi chạy hoặc cuộn.
- `cat-navigation.test.ts` với bộ lọc `13.1 cat` đạt 7/7 ở `5kfeVL` sau khi chỉnh hãm bước, hướng quay và quãng đường chân đi. `cat-model.test.ts` với bộ lọc `cat model` đạt 6/6 ở `075zJe` trên lưới mới. Kiểm độ trượt của từng bàn chân dưới 3 mm khi chống trên mặt phẳng ở 20 và 60 Hz, có bước đứng yên. Kiểm tiếp xúc đệm trong sai số 5 mm khi thở. Sau khi thêm các sợi lay, cùng bộ lọc đạt 7/7 ở `BOR2as`. Ca mới kiểm gốc ria cố định, đầu ria trễ theo hướng quay và ẩn cùng các sợi ở mức giữa. Đây là nhịp cập nhật mô phỏng.
- Bản lưới tự dựng trước khi đổi sang Ginger đã qua kiểm nhận nuôi và trải nghiệm ghế ở `hifAxP` và `qoDPgs`. Các giá trị định lượng cho lông và ria ở dưới được đo riêng trên hai bản thử cùng màu tam thể.
- Chuyển sang Ginger theo lựa chọn của chủ dự án. Đổi nhãn và kiểm 11 ngôn ngữ ở `VA8hT6`, thêm đúng một ký tự tiếng Hàn vào phông so với bản thử. Kiểm riêng việc nạp tệp và UV ở `D0ZFlf`. Tên, quan hệ và vị trí ghế giữ nguyên.
- Bản Ginger, `tests/browser/companion.spec.ts` với `13.1 desktop` đạt ở `hoV8yt` trong 74,31 giây, có kiểm nhãn “Mèo mướp cam” trước nhận nuôi. `13.1 landscape Low` đạt ở `i4RWop` trong 219,03 giây. Kiểm tên tệp lưới và lông mới trong manifest ngoại tuyến, đối chiếu hình khi ngồi, nhảy, ngủ và vuốt đầu với video đã quay.

### Bảng chăm sóc và nhận nuôi

![Chạm vào ô tên trên màn hình ngang](touch-adopt.webp)

- Ở 960 × 540, bảng cũ rộng 400 px và bắt đầu ở 6% chiều ngang. Bảng mới rộng 346 px và bắt đầu ở 3,4%. Tên, điểm thân thiết và chân dung ở trên hai nút chăm sóc. Khi đủ thân thiết, phần nhập tên và nút nhận nuôi xuất hiện bên dưới. Chỉ dùng một ảnh WebP thu nhỏ từ model Ginger.
- Chạy lại đúng `13.1 desktop` trên bản production với bảng mới ở `sDctP3` trong 57,07 giây. Đọc bản cũ, cho ăn, vuốt, kiểm chân dung và điểm, đổi tên gợi ý thành Mực, nhận nuôi, kiểm bản trước rồi gọi mèo. Ca mới `13.1 touch adoption` ở `nHAmhz` trong 52,27 giây, cùng tệp trình duyệt. Vào hiên qua điều khiển hiện có, bật cảm ứng 844 × 390 Low. Chạm mở bảng, kiểm vị trí và vùng bấm tối thiểu 44 × 44, chạm ô tên, kiểm tên trống, nhập Nắng rồi chạm nhận nuôi và kiểm dữ liệu lưu.
- Kiểm riêng giao diện với component thật, phiên chơi giả và ảnh nền tĩnh. Thử tiếng Việt, Đức, Bồ Đào Nha ở 960 × 540, 844 × 390, 667 × 320, 568 × 320. Phát hiện vùng nút đóng tràn 12 px, ô tên bị che khi thu chiều cao và chữ cuối của “Streicheln” xuống dòng. Sửa cột nút đóng, cuộn ô đang nhập vào vùng nhìn thấy và điều chỉnh nhãn ở chiều ngang nhỏ. Kiểm lại các trường hợp bị ảnh hưởng. Mở rộng kiểm bố cục bảng nhỏ nhất sang đủ 11 ngôn ngữ. Tiêu đề Nhật vượt chiều cao dòng 2 px. Nới chiều cao dòng, dành thêm chỗ cho nhãn cho ăn và kiểm lại riêng tiếng Nhật. Đối chiếu khi mèo còn hoang, đủ thân thiết và đã được đặt tên dài. Thu chiều cao tới 174 px chỉ mô phỏng bàn phím.
- Clip ghế và ca cảm ứng ở ghế dùng bản Ginger trước lần chỉnh bảng và thêm tiếng kêu. Bảng này đóng trong toàn bộ luồng ghế. Bản dựng sau cùng dùng đúng hai tệp lưới và màu lông đó. Phần sửa giao diện tăng thêm 1.042 byte JS + CSS gzip và 7.078 byte cho chân dung. Đã tính trong bảng dưới.

### Tiếng kêu, cử động miệng và tiếng ngáy

[Clip cận cảnh có âm thanh](voice.mp4) dùng lưới và âm của game trong cảnh studio. Để tiện so khớp, hai tiếng meo ở 0,5 và 3 giây, gần nhau hơn khoảng chờ 6 giây của game. Tăng âm lượng khi dựng clip. Tiếng ngáy ở 7,9 giây theo nhịp thở. Đây là clip riêng với cảnh ở ghế.

- Kiểm lại `cat model` ở `VaC18t` đạt 8/8 với lưới và khớp mới. Đo cằm tại các mức ngậm, mở nửa và mở hết. Miệng ẩn ở mức xa. Hai ca `13.1 cat runs to greet` ở `JmK9Lb` và `13.1 cat waits outside` ở `w7xXfJ` kiểm thời điểm đáp tiếng khi về nhà và qua cửa.
- `13.1 cat voice` ở `iwdZsO` kiểm đồng hồ âm thanh, khoảng cách giữa các lần kêu, chặn tiếng lặp, ngắt tiếng ngáy khi chạm và tháo nguồn âm. Đã sửa kiểu dữ liệu của AudioContext và chỉ số xương sau lần typecheck đầu.
- Ghi trạng thái trực tiếp trong bản production có gắn bộ quan sát. Từ trong cabin, gọi mèo đã nhận nuôi, theo dõi giá trị xương hàm và nguồn Web Audio. Sau đó đặt lại mèo tại điểm xuất phát, ngồi ghế, bật radio, đợi ngủ và vuốt đầu. Có 19 mẫu đang kêu, góc hàm lớn nhất 0,291 radian, 32 mẫu đang ngáy. Hàm khép trong lúc ngủ. Khi vuốt, cả 36 mẫu đều không có nguồn meo hay ngáy đang hoạt động. Tiếng rừ rừ có nguồn riêng. Đây là mẫu theo bước mô phỏng, đồng hồ âm thanh chạy theo thời gian thực.
- [Bộ đếm](cost.json) và chi phí 3D bên dưới dùng bản sau cùng có khớp hàm. Phần miệng thêm 72 tam giác ở mức gần và giữa, 4.244 byte đệm, hai xương. Không tăng lượt vẽ. Tiếng meo và ngáy chung tệp mono, bộ giải mã Chromium 44,1 kHz dùng 467.456 byte PCM. Tải một lần khi mèo đến gần và hiệu ứng âm thanh đang bật.

## Chi phí tăng thêm

Hai bản Vite production cùng cấu hình, không tính ảnh và clip review. Nén từng tệp bằng gzip mức 6. JSON là tổng chín bảng tải riêng, mỗi người chơi chỉ tải ngôn ngữ cần dùng. So sánh khi dựng một khung hình đứng yên ở ghế, Low 960 × 540, sau khi tài nguyên đã nạp. Trong cùng tick, render cảnh chính một lần ẩn và một lần hiện nhóm mèo, giữ nguyên vật thể khác. Dùng bộ đếm Three.js, không tính các lượt phản chiếu.

| Hạng mục | Trước | Sau | Chênh lệch |
|---|---:|---:|---:|
| JS + CSS (B) | 1.981.949 | 2.028.480 | +46.531 |
| JS + CSS gzip (B) | 596.444 | 613.475 | +17.031 |
| Bảng ngôn ngữ gzip (B) | 164.547 | 168.108 | +3.561 |
| Phông chữ (B) | 497.504 | 501.688 | +4.184 |
| Tiếng meo và ngáy MP3 (B) | 0 | 16.464 | +16.464 |
| Chân dung giao diện WebP (B) | 0 | 7.078 | +7.078 |
| Lưới + màu lông (B) | 0 | 258.944 | +258.944 |
| Lưới + màu lông gzip (B) | 0 | 226.063 | +226.063 |
| Lượt vẽ cảnh chính | 73 | 75 | +2 |
| Tam giác cảnh chính | 676.427 | 688.647 | +12.220 |

Bug dùng một lưới 49 xương. Ba mức có 12.020, 5.686 và 1.100 tam giác, chưa tính bóng tiếp xúc 200 tam giác ẩn ở mức xa. Tổng bộ đệm thuộc tính và chỉ mục là 474.328 byte. Lưới đóng gói 144.036 byte và màu lông WebP 768 × 768 sRGB 114.908 byte. Ảnh giải mã RGBA8 cần 2.359.296 byte trước mipmap. Không phát sinh texture mới khi ẩn rồi hiện mèo trong cùng khung sau khi tải. Mức xa cập nhật tối đa 5 lần/giây, tăng lên 10 khi chạy. Mức giữa tối đa 20 lần/giây. Khi ra ngoài khung, bỏ cập nhật xương trừ lúc cần theo dõi vị trí đầu để vuốt.

So với bản tam thể thử ở `3fd956e`, lưới và màu lông tăng 51.730 byte. Số lượt vẽ không đổi, tăng 288 tam giác ở mức gần và tăng 1.816 byte bộ đệm. Các bộ lông khác, GLB và thư viện 3D để xem thử nằm ngoài game.

Riêng chuyển động lông và ria, so cùng cảnh với bản đã có vân lông nhưng chưa thêm sợi lay. Hai khớp điều khiển đầu ria và 38 cụm lông nhỏ. Ở gần, thêm 228 tam giác, 11.248 byte bộ đệm hình học và 855 byte JS và CSS gzip. Giữ nguyên lượt vẽ, ảnh lông và số tam giác ở mức giữa và xa. Bộ đệm vẫn được giữ khi đổi mức. Không dùng mô phỏng vật lý cho từng sợi.

Đo riêng ở ghế khi mèo ngủ, 900 bước 1/60 s, 90 lần xét hành vi. Cập nhật AI và khớp ở gần mất tổng 41,5 ms trên CPU Cloud trong một mẫu. Chưa tính vẽ, âm thanh, React hay các luồng khác. Không dùng để suy FPS, VRAM hay hiệu năng GPU thật.

[Chi tiết bộ đếm và dung lượng](cost.json). Nguồn rừ rừ khi phát có 36.000 mẫu Float32 mono (144.000 byte), ngắt và tháo node khi dừng. Không tạo bóng thời gian thực riêng trên Mobile Low.

### Phạm vi xác nhận

- CAT-01 đến CAT-06 đã có bằng chứng cục bộ. Development Acceptance chờ review theo phạm vi hẹp. Ngoại hình dùng mẫu mướp cam tự dựng, tư thế và tiếp xúc tay chờ review mỹ thuật. Release Acceptance PARTIAL, giữ các nghĩa vụ còn mở của 11 và v1.0.0.
- `npm run typecheck`, ESLint `--max-warnings 0` trên từng .ts, .tsx và .mjs thay đổi, `npm run build`, `git diff --check`. Vite vẫn cảnh báo các chunk JS vượt 500 kB như ở base. [Đối chiếu tập ký tự](fonts.json) giữ nguyên ký tự cũ, bổ sung 36 ký tự Nhật, Hàn, Trung. Chưa kiểm thủ công mọi tổ hợp ngôn ngữ và bàn phím nhập tên.
- Tập trung vào thay đổi theo chỉ định. Không chạy D108 diện rộng, changed, final, delta, toàn unit, toàn E2E, regression hoặc benchmark. Bộ chọn có thêm ca trong `scripts/test-strategy.test.mjs`, nằm ngoài các suite mà `test:targeted` nhận.
- Chưa đo trên Android Low hay iPhone, chưa kiểm Safari iOS, GPU, độ trễ cảm ứng, chạy dài, bàn phím ảo hoặc độ cân bằng tiếng meo, ngáy và rừ rừ trên loa thật. Trước phát hành, kiểm lại các tương tác trên tại thiết bị, mức âm của radio và thao tác mở cửa khi mèo ở ngoài. Lượt targeted không sinh hàng đợi phần cứng D108.

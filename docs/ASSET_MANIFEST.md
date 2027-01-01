# Asset manifest

## CC BY-NC 4.0

Chủ thể cấp phép là Long Nguyen (Snoopy). Chỉ các tệp sau được cấp [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) theo [giấy phép tài nguyên](../ASSET_LICENSE.md). Bảng này xác định phạm vi tái sử dụng cho phiên bản hiện tại. Các ghi chú sản xuất và quyền tích hợp vào game ở bên dưới giữ nguyên giá trị lịch sử.

| Tài nguyên của Slow Life | Tệp được phép sử dụng lại |
|---|---|
| Vân gỗ do dự án tạo, D100 và D102 | [storePine.webp](../src/render/storePine.webp), [highlandPine.webp](../src/render/highlandPine.webp) |
| Mèo Bug, lưới, bộ lông và chuyển động gốc của bản Ginger | [bug.bin](../src/render/cat/bug.bin), [ginger.webp](../src/render/cat/ginger.webp), [motion.json](../src/render/cat/motion.json) |
| Chân dung mèo Bug | [ginger-portrait.webp](../src/ui/ginger-portrait.webp) |
| Minh họa hồ câu cá 13.5 | [fishing-lake.svg](../src/ui/cozy/fishing-lake.svg) |

[Mã nguồn](../LICENSE) và [thành phần bên thứ ba](../THIRD_PARTY_NOTICES.md) có điều khoản riêng. Giấy phép trên không bao gồm các tệp khác trong cùng thư mục.

## D180 · Cài đặt và thẻ cá

Dấu lên/xuống là nét SVG nội tuyến trong CSS, dùng lại hình cá hiện có. [Ảnh kiểm tra](evidence/mobile-ui-fit/README.md) nằm ngoài build game.

## D179 · Cloud Save

Tái dùng biểu tượng rương. [Ảnh và clip](evidence/16/README.md) chỉ thuộc tài liệu. Không thêm tài nguyên hình ảnh hoặc âm thanh vào game.

## D178 · Biểu tượng Slow Life

Xuất PNG nền đục từ [lake.svg](../public/lake.svg) của dự án bằng Inkscape. [Apple Touch 180](../public/apple-touch-icon.png), [192](../public/icon-192.png), [512](../public/icon-512.png) và [512 có vùng an toàn cho mặt nạ](../public/icon-maskable-512.png) nặng tổng cộng 32.122 B. [Manifest](../public/manifest.webmanifest) thêm 549 B. Không thêm nguồn ngoài hay thay đổi phạm vi cấp phép.

## 15 · Đà Lạt in Bloom

[Hoa và cây mới](../src/render/bloom/) dùng lưới dựng bằng mã, màu đỉnh và hai atlas CanvasTexture tự vẽ khi dựng cảnh. Atlas cây 512 × 512 dùng chung hai loài, cỏ hồng 512 × 256, khoảng 2 MiB RGBA8 kể cả mip. [Cẩm tú cầu và cúc dại](../src/render/flowers.ts) dùng mesh instanced. [D176](evidence/15/optimization/README.md) giữ nguyên hai atlas, dùng FP16 cho màu và thuộc tính chuyển động của các cụm, SNORM16 cho pháp tuyến. Không có ảnh ngoài đóng gói, không thêm dependency hoặc request ảnh. [Nguồn quan sát](evidence/15/README.md#tham-khảo).

## 14 · Cabin Overhaul

- [D174](evidence/14/direct/README.md) thêm công tắc hổ phách trên [đế công tắc hiên](../src/render/fixtures.ts) và dây đồng ở [đèn đầu giường](../src/render/bedroom.ts). Hình học thủ tục, không thêm tệp tải, đèn hay texture. Giữ bảng màu và vải cũ trong bộ đọc tùy chọn thiết bị.

- [Rèm, khung kính trượt và chăn sofa](../src/render/comfort.ts), [củi](../src/render/hearth.ts), [bảng ghim](../src/render/bedroom.ts) và [tám món mới cùng bát, cốc](../src/render/kitchen.ts) dùng hình học dựng bằng Three.js. Nội thất giữ vân gỗ và thảm của dự án. [Bốn mẫu vải](../src/render/upholstery.ts) vẽ lại trên cùng texture 128 × 128 khi đổi chất liệu. Quần dùng mẫu riêng. Bụi nắng, ảnh đèn trên kính và than hồng do shader tạo.
- [Bể](../src/render/aquatics/cove.ts) dùng chung `cove.bin` cho Vịnh xanh, Bờ sỏi, Vườn đá và Lau đỏ. Giữ lưới và atlas cá D172. [Bug](../src/render/cat/index.ts) dùng lại lưới, lông, bộ xương và tư thế Ginger.
- [Kệ sách](../src/ui/memories/Bookshelf.tsx) dùng biểu tượng Cozy, dữ liệu trong game và hai truyện ngắn viết cho dự án. [Tường kỷ niệm](../src/render/photoLineWall.ts) ghép ảnh ghim của người chơi với ghi chú, hoa ép và huy hiệu vẽ bằng Canvas. Khi radio đang phát, [ảnh chụp](../src/memories/lens.ts) chỉ lưu mã và tên bài hát trong phần thông tin nhạc.
- [Báo thức](../src/audio/farm.ts) tổng hợp bằng Web Audio qua kênh hiệu ứng. Không thêm tệp nhạc, mô hình, ảnh mẫu hoặc thư viện ngoài.

## D172 · Bể thủy sinh C và cá

- [Chuyển động sau PR #57](evidence/fishing-c/motion/README.md) giữ nguyên dữ liệu Blender, lưới hai mức và atlas. Vật liệu đàn nhận thêm hai số cho mỗi vị trí, gồm độ cong thân và kiểu vây. Không thêm tệp tải trong game. Ảnh đối chiếu chỉ nằm trong tài liệu.

- Chủ dự án cung cấp `Slow-Life-Fishing-C.zip`. [Bảng chạy trong game](../src/fishing/balance.json) ghép các trường cần thiết của JSON 03, 04 và 05–07. Tên và tạo hình đối chiếu danh mục cùng các tranh trong gói. Không đóng gói mã demo, ảnh mẫu hoặc ZIP.
- [cove.bin](../src/render/aquatics/cove.bin) 637.612 byte giữ tủ gỗ, thanh đèn và mép kính từ `ref/tank-empty.glb`. [Công cụ dựng](../tools/aquatics/cove.mjs) tạo nền cát, đá, lũa cong và cụm lá, tính che sáng theo 52 hướng rồi lượng tử hóa. Ba mức 30.979, 10.447 và 2.529 tam giác dùng chung 30.833 đỉnh. [Vân vật liệu](../tools/aquatics/optics.mjs) RGBA 128 × 128 nằm cuối cùng tệp, dùng chung cho [bể và kính](../src/render/aquatics/cove.ts).
- Tạo lại từ thư mục gốc bằng `node tools/aquatics/cove.mjs /path/to/ref/tank-empty.glb` sau `npm ci`. Dùng đúng GLB trong gói C và meshoptimizer 1.1.1 có trong lockfile. Công cụ ghi đè cove.bin. SHA-256 của bản này là `2e05b80c8e6479668e9605bd3a1e355164bdf244dde60f53ddf70b043111653d`.
- Tất cả 90 biến thể thuộc 30 loài được [dựng trực tiếp trong Blender 4.3.2](../tools/aquatics/studio/sculpt.py) bằng BMesh. [Neon](../tools/aquatics/studio/neon.py), [Shubunkin](../tools/aquatics/studio/shubunkin.py) và [Betta đuôi tưa](../tools/aquatics/studio/betta.py) giữ dáng đã duyệt. Các họ còn lại được tạo theo tiết diện, cấu trúc đầu và vây riêng trong [stream](../tools/aquatics/studio/stream.py), [ornamental](../tools/aquatics/studio/ornamental.py), [lagoon](../tools/aquatics/studio/lagoon.py) và [river](../tools/aquatics/studio/river.py). [Dụng cụ tạo hình dùng chung](../tools/aquatics/studio/loft.py) nội suy tiết diện, nối màng vây, tạo mắt, nắp mang và râu. Không dùng hình học xuất từ game làm nguồn Blender.
- [Bộ vẽ hoa văn](../tools/aquatics/scales.mjs) dùng [bảng ô chung](../src/render/aquatics/tiles.ts). [scales.webp](../src/render/aquatics/scales.webp) 1.880 × 1.008, 353.248 byte. [portraits.webp](../src/render/aquatics/portraits.webp) 1.600 × 1.296, 292.424 byte. Chân dung dựng từ cùng lưới xuất cho game. Giữ [vật liệu và nhịp vây](../src/render/aquatics/shoal.ts), [chuyển động](../src/render/aquatics/swim.ts) và kích thước atlas.
- [sculpt.bin](../src/render/aquatics/sculpt.bin) 519.153 byte. FIN2 có hai địa chỉ cho mỗi ô, trỏ đến 94 khối nén độc lập gồm 47 dáng ở hai mức. Đỉnh có 18 byte lượng tử hóa theo tọa độ, pháp tuyến, màu sRGB, UV cục bộ, độ uốn và vân. Tách các byte cùng vị trí thành dải, mã hóa chênh lệch chỉ mục rồi nén zlib. [Bộ đọc](../src/render/aquatics/sculpt.ts) giải nén theo yêu cầu qua fflate 0.8.3 đi kèm Three.js ([MIT](../public/credits.txt)). Không thêm gói npm. Tổng bốn tệp 1.802.437 byte, tăng 264.873 byte so với `0e8c9b2`.

[Chỉnh mức chi tiết khi ngắm](evidence/fishing-c/tankfix/README.md) dùng lại nguyên tệp FIN2 và hai atlas. Bộ đọc cho phép ghép hai mức trong một đàn, theo chiều dài hiển thị. Không thêm tài nguyên tải khi vào game.

[Bể 300 điểm](evidence/fishing-c/capacity/README.md) giữ nguyên tủ, kính, 90 dạng cá và hai mức lưới. Các giá trị nửa chiều cao và nửa chiều rộng trong `swim.ts` lấy từ hai mức FIN2, gồm khoảng dao động của vây khi bơi. Đối chiếu lại các số này khi thay lưới cá.

Biểu tượng [Album](../src/ui/cozy/album.webp) do dự án dựng trong Blender 4.3.2, kết xuất Cycles, bìa xanh với lò xo đồng và ảnh phong cảnh. WebP nền trong 208 × 187, 20.176 byte. Game chỉ tải ảnh tĩnh khi hiển thị biểu tượng. Không dùng tài nguyên ngoài.

Tạo lại sau `npm ci`, với Blender 4.3.2 và ImageMagick 7.1.1-43 có lệnh `convert`. Thư mục chứa tệp .blend cần có sẵn. Thay đường dẫn ví dụ bằng vị trí riêng khi cần. Chạy từ thư mục gốc.

```sh
node tools/aquatics/scales.mjs
blender -b -t 1 -noaudio --python-exit-code 1 -P tools/aquatics/studio/sculpt.py -- build /tmp/Slow-Life-Blender-90.blend
blender -b /tmp/Slow-Life-Blender-90.blend -t 1 -noaudio --python-exit-code 1 -P tools/aquatics/studio/sculpt.py -- export src/render/aquatics/sculpt.bin
node tools/aquatics/portraits.mjs
```

Lệnh `build` tạo mới tệp nguồn với ảnh màu đã nhúng, camera, nhóm đỉnh và hai collection, mỗi collection có 90 đối tượng theo mã biến thể. Bật Mobile và ẩn Detail để sửa lưới gọn. Sau khi chỉnh tay, lưu rồi chạy hai lệnh cuối. Lệnh `export` lấy lưới gốc theo tọa độ cục bộ. Áp dụng modifier trước khi xuất và giữ UV trong ô của dạng tương ứng. [Công cụ tạo chân dung](../tools/aquatics/portraits.mjs) tạo lại cả hai WebP từ bảng màu và lưới của game. [Đối chiếu hình và chi phí](evidence/fishing-c/school/README.md).

## 13.6 · Gỗ và biển chỉ đường

- [Biển](../src/render/signage.ts) dùng 15 biểu tượng Path2D gốc, chữ theo hệ font Mali và font bổ sung đang đóng gói. Atlas Canvas 1024 × 1024 dùng lại ảnh highlandPine. Chi tiết đinh tán và viền khắc vẽ trực tiếp vào từng ô. Dựng lại khi đổi ngôn ngữ hoặc tải xong font, vân gỗ.
- [Dây thừng](../src/render/Deck.tsx) dùng một tile RGBA 64 × 64 tạo khi khởi tạo, lặp theo độ dài dây. Ván và mặt ngoài công trình dùng lại highlandPine.webp và storePine.webp. Không thêm tệp tải, phụ thuộc hoặc giấy phép bên ngoài. Mã và hình vẽ mới theo quyền dự án. [Chụp đèn bến](../src/render/lanternModels.ts) dùng lại chụp vintage 13.4. Vòng dây và nút buộc trên sáu trụ cầu dùng cùng một vật liệu, bỏ màu đỉnh riêng ở góc đèn.
- [Ảnh đối chứng](evidence/13.6/refinement/README.md) lấy từ cảnh kết xuất trong trình duyệt. Bốn WebP trong `Slow-Life-13.6-References.zip` chỉ dùng để đối chiếu, không nhập vào kho hay game. Không đưa ảnh QA hay công cụ quan sát vào dist.

## 13.5 · Hồ thu nhỏ và nước câu cá

[Bản sửa PR #53](evidence/13.5/fixes/README.md) tái sử dụng shader hồ, lưới cá, phao và bộ hạt. Không thêm tài nguyên vào game. Ảnh và video cập nhật ghi trực tiếp từ bản production.

[Hồ](../src/ui/cozy/fishing-lake.svg) là SVG gốc 4.394 byte với bến, đồi, thông và phản chiếu, dùng làm nền tĩnh. Phao vẽ bằng CSS. Dùng lại Mali, các ảnh rod, cancelGold, reelIn và fish của Cozy, cùng lưới cá và hạt có sẵn. Hình cá chìm, sóng và vệt kéo do shader hồ tạo. Cùng quyền với mã nguồn. ZIP chỉ tham khảo, không nhập vào game. [Minh chứng](evidence/13.5/README.md) lấy từ bản production, ngoài dist.

## 13.4 · Đèn ngoài trời và thường xuân

[Shamrock](evidence/13.4/shamrock/README.md) dùng bốn hình lá ba thùy tự vẽ, hai lá trưởng thành và hai lá non. Giữ cùng kích thước atlas. Ảnh và số đo nằm ngoài gói chạy.

[Bản sửa PR #52](evidence/13.4/fixes/README.md) điều chỉnh hai nhánh, giữ atlas và vật liệu dùng chung. Minh chứng riêng cho góc ghế, ngắm bầu đèn, chậu và Creative nằm ngoài bản phát hành.

- [Hai mẫu đèn](../src/render/lanternModels.ts) dựng trong Three.js bằng thanh gỗ vát cạnh, khối tiện, ống và kính. [Vật liệu](../src/render/lanterns.ts) dùng màu đỉnh, vân gỗ sẵn có và shader cho dây tóc, lửa, độ sáng, gió.
- [Chậu và đất](../src/render/ivyPlanter.ts), [thân và lá](../src/render/windowIvy.ts) là hình học gốc. [Atlas lá](../src/render/ivyAtlas.ts) vẽ bốn biến thể bằng Canvas 256 × 256 tại chỗ. Không thêm tệp tải ngoài, thư viện, nhạc hoặc tài nguyên cần giấy phép bên thứ ba.
- Bốn ảnh do chủ dự án cung cấp dùng để tham chiếu. [Minh chứng](evidence/13.4/) lấy trong game và nằm ngoài gói chạy.

## 13.3 · Thiên nhiên bên hồ

- [Chim](../src/render/living/birdsModel.ts) và [bướm](../src/render/living/butterfliesMesh.ts) là hình học gốc tạo trong Three.js, tô màu đỉnh, dùng chung dữ liệu giữa các cá thể. Chuyển động dùng xương cho chim và shader cánh cho bướm. Không cần tải GLB hoặc texture mới.
- Đom đóm và sương dùng mặt phẳng instanced. Cầu vồng và sao băng nằm trong [shader trời](../src/render/sky.ts). [Tiếng chim đậu](../src/audio/soundscape.ts) tổng hợp tại chỗ bằng Web Audio qua kênh môi trường.
- Mười hai ảnh trong `Slow-Life-13.3-Nature.zip` do chủ dự án cung cấp chỉ dùng để đối chiếu mỹ thuật. [Ảnh và clip QA](evidence/13.3/) lấy từ game, nằm ngoài bản phân phối.

- [Gợn mưa](../src/render/water.ts) dùng mặt phẳng instanced và shader sinh tại chỗ, không cần texture. [Ảnh và video so sánh](evidence/13.3/rain/README.md) chỉ phục vụ QA.
- [Lưới sóng](../src/render/waves.ts) tạo theo biên độ và dùng lại đến khi đổi cấu hình hoặc rời cảnh. [Ảnh kiểm tra PR #50](evidence/13.3/review/README.md) lấy từ WebGL. Shader tạo bọt trong lượt vẽ nước hiện có. [Đối chiếu hai góc máy](evidence/13.3/rain/wind/README.md) nằm ngoài bản phân phối.
- [Bug vờn bướm](evidence/13.3/bug/README.md) dùng lại bộ xương, lông và bóng tiếp xúc của 13.1 cùng bướm của 13.3. [Chuyển động](../src/render/cat/play.ts) điều khiển xương theo vị trí bướm. Không thêm tệp mô hình, texture hay âm thanh.

## 13.2 · Máy ảnh và album

- [Camera.glb](../src/render/Camera.glb) do chủ dự án cung cấp trong gói 13.2. Dùng nguyên tệp 244.208 byte, 10.384 tam giác, 8 primitive. Nút `Shutter` và mốc `PhotoExit` điều khiển hoạt ảnh. [Vật liệu và dây đeo](../src/render/instantMaterials.ts), biểu tượng công cụ, tư thế tay và dây treo ảnh được dựng trong dự án.
- [Album.webp](../src/ui/memories/Album.webp) là nền sổ trống 1672 × 941, 300.442 byte, từ cùng gói. Tất cả ảnh trên giấy và trong sổ lấy từ game. Không đóng gói mẫu phong cảnh, HTML thử, ảnh đôi tay hay mã Blender.
- Nguồn của hai tệp là gói do chủ dự án giao để tích hợp. Chưa có văn bản cấp phép phân phối độc lập kèm gói. Kiểm quyền trước phát hành công khai.
- [Desk.webp](../src/ui/memories/Desk.webp) 960 × 540, 65.454 byte. Dùng ImageGen xóa sổ khỏi nền do chủ dự án cung cấp để lộ mặt bàn khi bìa đóng. Giữ nguyên `Album.webp` cho các trang bên trong.
- [Cover.webp](../src/ui/memories/Cover.webp) 600 × 720, 137.376 byte. Bìa da họa tiết hồ và rừng thông ép nhũ do ImageGen tạo cho dự án. Gáy, mép và đường chỉ được dựng bằng CSS. Hai ảnh trang trí này không đi vào dữ liệu ảnh của người chơi.

## 13.1 · Bug

**CAT-13.1 · Bug** là mèo mướp cam do Slow Life tạo cho game. [Ghi công trong game](../public/credits.txt).

- [Chuông vòng cổ](../src/audio/ginger-bell.mp3) tạo bằng OpenAI Sound. Chọn hai tiếng chuông đồng nhỏ, giảm âm cao, điều chỉnh cao độ và ghép thêm một tiếng đôi. MP3 mono 24 kHz, 64 kb/s, 11.180 byte. [Trình phát](../src/audio/catBell.ts) dùng chung một bộ đệm cho cả ba tiếng. [Clip và kiểm thử](evidence/13.1/collar.md).
- [Hạt rơi và tiếng nhai](../src/audio/ginger-meal.mp3) tạo riêng bằng OpenAI Sound. Chọn một đợt hạt nảy trên gỗ và năm nhịp nhai, lọc tạp âm, tách từng tiếng, thêm các nhịp nảy nhẹ và cân âm. MP3 mono 24 kHz, 64 kb/s, 12.716 byte. [Trình phát](../src/audio/catMeal.ts) dùng chung một bộ đệm trong phiên âm thanh. [Clip và kết quả kiểm tra](evidence/13.1/hand-feed.md).
- Dựng lưới mới trong Blender bằng cách nối các tiết diện nội suy theo đường cong Catmull–Rom. Tạo hình tai và phần nhô của mõm trực tiếp trên lưới. Tạo UV mới, vẽ vằn cam, yếm và chân màu kem và các nét lông theo chiều mọc. [Bản đồ màu](../src/render/cat/ginger.webp) sRGB 768 × 768 WebP, 114.908 byte.
- [Lưới](../src/render/cat/bug.bin) 144.036 byte. Từ 20.520 tam giác trong Blender, rút gọn ngoại tuyến bằng meshoptimizer có xét pháp tuyến và UV. Ba mức gần, giữa và xa dùng chung 4.330 đỉnh với các bộ chỉ mục tương ứng 8.308, 3.050 và 1.100 tam giác. [Bộ đọc](../src/render/cat/body.ts) ghép [mặt và phụ kiện](../src/render/cat/face.ts) vào cùng lưới hoạt ảnh 50 xương. [Các động tác lúc nghỉ](../src/render/cat/habits.ts) tách chuyển động lưỡi khỏi hàm bằng một xương gắn vào các đỉnh có sẵn. [Chi phí so với 49 xương](evidence/13.1/habits.md).
- [Chân dung Ginger](../src/ui/ginger-portrait.webp) dùng cho bảng chăm sóc, render riêng từ cùng lưới trong Blender, nền trong suốt, WebP 160 × 160, 7.078 byte. Biểu tượng bát ăn, ngôi nhà, tim và bút vẽ bằng SVG nội tuyến.
- Sau khi ghép chi tiết, ba mức lần lượt có 12.020, 5.686 và 1.100 tam giác. Tính thêm bóng tiếp xúc 200 tam giác ở hai mức đầu, tổng là 12.220, 5.886 và 1.100. [Chuyển động](../src/render/cat/index.ts) dùng [mẫu bước chân và tư thế ngủ](../src/render/cat/motion.json) cùng [tay góc nhìn thứ nhất](../src/render/careRig.ts).

Bản thử [`3fd956e`](https://github.com/longnv99/slow-life-farm/blob/3fd956ee031fe72a62bfe2e5d6b48f363b9c8b99/docs/ASSET_MANIFEST.md#131--calico-cat) từng dùng Calico Cat của AaronRydning theo CC BY 4.0. Bản hiện tại dùng lưới, UV và bộ lông Ginger do Slow Life tạo từ đầu.

[Tiếng rừ rừ](../src/audio/purr.ts) tổng hợp tại máy bằng Web Audio, mono 12 kHz, chu kỳ 3 giây. [Dùng lại một AudioBuffer](evidence/13.1/hotfix.md) 144.000 byte từ lượt phát đầu đến khi đóng phiên âm thanh. [Dấu chân mèo](../src/ui/Companion.tsx) là SVG nội tuyến. [Tiếng meo và ngáy](../src/audio/ginger-voice.mp3) tạo riêng bằng OpenAI Sound. Cắt, chỉnh thời lượng và âm lượng, thêm rung cổ họng cho nhịp ngáy rồi ghép thành MP3 mono 24 kHz, 16.464 byte. [Trình phát](../src/audio/catVoice.ts) dùng Web Audio, cùng bộ trộn hiệu ứng vật nuôi. Không đổi nhạc. [Ảnh và video review](evidence/13.1/README.md) nằm ngoài bản dựng game.

[Phông và SHA-256](evidence/13.1/fonts.json) · Fontsource 6.0.0, SIL OFL 1.1. Giữ toàn bộ ký tự cũ, thêm 9 ký tự Zen Maru Gothic 500, 10 ký tự Jua 400 và 17 ký tự ZCOOL KuaiLe 400. Tổng tăng 4.184 byte WOFF2. Dấu phẩy và dấu chấm than trong bản tiếng Hàn dùng Mali có sẵn.

## v1.0.0 · README

[English title screen](images/slow-life.webp) captured from the production build at 1440 × 810, V2, DPR 1. This WebP is documentation only and stays outside the game bundle.

## 11.7G · Thư gửi Zuly

[Chi tiết phông và SHA-256](evidence/11.7g/fonts.json). Dùng lại Fontsource 6.0.0 theo D150 và giấy phép SIL OFL 1.1. Giữ toàn bộ ký tự cũ, thêm 6 ký tự Zen Maru Gothic 500, 6 ký tự Jua 400 và 12 ký tự ZCOOL KuaiLe 400. Tổng tăng 3.140 byte WOFF2. Giữ nguyên Mali, Caveat và các hình trên thư.

## 11.7F · The Last Tram

[Bản nhạc riêng cho menu](../public/audio/the-last-tram.mp3) · 24 ô nhịp 4/4, 96 BPM, 60 giây âm thanh sau giải mã. MP3 stereo 48 kHz, 192 kbps, 1.441.242 byte. Tệp ở ngoài thư mục nhạc radio. [Ghi công trong game](../public/credits.txt).

- Vibraphone từ [Versilian Community Sample Library](https://github.com/sgossner/VCSL) của Versilian Studios, CC0.
- Contrabass từ [SneakyBass](https://github.com/sfzinstruments/karoryfer.sneakybass) của Karoryfer, CC0.
- Phần piano dùng mẫu Yamaha C5 từ [Salamander Grand Piano v3](https://rytmenpinne.wordpress.com/sounds-and-such/salamander-grandpiano/) của Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Đã chỉnh âm sắc, âm lượng và độ vang khi phối bài.
- Bộ gõ tổng hợp. Hai biểu tượng nhạc dùng SVG nội tuyến, quả địa cầu dùng lại từ bộ chọn ngôn ngữ.

## 11.7E · A little world for Zuly

Từ `Slow-Life-For-Zuly.html` do chủ dự án cung cấp. Giữ nguyên [Caveat Regular](../src/ui/cozy/fonts/caveat-400.woff) 13.312 byte, [SIL OFL 1.1](../public/caveat.txt), các nét [chữ ký và tim](../src/ui/Dedication.tsx) cùng [dấu bưu điện](../src/ui/cozy/postmark.svg). Tái sử dụng Mali, nền menu, nhà, lá và hoa trong game. Không tải tài nguyên bên ngoài.

## 11.7C · D159

[Điện thoại và mũi tên](../src/ui/PhoneOverlay.tsx) là SVG nội bộ, dùng lại hình lá và cảnh hiện có. [Ba subset OFL](evidence/11.7c/fonts.json) từ Fontsource 6.0.0 giữ tập ký tự cũ và thêm 평, 폰, 宁, 安. Tổng tăng 380 byte. Không thêm thư viện hay tài nguyên mạng. [Ảnh và video](evidence/11.7c/README.md) chỉ dùng cho review.

## 11.7B · D158

[Đùi và đầu gối mặc jeans](../src/render/windowSeat.ts) dựng bằng các tiết diện, đường may và màu đỉnh. Dùng chung texture vải thủ tục của nội thất. Đệm, gối, khay gỗ và radio dùng hình học cục bộ. Không thêm tệp runtime, nhạc hay phông chữ. Ba PNG trong `Slow-Life-Ghe-Cua-So.zip` chỉ làm mẫu đối chiếu. [Ảnh WebP từ game](evidence/11.7b/README.md) nằm ngoài bản phát hành.

<a id="radio-sources"></a>

## 11.7D · Nhạc và radio trên khay

[Playlist](../public/music/playlist.json) gồm **14 bài**, 63.279.984 byte MP3, tổng thời lượng theo playlist 44 phút 04,224 giây. Mỗi bài có một ảnh bìa riêng. Ảnh hồ mặc định vẫn dùng khi bìa thiếu hoặc lỗi. Máy giữ nguyên hình học và vật liệu. [Ảnh góc máy](evidence/11.7d/README.md), [QA nhạc](evidence/11.7d/music.md) và [ảnh kiểm tra giao diện radio](evidence/11.7d/focus.md) nằm ngoài bản phát hành.

Đã tải lần lượt bằng nút Download trên trang FMA sau khi đăng nhập. Giải mã hết `fma-001` trước khi tải bài tiếp theo. Chỉ phục vụ tệp cục bộ, không hotlink hoặc tải khi build. Đã bỏ trường ảnh ID3 của 009 và 012–015, gồm ảnh có giấy phép riêng trên album 014. Lần nhập đầu giữ nguyên âm thanh. Để [giảm dung lượng bản dựng](evidence/11.7d/compression.md), chỉ chuyển 12 tệp 320 kbps xuống 192 kbps bằng FFmpeg. Hai tệp gốc `fma-009` và `fma-015` giữ nguyên. Cột giây lấy từ playlist, cột byte tính trên tệp hiện tại.

| ID | Bài và nguồn FMA | Nghệ sĩ | Giấy phép | Ngày kiểm tra | Giây | Byte |
|---|---|---|---|---|---:|---:|
| `fma-001` | [Peace](https://freemusicarchive.org/music/holiznacc0/townies/peace/) | HoliznaCC0 | CC0 1.0 | 29/12/2026 | 172.095 | 4131525 |
| `fma-002` | [Lovebug](https://freemusicarchive.org/music/zane-little/-2/lovebug/) | Zane Little | CC0 1.0 | 29/12/2026 | 172.826 | 4149186 |
| `fma-003` | [nouvelle vague.](https://freemusicarchive.org/music/oji/single/nouvelle-vague/) | oji | CC0 1.0 | 29/12/2026 | 125.989 | 3024351 |
| `fma-004` | [Always and Forever](https://freemusicarchive.org/music/zane-little/-2/always-and-forever/) | Zane Little | CC0 1.0 | 29/12/2026 | 136.072 | 3267084 |
| `fma-005` | [City Blues](https://freemusicarchive.org/music/holiznacc0/jesus-i-love-you-but-i-hate-myself/city-blues/) | HoliznaCC0 | CC0 1.0 | 29/12/2026 | 300.460 | 7212302 |
| `fma-007` | [Sparks](https://freemusicarchive.org/music/zane-little/-2/sparks/) | Zane Little | CC0 1.0 | 29/12/2026 | 160.836 | 3861422 |
| `fma-008` | [Won't Need Money Where I'm Going](https://freemusicarchive.org/music/holiznacc0/mouth-music/wont-need-money-where-im-going/) | HoliznaCC0 | CC0 1.0 | 29/12/2026 | 280.272 | 6727680 |
| `fma-009` | [Open Up Your Eyes](https://freemusicarchive.org/music/bob-a-feldman-16/single/open-up-your-eyes/) | Bob A. Feldman | CC0 1.0 | 29/12/2026 | 143.491 | 2498750 |
| `fma-010` | [Maggie The Mut](https://freemusicarchive.org/music/holiznacc0/townies/maggie-the-mut/) | HoliznaCC0 | CC0 1.0 | 29/12/2026 | 239.151 | 5740877 |
| `fma-011` | [Butterflies](https://freemusicarchive.org/music/zane-little/-2/butterflies-1/) | Zane Little | CC0 1.0 | 29/12/2026 | 218.749 | 5251345 |
| `fma-012` | [ballade en forêt](https://freemusicarchive.org/music/oji/fawm-2025/ballade-en-foret/) | oji | CC0 1.0 | 29/12/2026 | 109.819 | 2637198 |
| `fma-013` | [rooms for music.](https://freemusicarchive.org/music/oji/single/rooms-for-music/) | oji | CC0 1.0 | 29/12/2026 | 200.281 | 4808854 |
| `fma-014` | [Let me be](https://freemusicarchive.org/music/Soft_and_Furious/Middle_of_infinite_things/Soft_and_Furious_-_Middle_of_infinite_things_-_06_Let_me_be/) | Soft and Furious | CC0 1.0 | 29/12/2026 | 182.883 | 4390263 |
| `fma-015` | [Eternal Love](https://freemusicarchive.org/index.php/music/bob-a-feldman-7/single/eternal-love-1/) | Bob A. Feldman | CC0 1.0 | 29/12/2026 | 201.300 | 5579147 |

### Bìa radio · 29/12/2026

14 minh họa gốc tạo riêng cho Slow Life bằng OpenAI ImageGen từ mô tả theo tên bài và [hướng mỹ thuật Đà Lạt](ART_DIRECTION.md). Không sử dụng ảnh FMA, ảnh nhúng trong MP3 hay ảnh tham chiếu bên ngoài. Quyền sử dụng đầu ra theo điều khoản dịch vụ tạo ảnh áp dụng cho dự án. Nhãn CC0 trong bảng trên chỉ áp dụng cho nhạc. Ảnh không chứa tiêu đề, dùng chung một tệp WebP 512 × 512 cho bìa lớn và ảnh thu nhỏ. Tổng cộng 698.542 byte. [Ảnh trên bản dựng và QA bìa](evidence/11.7d/covers.md).

| ID và tệp ảnh | Nội dung | Byte |
|---|---|---:|
| [`fma-001`](../public/music/covers/fma-001.webp) | Thuyền gỗ trên hồ sương sớm | 39406 |
| [`fma-002`](../public/music/covers/fma-002.webp) | Đôi bọ rùa trên lá đọng sương | 35382 |
| [`fma-003`](../public/music/covers/fma-003.webp) | Thuyền giấy vàng lướt sóng | 40580 |
| [`fma-004`](../public/music/covers/fma-004.webp) | Đôi chim én trên cành mai anh đào | 40264 |
| [`fma-005`](../public/music/covers/fma-005.webp) | Ô vàng dưới mưa phố núi | 57196 |
| [`fma-007`](../public/music/covers/fma-007.webp) | Tàn lửa trại ven hồ | 46394 |
| [`fma-008`](../public/music/covers/fma-008.webp) | Giỏ dâu và hoa dại bên đường về nhà | 64900 |
| [`fma-009`](../public/music/covers/fma-009.webp) | Cú nhỏ mở mắt đón nắng | 60214 |
| [`fma-010`](../public/music/covers/fma-010.webp) | Maggie quàng khăn đỏ ở hiên nhà | 39554 |
| [`fma-011`](../public/music/covers/fma-011.webp) | Bướm xanh trên cẩm tú cầu | 40056 |
| [`fma-012`](../public/music/covers/fma-012.webp) | Đường mòn qua rừng thông | 81600 |
| [`fma-013`](../public/music/covers/fma-013.webp) | Radio gỗ và trà bên cửa sổ mưa | 56906 |
| [`fma-014`](../public/music/covers/fma-014.webp) | Mèo ngủ trên võng | 60044 |
| [`fma-015`](../public/music/covers/fma-015.webp) | Thiên nga bên nhau lúc chiều tà | 36046 |

### Căn cứ về quyền âm nhạc

Đối chiếu tên, nghệ sĩ, nhãn [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) của bài và tệp tải với thông tin sáng tác và thu âm dưới đây. [Điều khoản FMA](https://freemusicarchive.org/terms_of_use) mục Categories of Use (d) và [chính sách đăng tải](https://freemusicarchive.org/Upload_Policy) mục 2–3 nêu trách nhiệm của người đăng đối với tác phẩm và bản thu. [Quy định cho ứng dụng](https://freemusicarchive.org/app-developers). Căn cứ là khai báo công khai của nghệ sĩ trên FMA, chưa có xác nhận riêng qua thư.

- **HoliznaCC0** · 001 và 010 thuộc [Townies](https://freemusicarchive.org/music/holiznacc0/townies), album nghệ sĩ tự thu. 005 thuộc [album solo đầu tay](https://freemusicarchive.org/music/holiznacc0/jesus-i-love-you-but-i-hate-myself), 008 thuộc dự án a cappella [Mouth Music](https://freemusicarchive.org/music/holiznacc0/mouth-music). Nghệ sĩ công bố CC0 cho cả ba album.
- **Zane Little** · 002, 004, 007 và 011 cùng thuộc [EP ♥](https://freemusicarchive.org/music/zane-little/-2). Nghệ sĩ mô tả quá trình tự làm và sản xuất EP. Cả EP và từng bài đều ghi CC0.
- **oji** · 003 được viết cho thử thách “caliente”, 012 thuộc thử thách sáng tác [fawm 2025](https://freemusicarchive.org/music/oji/fawm-2025). Với 013, oji mô tả quá trình sáng tác và các ảnh hưởng về hòa âm. Thẻ tác giả nhạc và nghệ sĩ trên MP3 đều ghi oji.
- **Bob A. Feldman** · [Nghệ sĩ kiêm tác giả](https://freemusicarchive.org/music/bob-a-feldman-16/) công bố các bài folk tự viết thuộc phạm vi công cộng. 009 viết năm 1969. [015](https://freemusicarchive.org/music/bob-a-feldman-7/) là bài năm 2025 từ phần nhạc năm 1966 và 2003. Cả hai bản thu ghi đúng tên và nghệ sĩ.
- **Soft and Furious** · 014 thuộc [Middle of infinite things](https://freemusicarchive.org/music/Soft_and_Furious/Middle_of_infinite_things). Nghệ sĩ mô tả cách kết hợp shoegaze và R&B trong dự án nhạc không lời. Album và bản thu đều ghi CC0.

**Chốt 14 bài, loại `fma-006`** · [Ua Like No A Like](https://freemusicarchive.org/music/Revitalize_Music_Contest/Revitalize_Music_Contest/11_Ua_Like_No_A_Like_3) của Rita Braga, kiểm tra 29/12/2026. Trang bài ghi CC0 1.0 cho bản thu năm 2011. [Revitalize Music Contest](https://freemusicarchive.org/music/Revitalize_Music_Contest/Revitalize_Music_Contest) mô tả các sáng tác gốc đã hết bản quyền. Chưa có bằng chứng cho thấy tác phẩm năm 1882 của Alice Everett được công bố theo CC0 1.0. Không tải, không thay bài, giữ ID tiếp theo là `fma-007`.

## 11.7 · D157

[Bốn ảnh WebP trước và sau trên màn hình dọc](evidence/11.7/portrait.md) chỉ dùng trong tài liệu. Giữ nguyên model, vật liệu và tài nguyên tải trong game.

## 11.7 · D156

Biểu tượng Ngắm hồ từng dùng đường SVG nội bộ trong `Radio.tsx` (đã gỡ tại D158), giữ phông Mali. Không thêm texture, nhạc hay tệp tải ngoài. [Ảnh WebP ghi nhận tư thế và lần ngắm đầu](evidence/11.7/seat.md) chỉ dùng cho tài liệu.

## 11.7 · D155

Màn chờ dùng lại `src/ui/landing.webp` và `src/ui/tall.webp`, phông và thông báo đã có. [Ảnh đối chiếu](evidence/11.7/hotfix.md) chỉ dùng trong tài liệu. Không thêm tài nguyên vào game.

## 11.7 · D154

- Radio và tách dùng hình học tạo trong `src/render/radio.ts`, gỗ, sứ và vật liệu trong game. Giọt mưa tính trên kính. Dùng lại `src/ui/landing.webp` khi thiếu bìa. Ba prototype trong ZIP chỉ làm tham chiếu.
- [Font](evidence/11.7/fonts.json) lưu nguồn, byte, ký tự bổ sung và SHA-256. Tạo lại ba subset từ Fontsource 6.0.0 cùng trọng lượng và giấy phép OFL như D150, giữ toàn bộ cmap cũ, thêm 10 ký tự của giao diện radio. Giữ nguyên Mali.
- Tại D154, [danh sách](../public/music/playlist.json) còn rỗng. Hai mẫu nhiễu lọc mono PCM 8 kHz, 16 bit, dài 30 giây do `tests/browser/lakeside.spec.ts` tạo khi chạy. Bản dựng D154 chưa có nhạc. [Ảnh đối chiếu](evidence/11.7/review.html) nằm ngoài dist.

## 11.6B · D153

Hình học hạt, sợi và đá tạo bằng mã. Shader dùng lại pine và vân đất của dự án. Không thêm tài nguyên runtime, phụ thuộc hoặc giấy phép. [Ảnh review](evidence/11.6b/README.md) nằm ngoài build.

## 11.6 · D151

[SHA-256 và byte](evidence/11.6/refinement/manifest.json) · [Glyph](evidence/11.6/refinement/glyphs.json) · [Ảnh](evidence/11.6/refinement/review.html)

Tạo lại ba subset CJK từ nguồn D150 sau hiệu đính. Giữ Mali, Lobster Two và giấy phép. Tổng WOFF2 479.580 B. Chín tài nguyên JSON theo nội dung và offline.js trong dist. Ảnh QA lấy từ Chromium production, không đưa vào game.

## 11.6 · D150

[Font và license theo SHA-256](evidence/11.6/manifest.json) · [Cmap](evidence/11.6/glyphs.json) · [Ảnh và clip Chromium](evidence/11.6/review.html) ngoài dist. Slow-Life-Mali-Preview.zip do chủ dự án cung cấp làm mẫu.

- Fontsource @fontsource/mali 6.0.1, [Mali](../public/mali.txt) nguyên WOFF2 theo Unicode 500/600/700. Giữ [Lobster Two](../public/Lobster-Two.txt) 700 italic cho logo.
- Fontsource 6.0.0 [Zen Maru Gothic](../public/zen-maru-gothic.txt) 500, [Jua](../public/jua.txt) 400 và [ZCOOL KuaiLe](../public/zcool-kuaile.txt) 400. Mỗi font dùng một mặt tĩnh cho các mức UI. Subset bằng pyftsubset theo chữ trong bảng đích, tên ngôn ngữ, nhãn và ASCII, giữ layout, bỏ hinting, xuất WOFF2. Tất cả SIL OFL 1.1. [Credits](../public/credits.txt). Thay Be Vietnam Pro trong build.


## 11 và 12A · D149

[Manifest 833eced](evidence/12A/hotfix/manifest.json) thay HTML và hai chunk JS so với D148. 62 tệp còn lại khớp từng SHA-256. Không thay asset, giấy phép hay dependency. [Chẩn đoán và bản thử riêng](evidence/11/hotfix/README.md) giữ ngoài dist mọi tệp QA.

## 11 và 12A · D148

[Ảnh và phép đo](evidence/11/README.md) từ game trong Chromium Cloud và fixture Node, ngoài dist. Không đổi hình nguồn hoặc âm. [Manifest 65 tệp](evidence/12A/manifest.json) đối chiếu SHA-256 với tệp nguồn khi sao chép và ghi riêng kích thước gzip. Cả 13 biểu tượng V3.3 khớp từng hash với D135. [Ghi công](../public/credits.txt) là tệp public mới duy nhất. Giữ hai OFL. [Rà soát](evidence/12A/README.md) còn mở notice @react-three/fiber, quyền phân phối hình được cung cấp và điều kiện dịch vụ trước public.

## 10.5 · D147 · Final QA

[Ba WebP bố cục từ PNG lượt D, hai WebP từ khung video UI-04 và một clip bàn phím](evidence/10.5/final/README.md) của production Chromium Cloud. WebP 94, MP4 H.264 CRF 18 không âm. Chỉ phục vụ QA. Không thêm asset runtime, dependency hay giấy phép.

## 10.5 · D146 · PR #30

[Năm WebP và một MP4](evidence/10.5/hotfix/README.md) từ production Chromium Cloud, gồm hai ca lỗi và ba trạng thái sau sửa. Chuyển PNG sang WebP 94, cắt đuôi WebM sang H.264 không âm, CRF 18. JSON và script J03 chỉ phục vụ kiểm tra. Không thêm asset runtime, nguồn bên ngoài hay giấy phép.

## 10.5 · UI-05 · D145

[Tám ảnh WebP và một clip MP4 H.264 không âm](evidence/10.5/review.html) từ production của dự án trên Chromium Linux Cloud. [Nguồn, cách chuyển và bảng chi phí](evidence/10.5/README.md). Chỉ dùng cho review. Không thêm asset runtime, dependency hay giấy phép.

## 10.4 · D144 · Kiểm tra thẻ tương tác

[Tám ảnh WebP và sơ đồ](evidence/10.4/cards/review.html) từ bản production trước và sau sửa trên PR #29. Sơ đồ dùng [DOMRect và kết quả hit-test](evidence/10.4/cards/geometry.json). [Nguồn và cách đo](evidence/10.4/cards/qa.md). Chỉ lưu trong hồ sơ review, không thêm asset runtime hay giấy phép.

## 10.4 · D143 · UI-04

[Bảy ảnh WebP và hai clip MP4 H.264 không âm](evidence/10.4/review.html) từ Chromium production của dự án. [Nguồn, điều kiện và thông số](evidence/10.4/qa.md). Chỉ phục vụ review. Sơ đồ bố cục dùng CSS và biểu tượng bàn tay hiện có. Không thêm tài nguyên runtime, dependency hoặc giấy phép.

## 10.3 · D142 · PR #28

[17 ảnh WebP và 4 clip MP4 H.264 không âm](evidence/10.3/final/review.html) của quầy hàng, mở rộng, bếp và trang trí trên desktop và mobile giả lập. Bản production của chính game. [Nguồn và thông số](evidence/10.3/final/qa.md). Chỉ dùng cho review, không thêm tài nguyên runtime hoặc giấy phép.

## 10.3 · D141

[8 ảnh WebP và 4 video MP4 H.264 không âm](evidence/10.3/review.html) từ chính game trên Chromium production, trước và sau khi đổi luồng cất đồ trong lúc chờ cá. [Nguồn, độ phân giải, thời lượng và chi phí](evidence/10.3/qa.md). Chỉ lưu trong docs. Tái sử dụng Cozy Soft Glass, biểu tượng và font hiện có. Không thêm tài nguyên runtime, nhạc, thư viện hoặc giấy phép.

## 10.2 · D140

[Bảy ảnh và hai video](evidence/10.2/final/review.html) từ Chromium production của chính game, WebP và H.264 không âm. [Nguồn và mốc tua](evidence/10.2/final/qa.md). Chỉ lưu minh chứng ngoài dist. Không thêm asset runtime.

## 10.2 · D139

[Review](evidence/10.2/review.html) gồm WebP và MP4 tắt âm từ Playwright trên chính game trước/sau, lưu ngoài dist. [QA](evidence/10.2/qa.md) ghi nguồn build và cách cắt clip. Dùng lại cảnh nền, atlas Cozy, biểu tượng hạt, công cụ, đồ uống và phông đã duyệt. Không thêm tài nguyên runtime, thư viện hay âm thanh.

## 10.1A · D136

[Kiểm chuyển cảnh D138](evidence/10.1A/hotfix/README.md) chỉ thêm hồ sơ kiểm thử và queue từ runner. Giữ ảnh và clip trước đó, không thay tài nguyên hoặc giao diện.

[D137](evidence/10.1A/final/README.md) dùng lại hai ảnh và ba clip cũ để xem trình tự. Thay đổi vị trí lời nhắc có [số đo bố cục](evidence/10.1A/final/layout.md) từ Chromium. Các trace và bảng đo do dự án tự tạo, không thêm asset vào build.

[Ảnh đối chiếu và video](evidence/10.1A/review.html) · [Nguồn](evidence/10.1A/README.md) từ bản production của dự án và Playwright Chromium, ngoài dist. Dùng lại control, bảng màu HUD và Be Vietnam Pro. Không thêm asset runtime, thư viện hoặc giấy phép.

## 10.1 Mobile V3.3 A · D135

- [Ảnh QA cuối PR #25](evidence/10.1/mobile-v33/final/review.html) lấy từ game production, nén WebP để đối chiếu. Dùng lại 13 mẫu đã lưu ở target. Không thêm tài nguyên vào game.

- Chủ dự án cung cấp và duyệt `Slow-Life-Mobile-V3.3-A.zip` cho giao diện mobile. [13 WebP alpha 128 × 128](evidence/10.1/mobile-v33/icons.json) trong [cozy](../src/ui/cozy/) giữ nguyên 110.316 byte. SHA-256 đối chiếu trực tiếp với ZIP. Dùng lại biểu tượng vật phẩm, FishArt, Be Vietnam Pro, Lobster Two và nền D132.
- [13 mẫu 2×](evidence/10.1/mobile-v33/target/) phục vụ đối chiếu nội bộ, tách khỏi game và build. Rà quyền phân phối ở Phase 11 cùng gói D134.

## 10.1 Refinement · D134

- 15 WebP bổ sung trong [cozy](../src/ui/cozy/) từ cùng atlas và quyền D131–133, 230.906 byte. Basket, controls, feather, fish, graphics, hand, hen, hoe, home, inspect, leaves, rod, sound, sprout, water. Giữ Be Vietnam Pro. Riêng logo dùng Lobster Two Latin 700 italic 45.508 byte từ bộ Fontsource đã duyệt, giữ nguyên tệp và [OFL](../public/Lobster-Two.txt).
- Nền [ngang](../src/ui/landing.webp) 471.646 byte và [dọc](../src/ui/tall.webp) 187.778 byte từ scene game V2 High theo D132, ẩn UI. Mắt [-3.9,4.05,-29] hướng [5.75,1.35,-7] hoặc [-4,4,-31] hướng [0.21,-1.35,-9]. Không đổi camera chơi. Chữ, icon và nút menu dựng riêng bằng React.
- [63 mẫu chủ dự án cung cấp và 63 ảnh kiểm](evidence/10.1/refinement/matrix.md) chỉ để đối chiếu nội bộ. Không nhập evidence vào build. Giữ bước rà quyền phát hành tại 11.

## 10.1 · D133 · Phạm vi trong game

- [20 WebP](../src/ui/cozy/) lấy theo tọa độ [icons.js](evidence/10.1/soft-glass/icons.js) từ tools, produce và details trong [nguồn đã duyệt](evidence/10.1/soft-glass/system.md). Cắt từng ô giữ alpha, thu cạnh dài tối đa 208 px, riêng hoa 204 và cặp dâu 310, WebP 87. Huy hiệu [crest.svg](../src/ui/cozy/crest.svg) dùng hình học gốc. ImageGen và SVG theo quyền ở vòng 2. Không bổ sung tranh bên thứ ba. Giữ hình game cho cá, món ăn, trứng vịt, len, sữa dê. Xét lại quyền phát hành và độ rõ trên thiết bị đích trước release.
- [Be Vietnam Pro](../src/ui/cozy/fonts/) 500/700, mỗi độ đậm gồm Latin và Vietnamese từ Fontsource 5.3.1, giữ nguyên WOFF2 và [SIL OFL 1.1](evidence/10.1/soft-glass/assets/fonts/Be-Vietnam-Pro.txt). Vite phân giải URL trong CSS và hình theo nội dung đã mở. Không dùng Lobster Two, nền tĩnh hay mã review. [Chi phí](evidence/10.1/implementation/README.md).

## 10.1 vòng 2 · D131 · Cozy Soft Glass

[Danh mục và quyền sử dụng](evidence/10.1/soft-glass/system.md) · 3 atlas WebP gồm 36 minh họa tạo mới bằng ImageGen, SVG điều khiển và huy hiệu riêng. Be Vietnam Pro 500/700 và Lobster Two Bold Italic cho logo, Fontsource 5.3.1 theo [SIL OFL 1.1](evidence/10.1/soft-glass/assets/fonts/). 12 nền High từ build giữ nguyên, gồm 6 ảnh nhìn từ hồ vào nhà theo [D132](DECISIONS.md#d132). [6 PNG và 5 WebP mobile](evidence/10.1/soft-glass/README.md). Tất cả dùng cho duyệt ngoài sản phẩm. Chưa chốt asset phát hành.

## 10.1 vòng 1 · D130 · Chỉ dùng trong hồ sơ

[Nguồn và giấy phép](evidence/10.1/concepts/references.md) · 3 bảng 26 ký hiệu chính tự vẽ và 5 tiện ích mỗi hướng, SVG minh họa dùng chung, Nunito 5.3.1, Fraunces 5.3.2, Lora 5.3.1 WOFF2 Latin/Vietnamese theo SIL OFL 1.1, bản quyền kèm tại [fonts](evidence/10.1/concepts/shared/fonts/). 8 nền High chụp sạch từ dist, tham chiếu lại 3 ảnh 09.8B, [24 ảnh WebP](evidence/10.1/concepts/comparison.md). Tất cả ngoài bundle, không nhập asset Astra.

## 10.0 · Ảnh trước sửa

[83 WebP](evidence/10.0/screenshots/) từ bản chạy của dự án, Chromium DPR 1 và fixture thử riêng. Giữ nguyên kích thước và pixel từ PNG, gồm cặp cùng góc khác tick để so chuyển động. [Build](evidence/10.0/measurements/build.json) và giấy phép tài nguyên không đổi. Ảnh, công cụ và báo cáo chỉ nằm trong docs. [Astra](evidence/10.0/visual-audit.md) dùng để tham khảo nguyên tắc, không nhập tài nguyên ngoài.

## 09.9 · 21/12/2026 · Tích hợp

[Đối chiếu 32 ID, các nhóm hiện hành, nguồn, quyền, LOD và fallback](evidence/09.9/asset-audit.md) · [Tệp và SHA-256](evidence/09.9/assets.json) · [Kích thước build](evidence/09.9/builds.json).

- R06 · [Khay hoa H12–14](../src/render/fixtures.ts) dùng chung tại các điểm D120. Đáy sát nền và đất bên trong, 1.608 tam giác, 47.664 B gồm index và thuộc tính. Không thêm tệp, texture hay material.
- R12/R14 · [C08](evidence/09.9/cue.svg) lấy vị trí từ phao hiện tại khi sinh gợn. Không thêm mẫu âm, hình hay pass. Nguồn nội bộ như VA-04.
- QA99 · Bằng chứng và công cụ nằm ngoài production. W1/W2 không đổi. UX-07 còn bước rà notice MIT và BSD, điều kiện Open-Meteo và quyền phân phối. X1–3 chỉ tham khảo. Không có concept trong dist.

## 09.8C · Refinement

[So sánh D126](evidence/09.8C/refinement/review.html) · [Hash](evidence/09.8C/refinement/SHA256SUMS). Dùng lại lưới chăn, rig 09.3A, gối và âm vải. Thêm một mảng Float32 trọng số lòng bàn tay cho mỗi lưới chăn, bốn byte mỗi đỉnh trên CPU. Không thêm texture, buffer GPU, shader, đèn, model, âm thanh hay thư viện runtime. Ảnh bìa, WebP OFF chung cho hai ảnh trùng pixel và clip MP4 do dự án thu từ build production trên Cloud, cùng quyền với source. Dùng lại clip D125 bằng liên kết tương đối. Không đóng gói bằng chứng trong dist.

## 09.8C · Thức giấc và nghỉ

[Chăn](../src/render/bedroom.ts) biến dạng lưới có sẵn theo trọng số, [tay 09.3A](../src/render/hands.ts) dùng chung hai cánh tay và đích cổ tay, [âm vải](../src/audio/farm.ts) dùng lại mixer và cue của dự án. Không thêm mô hình, texture, nhạc, font, thư viện hoặc giấy phép ngoài. Màn tối CSS, một cabin, một camera. [Các bản ghi và ảnh](evidence/09.8C/review.html) do dự án xuất từ bản production, chỉ dùng xét duyệt, không nhập vào dist. [Chi phí](evidence/09.8C/performance.md) · [Nguồn và hash](evidence/09.8C/SHA256SUMS).

## 09.8B · Refinement

[Đối chiếu](evidence/09.8B/refinement/review.html) · [Chi phí](evidence/09.8B/refinement/README.md) · [Hash](evidence/09.8B/refinement/SHA256SUMS). Đầu kèo, nẹp gỗ, phiến đá, vân dệt và lớp rêu do dự án dựng bằng Three.js và GLSL. Dùng lại vật liệu hiện có, kênh G của mặt đất cho bóng sát chân và màu đỉnh trên hình học đá dùng chung. Dữ liệu 14 hàng đá dùng chung giữa CPU và shader, 14 vec4 khi nạp vật liệu. Không thêm file asset tải lúc chơi, đèn động, pass, texture hay bộ giải mã. Ảnh WebP trích từ production, chỉ dùng trong hồ sơ. Giữ quyền sử dụng theo source và từng tài nguyên gốc.

## 09.8B · Ngoại thất

[Khung ngoài](../src/render/shell.ts), [hiên và ống khói](../src/render/structures.ts), [đá lát](../src/render/terrain.ts) và [khói](../src/render/ambient.ts) do dự án dựng bằng Three.js và GLSL, cùng quyền với source. Dùng lại highlandPine, hình học đá, chậu, cẩm tú cầu, vật liệu và âm có sẵn. Không nhập ảnh concept vào game, không thêm texture, decoder, bản đồ bóng hoặc gương. Hoa gần dùng LOD sẵn có. Khói mượn tối đa 5/9/9 ô hạt, cắt từ 32 m. [Bằng chứng production](evidence/09.8B/review.html) nằm ngoài dist. [Chi phí](evidence/09.8B/README.md).

## 09.8A · Nội thất

Hình học, UV, vải, hoa văn và chuyển động mới do dự án tự dựng bằng TypeScript/Three.js, dùng cùng quyền phân phối với source. Dùng lại thớ thông highlandPine, hệ tay, âm và hoa trong dự án. Không nhập tài nguyên bên ngoài. [Mặt bằng](../src/world/cabin.ts) dùng mét, sàn Y=0, bản lề bên phải, +Z hướng đầu giường. Không lấy pixel concept vào runtime.

[Workshop](../src/render/workshop.ts), [vải](../src/render/upholstery.ts) và [thảm](../src/render/parlor.ts) sinh ở client. RGBA8 128² tuyến tính và 256² sRGB, mip trọn, cộng 436.904 byte. Không thêm file tải hoặc decoder. Gộp phần tĩnh theo vật liệu, giữ riêng cánh, vật cầm và chăn. [Chi phí, điều kiện cắt xa và giới hạn](evidence/09.8A/README.md) · [Hash tệp bằng chứng](evidence/09.8A/SHA256SUMS). WebP và WebM do dự án ghi từ production, ngoài dist.

### Tinh chỉnh D120

Đá có index và [ngọn lửa](../src/render/hearth.ts) sinh tại chỗ, dùng thời gian và trạng thái ấm hiện có. Chăn cuộn, đường viền và đệm cùng swatch cũ. [Đóng gói](../src/render/cabinBuffers.ts) giữ vị trí Float32, normal Int8 chuẩn hóa, màu và UV cần dùng ở Float16. Bộ trà dùng chung mesh. Không tải thêm asset hoặc thêm dependency. Cùng nguồn và quyền với mã dự án. [Chín WebP và một WebM](evidence/09.8A/refinement/review.html) ghi từ build `9de7c60`, [SHA-256](evidence/09.8A/refinement/SHA256SUMS) ngoài runtime. Giữ nguyên hai concept và bằng chứng D119.

## Lakeside Cozy Cabin · 20/12/2026 · Chỉ tham chiếu

Chủ dự án cung cấp `Slow_Life_Cabin_09.8A-C.zip`, duyệt hai [concept](art-references/lakeside-cozy-cabin/README.md) theo [D118](DECISIONS.md#d118). Giữ nguyên PNG sRGB 1672 × 941. Chưa xác minh tác giả, giấy phép phân phối trong game hoặc quyền dùng làm texture. Chỉ dùng trong tài liệu, ngoài `src`, `public`, đồ thị import và dist. Không tính vào transfer game hoặc bằng chứng production. Model, vật liệu và âm mới khi triển khai phải khai nguồn và quyền riêng theo UX-07.

| Tệp gốc | Byte | SHA-256 |
|---|---:|---|
| [references/interior.png](art-references/lakeside-cozy-cabin/interior.png) | 2975335 | `8ae425ffffb5b546db2bcf09a207540f16f0afb2bf9450f34cd3f8fd9d31e63e` |
| [references/exterior.png](art-references/lakeside-cozy-cabin/exterior.png) | 3416605 | `239f40e148537616e27d8ee3ac491b932c4379b018d4f1345df38eaf97bd2269` |

## 09.8 · 20/12/2026 · Hạt và đáp ứng ẩm

Mã nội bộ, không nhập asset hay thư viện mới. [Lá và côn trùng](../src/render/ambient.ts), [vệt mưa](../src/render/traces.ts), giọt kính và gợn hồ tạo trong shader hoặc buffer khi chơi. Tái dùng texture đất, gỗ và giấy phép hiện hành. [WebP và WebM](evidence/09.8/review.html) do dự án kết xuất từ gameplay production, chỉ phục vụ review ngoài dist. [Nguồn và số đếm](evidence/09.8/README.md).

[D117](DECISIONS.md#d117) · Chủ dự án duyệt mỹ thuật 09.8 ở `c0ffdac`. Giữ nguyên bộ ảnh và clip tham chiếu, không thêm tài sản vào game.

[D116](evidence/09.8/stabilization/TESTS.md) · Chỉ đổi cách tạo và chuẩn bị tài nguyên. Không đổi hình học sử dụng, shader, texture, giấy phép hay thêm ảnh. Script và JSON chẩn đoán nội bộ nằm ngoài dist.

## 09.7A · 20/12/2026 · Trời, núi và ánh đèn

Mây, sao, trăng, ánh hắt, sương và màu mặt nước là mã GLSL do dự án tự tạo. Đường núi sinh từ hàm tuần hoàn, rừng dùng lại CanvasTexture thông xa, AO dùng map đất hiện có. Không thêm texture vào game, dependency, tệp bên ngoài hoặc đổi giấy phép, model và collision.

[Ảnh nghiệm thu](evidence/09.7A/review.html) do dự án chụp từ build `89d5dff`, WebP 1366×768 ngoài dist. Dùng lại năm ảnh trước của 09.7. Giữ nguyên hồ sơ và giấy phép cũ. Chờ chủ dự án duyệt.

## 09.7 · 20/12/2026 · Ánh sáng

GLSL trời, sương tán thông, tán sắc kính đèn và AO cục bộ do dự án tự viết. Tái dùng Three.js, texture sân, kênh G, UV, đèn, bóng và gương hiện có. Vòng đời View và disposeScene không đổi. Không có file tài sản game, giấy phép hoặc dependency mới. [Tám WebP](evidence/09.7/review.html) xuất từ Chromium trên hai build, nằm ngoài dist cùng [dữ liệu chẩn đoán](evidence/09.7/cost.json).

## 09.6A · 20/12/2026 · Bề mặt và tiếp xúc

[Ô vân lông](../src/render/animalBatch.ts) sinh cục bộ từ seed 4711, R8 128 × 128 với mipmap, dùng lại trên cả đàn. Tiết diện, màu đỉnh, mào, râu, chỏm len và rig do dự án tạo bằng Three.js. Không thêm asset bên ngoài, thư viện, CDN hoặc file trong public. [Ảnh, clip và số đo](evidence/09.6A/README.md) do dự án dựng từ game, chỉ để review, ngoài dist.

## 09.6 · 20/12/2026 · Đàn

Hình học, màu đỉnh, rig, chuyển động và shader do dự án tạo bằng Three.js trong [animalCoat](../src/render/animalCoat.ts), [animalBatch](../src/render/animalBatch.ts), [animalMotion](../src/render/animalMotion.ts), [chickens](../src/render/chickens.ts) và [livestock](../src/render/livestock.ts). Giữ texture bóng tiếp xúc tạo ở runtime. Không thêm asset bên ngoài, decoder, dependency hoặc CDN. [WebP, MP4 và dữ liệu](evidence/09.6/README.md) chỉ trong hồ sơ. D111 cập nhật duyệt mỹ thuật 09.5/09.5A, 09.6 đang chờ.

## 09.5A · 20/12/2026 · Vườn và giỏ

[Ảnh đối chiếu và clip](evidence/09.5A/review.html) · Tài sản do dự án tạo bằng Three.js. [Lưới cây](../src/render/plants.ts), [tile đất](../src/render/batch.ts) và [shader luống](../src/render/garden.ts) dùng lại hệ thống 09.5. Quả trên cây và trong giỏ dùng cùng hàm tạo hình. Giữ giỏ đan và vật liệu dùng chung. Không thêm texture ngoài, thư viện, giấy phép hoặc dữ liệu save. Ảnh WebP, MP4 và JSON chỉ trong hồ sơ. [Chi phí](evidence/09.5A/cost.json), mỹ thuật chưa duyệt.

## 09.5 · 20/12/2026 · Cây trồng và luống

[32 mẫu](evidence/09.5/catalog.webp) và [chi phí](evidence/09.5/README.md) · Lưới procedural, màu đỉnh và shader do dự án tạo trong [plants](../src/render/plants.ts) và [garden](../src/render/garden.ts). Dùng lại canvas đất, sỏi, uniform gió, dụng cụ, giỏ và âm thanh nội bộ. Không thêm texture ngoài, thư viện, âm thanh hoặc điều kiện giấy phép. WebP và MP4 trong docs chỉ phục vụ review. Chưa duyệt hình.

## D108 · Hạ tầng kiểm thử · 20/12/2026

[Bổ sung kiểm tra GPU theo project](evidence/testing/gpu-projects/README.md) gồm báo cáo và danh sách công việc ngoài dist. Không thêm tài sản hoặc giấy phép mới.

Không thêm hoặc đổi tài sản game. [Hồ sơ kiểm thử](evidence/testing/hybrid.md) chỉ lưu báo cáo, trace và danh sách ca ngoài dist. Ảnh và video từ `--review` ở thư mục riêng của lượt chạy, không tự ghi vào bằng chứng lịch sử hay thay duyệt mỹ thuật.

## 09.4 · Mặt nước và dụng cụ câu · 20/12/2026

- Mã GLSL, vành nước, sỏi, gợn mưa, ánh phản xạ, thân cần graphite, cán bần, khoen, guồng, phao và giọt do dự án tạo trong [water](../src/render/water.ts), [rodModel](../src/render/rodModel.ts) và [tackle](../src/render/tackle.ts). Tái dùng Loft, vân nhiễu bầu trời và mã sinh hiện có. Vân bần theo hạt riêng 932. Không nhập GLB, ảnh, âm thanh, phông hay thư viện ngoài. Không có giấy phép mới.
- Dùng màu đỉnh, vật liệu Three và bộ đệm động. Không thêm texture hay render target. Thu hồi bằng vòng đời View, disposeScene và dispose hình học mặt hồ. Giữ nguyên chuẩn tay D105. [Ảnh và clip](evidence/09.4/review.html) do dự án chụp từ build, ngoài dist. [Chi phí](evidence/09.4/README.md) · Chờ duyệt hình 09.4.

- [Điều tra hồi quy](evidence/09.4/stabilization/README.md) giữ nguyên tài sản và bản dựng hình D106. Không dùng ảnh của phiên chẩn đoán tách hình học làm minh chứng mỹ thuật.

## 09.3A · Tay góc nhìn thứ nhất · 20/12/2026

- [D105](DECISIONS.md) · Art Approval: APPROVED. Dùng [bản duyệt](evidence/09.3A/review.html) `d9474ca` (Lake-BVoIqD-p, tích hợp tại `dfc7562`) để so các phase sau ở cùng góc và tick. Giữ tiếp xúc 3D gần và theo hình chiếu ở xa, dáng ngón theo vật và loài, cổ tay áo, nhịp nắm–nhả khi pha trà, hồi lực cuốc, tay đỡ bình và đồng bộ hai tay theo tải guồng. Không thay asset trong D105.
- D104 giữ lưới tay và vật liệu nội bộ, chỉnh cổ tay áo, quai cốc và thêm hai gối kê thìa procedural. Không nhập tài sản hay thêm dependency. [Chi phí và bằng chứng](evidence/09.3A/polish/README.md) ngoài dist, gồm sáu WebP mới, hai ảnh dùng lại và ba clip từ game.

- [Bộ tạo hình](../src/render/handModel.ts) dựng bằng Three.js. Mã và mẫu do dự án tạo, giữ áo xanh và dụng cụ gốc, không nhập mô hình, ảnh, âm thanh hoặc dữ liệu chuyển động bên ngoài. Không cần Blender, GLB, tệp nhị phân hay thư viện mới. [Cổ túi](../src/render/implements.ts) theo bán kính cầm 17 mm.
- Hai tay dùng chung các tư thế mẫu, vật liệu da, lưới áo và vật liệu vải. Mỗi bên có lưới bàn tay động riêng. Một vân dệt RGBA8 64 × 64 sinh tại chỗ, 21.844 byte kể cả mip. Mỗi bên 3.360 + 1.728 + 864 đỉnh, 6.352 + 3.360 + 1.632 tam giác, ba mesh. Không thêm lượt vẽ cho móng, chỉ may, điểm đỡ hoặc ngón. Không tách tài sản theo preset.
- [Bằng chứng](evidence/09.3A/README.md) nằm ngoài dist. So chi phí theo bản dựng. Chưa duyệt mỹ thuật 09.3A.

## 09.3 · Cửa kho v1 · 18/12/2026

D100 · storePine và storeDoor do dự án tự tạo, được sửa và phân phối cùng game, không cần ghi công bên ngoài. Atlas WebP 1024² sinh ngoại tuyến với seed 31967, ánh xạ sRGB. Hai dãy mười ván và ba dải nẹp dọc thớ, dùng chung cho màu và độ nổi. Hình học theo mét, trục Y tại hai mép bản lề, mặt ngoài −Z, không đổi ID hoặc proxy. Một mức chi tiết chung Low/Medium/High. Chủ dự án đã duyệt mỹ thuật mẫu Lake-DuVTciRl theo [D101](DECISIONS.md).

- [storeDoor.ts](../src/render/storeDoor.ts) và [storePine.webp](../src/render/storePine.webp) · nguồn nội bộ và runtime qua Vite. 289.740 byte, SHA-256 19310d8200cc3cf024d929f943069c2fb5a181c6b7d74ce5780095deecbee315. Vân vòng, sợi và mắt theo nhiễu có hạt giống, mòn và tối tiếp xúc theo vị trí nẹp. Không lấy ảnh ngoài. [Hash nguồn, dist và ảnh](evidence/09.3-store/images.json) · [chi phí](evidence/09.3-store/README.md). Dist tăng 294.459 byte, truyền lạnh tới điều khiển tăng 292.111 byte. 8 WebP và một WebM từ Chromium chỉ dùng QA, ngoài production. Không thêm dependency.

## 09.2D · 18/12/2026

- [D99](DECISIONS.md) duyệt hình D và tổng thể A–D. [Sửa VA02D-01](evidence/09.2D-PA01/README.md) giữ toàn bộ asset và bộ D91, chỉ bổ sung số liệu ngoài dist.

- [Gió và tiếp xúc](../src/render/foliage.ts) dùng uniform và hình học A–C tự tạo trong dự án. Thêm tâm bông và gốc lá, không thêm material alpha, texture, dependency hay giấy phép ngoài. 576 thông và hai dải đồi, 34 bụi, 12 chậu treo cao hơn 0,32 m. Low / Medium và High có 13.065 / 19.634 quạt gồm lá mục và 290 / 714 cúc dại, chưa tính 108 cành trong kính.
- [Bằng chứng D91](evidence/09.2D/review.html) ngoài dist. Ba clip WebM, sáu WebP mới, dùng chung hai WebP của C. [Nguồn, hash và trạng thái](evidence/09.2D/images.json) · [Chi phí và số lượng theo tile](evidence/09.2D/cost.json).

## 09.2C · Cẩm tú cầu, hoa dại và cây trang trí · 18/12/2026

- [Hình học tự tạo](../src/render/flowers.ts) bằng Three.js, mét, trục Y hướng lên, gốc tại đất, chậu hoặc điểm đặt cũ. Màu đỉnh và màu instance, không texture hay alpha mới. Cành chính 429 đỉnh / 440 tam giác, cánh gần 1.472 / 1.380, cúc 104 / 108. Tái dùng buffer theo lớp trong View. [Phân bố](../src/render/nature.ts) và [chậu treo](../src/render/structures.ts).
- [Khay](../src/render/fixtures.ts), [bình cúc, sen đá, vòng lá](../src/render/decor.ts) ghép vào khớp sẵn có. Phần cây lần lượt 1.540, 660, 1.232, 1.568 tam giác tính cả mặt sau. Giữ vật liệu, bản xem trước và điểm cầm. Phân phối cùng mã game, không nhập asset, gói hoặc giấy phép mới. [Ảnh](evidence/09.2C/images.json) và [chi phí](evidence/09.2C/cost.json) chỉ dùng cho QA ngoài dist. Chủ dự án đã duyệt hình C theo D98.

## 09.2B · Cỏ và thực vật sát đất · 18/12/2026

- Hình học và phân bố do dự án tạo bằng mã, đơn vị mét, gốc ở đất. Dùng chung hình học lá, màu từng instance, mặt nạ tiếp xúc nền và trạng thái môi trường. Phân phối theo mã game. Không nhập tài nguyên, texture, giấy phép bên ngoài hay dependency. Ảnh và clip từ production chỉ phục vụ QA ngoài dist.
- [Lake-Db9bK9RB](evidence/09.2B/images.json) · [Lá](../src/render/grass.ts) dựng theo trục Y, vị trí XZ và kích thước theo mét, 56 đỉnh và 40 tam giác mỗi cụm, không UV, không texture mới. Tái dùng mặt nạ nền, giải phóng theo View. [Chi phí](evidence/09.2B/cost.json). Đã duyệt hình theo [D97](DECISIONS.md).

## 09.2A · Thông Đà Lạt · Lake-D34zazfM

- Dự án tự tạo [hình học và chất liệu](../src/render/pine.ts), [bóng thông xa](../src/render/shore.ts) và [ảnh từ build](evidence/09.2A/images.json). Mã được phân phối cùng game, bằng chứng ở ngoài dist. Không nhập GLB, texture, rig, clip, thư viện hoặc tài nguyên mạng. Chủ dự án duyệt hình theo D96.
- Mét, Y lên, neo tại XZ hiện có. 376 cây có proxy và 200 cây cảnh quan. Ba dáng × hai LOD chung vật liệu. Seed 235689, 1845, 739 cho hình học, 925 cho biến thể, 103 và 171 cho vỏ và lá. Không đổi chuỗi sinh cảnh quan.
- Canvas RGBA8 512² có mip, khoảng 1,33 MiB. Nửa trái chứa vỏ lặp theo chiều dọc, chuyển sRGB sang tuyến tính trong shader, dùng chung cho bump. Nửa phải chứa hai hướng của một chùm kim tuyến tính, cắt alpha 0,32. Hai dải chân trời dùng chung silhouette 128×256 thay 256×640. Chênh texture ước tính +0,67 MiB kể cả mip. Mặt nạ 80 byte dùng chung để loại bản xa của các cây đã có bản gần. Dọn theo disposeScene.

## 09.1B · Bề mặt toàn bản đồ · Lake-FlWyyV08

Theo [D93](DECISIONS.md), dự án sở hữu mã tạo địa hình và [ảnh chụp production](evidence/09.1B/images.json). Dùng lại quyền, seed, đơn vị mét và quy ước XZ của mẫu D92. Không nhập tài nguyên ngoài, thêm thư viện, tải mạng hoặc đổi save. Không kèm ảnh duyệt trong dist.

- [Vật liệu](../src/render/terrain.ts) · Một MeshStandardMaterial, hai sampler tuyến tính có mip và anisotropy 4. Canvas RGBA8 1024² Low/Medium, 2048² High thay bản màu và mask riêng cũ. [Vân RGBA8](../src/render/terrainDetail.ts) 512² lặp. Ước tính kể cả mip 6,67 / 6,67 / 22,67 MiB, giảm 1 MiB mỗi mức. Tạo ở bước pending, giải phóng theo disposeScene.
- Đá và sỏi chung buffer nền, không thêm draw riêng. Giữ tâm và kích thước 136 proxy đá hồ. Không LOD riêng. So V2 tăng 408.000 B buffer quan sát, tăng 7.984 tam giác main. Góc quay ra hồ giảm số tam giác nhờ batch đá còn lại trong khu nhà và luống có bounds nhỏ hơn. [Bản đồ bề mặt và giới hạn](evidence/09.1B/README.md).

## 09.1A · Vật liệu thử theo D90

Chủ dự án đã duyệt mỹ thuật [mẫu Lake-Celrr1oB](evidence/09.1A/review.html) theo [D92](DECISIONS.md).

Tài nguyên do dự án tự sinh cục bộ từ layout và seed số, dùng và phân phối cùng mã game. Không có file nguồn bên ngoài, tải mạng, phí hay dependency mới. Mỗi View sở hữu một bộ. Địa hình dùng mét, trục Y lên, XZ theo bản đồ, màu nền sRGB và dữ liệu mặt tuyến tính. Đá lớn theo tâm và kích thước của proxy `stone`, sỏi nhỏ chỉ trang trí. Chỉ hình ảnh, không có rig, clip, điểm cầm hoặc ghi save. Ảnh, clip và log từ bản production nằm ngoài dist. Chưa duyệt art cuối.

## VA-00A · 17/12/2026 · `Lake-DXERN_uk`

[D88](DECISIONS.md) ghi nhận chủ dự án duyệt V1–V6 và hướng A, B, C tại `b5c195a`. Thử mesh tay chung khi được giao, giữ solver và anchor, chốt nhánh sau 09.3. Chưa duyệt art cuối. [Hồ sơ 09.0A](evidence/09.0A/README.md) do dự án ghi ngoài dist, cùng fixture VA-00. Giữ nguồn, giấy phép, tỷ lệ và quyền cũ. Không nhập model, ảnh, font, âm thanh, decoder hay dependency mới.

[D89](DECISIONS.md) giữ seed, kích thước và sampler của canvas. Hàng đợi vẽ thuộc cảnh, rút hết trước lần render đầu. Cụm kim loại đèn ghép thành hai geometry theo vật liệu cho từng đèn và hủy khi tháo đèn. Shader da dùng chính một con đã mở. Mẫu cá ẩn tạo lúc Waiting nếu có hỗ trợ, tối đa một mesh mỗi loài trong rig, dùng lại khi giật hoặc nâng cá, hủy theo cảnh. Không ghi cache đồ họa vào save. Ảnh, clip và log bổ sung thuộc dự án, nằm ngoài dist.

| Tài nguyên hiện có | Sở hữu và vòng đời trên [renderer](RENDERING.md) |
|---|---|
| Gỗ 1024×512, đất 512², thông 256×640, nền 1024² hoặc 2048², grain 512², biển và bóng tiếp xúc 64² của đàn | Canvas tạo cục bộ. Một bộ maps cho mỗi View, chia sẻ qua Batch, bờ và luống. Material giữ tham chiếu, dispose texture một lần khi cả View nghỉ. Canvas do GC thu sau khi hết tham chiếu. Không có ImageBitmap cần close. |
| Geometry, vật liệu, chương trình và buffer | Các nhóm imperative cùng thời hạn. [disposeScene](../src/render/graphics.ts) duyệt nhóm kể cả nhánh ẩn, loại trùng theo danh tính, giải phóng từng InstancedMesh, geometry và material. Three quản lý tham chiếu chương trình. R3F giữ mesh khai báo, shader trời, nước và đèn. Dây Deck tự giải phóng tube. Không tạo cache toàn cục mới. |
| LOD, instance và hoạt ảnh | Batch cây giới hạn bởi giống × giai đoạn × gần/xa, tái dùng khi đổi ô. Cỏ ba vùng, chung geometry và vật liệu. Một buffer bóng theo sức chứa residents, cập nhật bằng anchor của từng con. [Một SkinnedMesh mỗi con](../src/render/animalBatch.ts) ghép các phần cùng vật liệu sơn theo khớp. Mỗi đỉnh chỉ theo một xương. Gợn nước vịt giữ riêng. Các phần thô chỉ tạo lúc dựng, chưa upload. Scene giải phóng skeleton và bone texture khi hủy cùng buffer đã ghép. Mesh tay không đổi. |
| Shadow và reflection | View sở hữu light.sun.shadow và Reflection.target riêng. Texture gương được shader nước mượn. Hủy target và shadow khi unmount. Không chuyển nóng hoặc khởi chạy tác vụ tải riêng theo mức. Trình duyệt quản lý module tải lười. Mất context yêu cầu reload. Kiểm dài hạn và VRAM còn thiếu. |

## VA-00 · 17/12/2026 · Kiểm kê trên aca5bf1

[Bảng giữ, sửa, thay, nguồn và chi phí](evidence/09.0/ASSETS.md) · [Hash build và fixture](evidence/09.0/build.json) · [Manifest PNG](evidence/09.0/images.json) · [Clip](evidence/09.0/route.webm). Evidence 09.0 v1 do dự án ghi từ production, chỉ dùng QA, nằm ngoài dist. [Công thức tái hiện](evidence/09.0/replay.mjs). Không đổi asset runtime, dist hay dependency. Không lưu hoặc sử dụng ảnh tham chiếu làm tài nguyên game. Chưa duyệt hình, nguồn mới hoặc quyền phát hành riêng.

## Quy tắc từ D86 · 17/12/2026

Không thêm asset, công cụ hoặc quyền phân phối trong phiên tài liệu. Theo [Art Direction](ART_DIRECTION.md) và [Budget](PERFORMANCE_BUDGET.md), ưu tiên nguồn miễn phí có giấy phép rõ ràng. Miễn phí không bảo đảm quyền sửa và phân phối. Trước khi tích hợp, xác minh từng tài nguyên, điều kiện lấy tự động, ghi công và quyền phân phối trong game. Không rõ quyền thì để ngoài build. Thử mẫu đại diện và ghi quyết định trước khi nhân rộng.

| Loại | Quản lý và kiểm soát dung lượng |
|---|---|
| Nguồn dựng | Tách file Blender, mesh gốc, rig và quy trình Python khỏi runtime. Lưu phiên bản, hash, công cụ, tham số và nơi lưu có thể truy lại. Không đưa mọi bản trung gian hoặc bản sao lớn vào Git. |
| Texture gốc | Lưu riêng nguồn, độ phân giải, kênh màu và quyền. Không đưa ảnh gốc vào thư mục phát hành chỉ để lưu trữ. |
| Tài nguyên runtime | Chỉ đóng gói model GLB/glTF, biến thể LOD, mã procedural và decoder thực sự dùng. Ghi kích thước, pivot, socket, vật liệu, fallback và thời điểm nạp. |
| Texture tối ưu | Ghi liên kết tới bản gốc, quy trình chuyển đổi, màu/dữ liệu, kích thước, mip, định dạng sau giải mã, bytes truyền và bộ nhớ ước tính theo mức. Tránh nạp đồng thời mọi biến thể. |
| Evidence | Lưu ảnh gốc, clip, log và hash build theo [QA](QUALITY_ASSURANCE.md) ngoài dist. Giữ lịch sử và minh chứng bắt buộc, tránh chép trùng hoặc đưa cache, trace tạm vào repo. |

Mỗi mục mới ghi **ID và phiên bản · tác giả và URL hoặc đường dẫn nguồn nội bộ · giấy phép và ghi công · quyền sửa/phân phối · hash nguồn và đầu ra · vị trí nguồn/runtime · quy trình biến đổi · kích thước · LOD và preset · kết quả duyệt**. Đối chiếu tăng dung lượng Git, dist, transfer ban đầu và tổng asset trước/sau riêng biệt. Chỉ theo dõi nguồn lớn cần thiết và có quyền, ưu tiên công thức tái tạo. Không tự xóa evidence hoặc sửa lịch sử Git.

## Tích hợp 08 · 17/12/2026

[Ảnh đêm mưa, hai ảnh chẩn đoán và số đo](evidence/integration-08/README.md) ghi từ dist của dự án trong Chromium, chỉ dùng cho QA. Giữ [Live Đà Lạt đã lọc](evidence/08B/README.md), [hình 08C](evidence/08C/README.md) và [clip stereo 08D](evidence/08D/README.md). Không thêm tài nguyên game hoặc thay đổi quyền sử dụng. Chưa duyệt hình, âm và phân phối cuối.

## 08D · 17/12/2026

P08D-01 v1 · [FarmAudio](../src/audio/farm.ts), [Soundscape](../src/audio/soundscape.ts), [Footsteps](../src/audio/footsteps.ts) và [Mixer](../src/audio/mixer.ts). Nguồn nội bộ Slow Life, tạo trực tiếp sau gesture bằng Web Audio. Bảy lớp nền đọc chung buffer mono float 1 s, bảy buffer bước và lá tổng 1,665 s. Ở 48 kHz khoảng 500 KiB PCM, chưa tính node và bộ nhớ trình duyệt. Dùng chung cho desktop và mobile, không tải tệp riêng, không LOD, thiếu AudioContext vẫn chơi bằng hình. Không dùng nhạc, sample, giấy phép, phí hay ghi công bên ngoài mới. Quyền chỉnh sửa nội bộ, chưa duyệt phân phối và âm thanh cuối.

[Ảnh, clip WebM và phép đo](evidence/08D/README.md) của dự án, chỉ phục vụ QA, nằm ngoài dist. Ghi hình 3D và đầu ra mixer, không micro.

## 08C · 17/12/2026

[Ảnh, clip và số đo](evidence/08C/README.md) ghi từ ba build production của dự án với mẫu cố định và Creative. Bầu trời, sao, gợn mưa, giọt trên kính và đèn trần tạo bằng shader và hình học trong repo. Không thêm asset ngoài, API, âm thanh hay dependency. Giữ điều kiện Open-Meteo của 08B. Ảnh này chưa phải duyệt art 09.

## 08B · 17/12/2026

- Dữ liệu [Forecast API](https://open-meteo.com/en/docs) của [Open-Meteo](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Đã lọc trường, bỏ tọa độ và quy đổi thành mẫu game. Ghi nguồn cạnh dữ liệu ở HUD và panel, ghi giấy phép và thay đổi trong panel. [Log Đà Lạt, ảnh và clip](evidence/08B/README.md) do dự án ghi trên production. Không thêm tài nguyên đồ họa hoặc âm thanh.
- Đối chiếu [điều khoản](https://open-meteo.com/en/terms), [giấy phép](https://open-meteo.com/en/licence) và [bảng dịch vụ](https://open-meteo.com/en/pricing) ngày 17/12/2026. API miễn phí phi thương mại, dưới 600 lượt/phút, 5.000/giờ, 10.000/ngày, bảng công bố 300.000/tháng. Giới hạn theo ứng dụng và IP. Không bảo đảm uptime. Nhà cung cấp có thể giữ log chứa tọa độ đến 90 ngày. Trước phát hành kiểm lại mục đích sử dụng, lưu lượng, điều khoản và quyền riêng tư. Thương mại hoặc vượt hạn mức cần quyết định riêng trước khi dùng. Không mua gói hay nhúng khóa.

## 08A · 17/12/2026

[Ảnh, clip và dữ liệu kiểm chứng](evidence/08A/README.md) do dự án ghi từ production Lake-Ce-VpGV7. V1–V6 là tham số mô phỏng, chưa phải ảnh chuẩn 09.0. Dùng lại mưa PB-06. Không thêm tài nguyên game, API, âm thanh, thư viện hoặc giấy phép.

## Kiểm tích hợp 07 · 17/12/2026

[Ảnh desktop và touch giả lập](evidence/integration-07/README.md) ghi trên production Lake-C-G9I-BG với fixture world v6, dùng lại clip 07D cùng build. Không thêm hoặc sửa tài sản game, giấy phép, thư viện hay nguồn âm. Chưa duyệt art cuối.

## 07D · 17/12/2026

[Hai kệ và 12 mô hình](../src/render/decor.ts) dựng trong dự án bằng Three.js và Parts. Bình cúc, sen đá, thảm dệt nhỏ, gối thêu, đồng hồ gỗ, tranh đồi thông, giỏ quýt, sách cũ, đèn bão, ấm men ngọc, vòng lá và vịt gỗ. [Đĩa đỡ](../src/render/hands.ts) dùng chung rig tay. Sổ dùng lại SVG cây, cá và món. Dùng âm tổng hợp đã có, không thêm tài sản ngoài, giấy phép hay dependency. [Ảnh và clip production](evidence/07D/README.md) từ fixture, chưa duyệt art cuối.

## 07C · 17/12/2026

[Bếp, đồ dùng, nguyên liệu và món](../src/render/kitchen.ts) dựng procedural với Three.js và Parts hiện có. [Minh họa SVG](../src/ui/Kitchen.tsx) dùng chung trong bảng chọn, thành phẩm, túi và quầy. [Âm chế biến](../src/audio/farm.ts) tổng hợp Web Audio, dùng lại tiếng men và nhấp môi. Tạo trong dự án, không nhập tài sản ngoài, không thêm giấy phép hoặc dependency. Đây là hình gameplay của 07C, chưa duyệt art cuối. [Ảnh và clip](evidence/07C/README.md) từ build với dữ liệu thử.

## 07B · 17/12/2026

Không thêm tài sản gameplay, dependency hoặc giấy phép. [Bốn ID thành phẩm](../src/farm/homestead.ts) dùng lại hình nguyên liệu hiện có trong túi, chưa phải art món cuối. ID trang trí và slot chỉ là dữ liệu. [Ảnh build](evidence/07B/stock-v6.png) dùng fixture tổng hợp, không chứa save cá nhân.

## D80 · 16/12/2026

Chỉ thay hạ tầng kiểm thử và tài liệu. Không thêm asset, dependency hay giấy phép. Nhật ký và snapshot trong `test-results/` là dữ liệu cục bộ, giữ nguyên ảnh và clip lịch sử.

## 07A · 16/12/2026

Hai cánh cửa kho, ghế đệm, thảm, [lò gạch và lửa](../src/render/hearth.ts), [khay, ấm, tách, thìa, nước và hơi](../src/render/tea.ts) dựng bằng hình học Three.js trong dự án. Tay PA-04 và vật liệu PB-03 tái sử dụng. Tiếng rót, sứ, nhấp và lửa tổng hợp Web Audio. Không nhập tài sản, giấy phép hay dependency mới. Đây là hình gameplay, chưa duyệt art cuối. [Ảnh và clip dist](evidence/07A/README.md).

## Tích hợp 06A/06B · 16/12/2026

[Ảnh, clip và log trước/sau](evidence/integration-06/README.md) ghi từ ba build production của dự án bằng Chromium. Dùng lại texture biển, bóng, hạt xà lách, shader hiện có, tay và cần. Không thay model, độ chi tiết, nguồn âm, dependency hay giấy phép. Ảnh và WebM là bằng chứng kiểm thử.

## 06B · PB-06 · 16/12/2026

Dùng lại batch cây, terrain, ao vịt, phao và noise Web Audio của dự án. Đá lát trên texture hiện có, dấu đế giày và gợn bằng shader, giọt và mưa bằng hình học [Three.js](../src/render/traces.ts). [Âm tiếp xúc](../src/audio/footsteps.ts) tổng hợp trong trình duyệt. [Ảnh, clip và hai bản thu Web Audio](evidence/06B/PB-06/compare.html) từ build kiểm thử, chưa duyệt hình và âm phát hành. Không thêm gói phụ thuộc, tài nguyên ngoài hay giấy phép mới.

## 06B · PB-05B · 16/12/2026

[Cần và vòng máy](../src/render/tackle.ts), [bàn tay](../src/render/handModel.ts) và [cá đỡ trên tay](../src/render/landingRig.ts) dựng bằng Three.js và Loft của dự án. Bốn dáng cá dùng bảng màu theo sổ, giỏ tre dùng chung hình học và vật liệu với dụng cụ có sẵn. Âm thanh tổng hợp Web Audio. [Ảnh và WebM](evidence/06B/PB-05B/compare.html) từ build kiểm thử, chưa duyệt art phát hành. Không nhập mã, save, âm, model hoặc hình ảnh từ game tham khảo. Không thêm dependency hoặc giấy phép ngoài.

## 06B · PB-05A · 16/12/2026

[Đạo cụ chăm đàn](../src/render/careRig.ts) dựng tại chỗ bằng Three.js và Parts của dự án. Gồm trứng hai màu, len, bình sữa, ca, phần thóc/cỏ, rơm và 14 hạt dùng chung cho dòng châm. [Chổi](../src/render/chickens.ts) thay phần chổi tĩnh, dùng [BatchJoint](../src/render/batch.ts) cập nhật cán và nan trong nhóm vật liệu có sẵn giữa năm khu. Giữ model đàn và tay hiện hành. Âm thao tác tổng hợp bằng [Web Audio](../src/audio/farm.ts). Không thêm gói, tài nguyên tải về hoặc giấy phép ngoài. [Chứng cứ](evidence/06B/PB-05A/README.md) từ build, chưa duyệt hình hoặc âm phát hành.

## 06B · PB-04 · 16/12/2026

[Vườn](../src/render/garden.ts) dùng lại hình học luống, cây, hạt, hai bàn tay, túi vải, bình, cuốc và [giỏ tre](../src/render/harvestBasket.ts) của dự án. Vòng van và núm được dựng bằng Batch. Tiếng nước, tiếng van và lá dùng Web Audio hiện có. Không thêm dependency, tài sản bên ngoài hoặc giấy phép. [Ảnh, video và log](evidence/06B/PB-04/README.md) lấy từ bản build để kiểm thử. Chưa duyệt art và âm thanh phát hành.

## 06B · PB-03 · 16/12/2026

[Mẫu nhà](../src/render/fixtures.ts) dựng trong dự án bằng Three.js và Parts, gồm cánh gỗ, cửa sổ, ngăn kéo, công tắc, khay hoa và khung đặt. Dùng lại vật liệu nhà, ghế, giường, tay và cổng. [Âm](../src/audio/farm.ts) tổng hợp bằng Web Audio. Không nhập tài sản, gói hay giấy phép mới. [Ảnh, clip và log](evidence/06B/PB-03/README.md) dùng cho QA. Chưa duyệt art hoặc âm phát hành.

## Hạ tầng kiểm thử · 16/12/2026

[V2 / D75](evidence/testing/v2.md) bổ sung bộ chọn, tuyến đo Playwright và thống kê từ log nội bộ. Dữ liệu thô mới nằm trong test-results, không phát hành cùng game. Không thêm asset, gói phụ thuộc hoặc thay đổi license.

[D71](DECISIONS.md) chỉ thay công cụ và kiểm thử. Không thêm asset game, dependency hoặc license. Log thô, ảnh, cache và fixture sinh khi chạy nằm cục bộ trong test-results. Bảng thời gian tổng hợp tại docs/evidence/testing do dự án tự đo, chỉ phục vụ QA. Giữ nguyên [bằng chứng PB-02](evidence/06B/PB-02/README.md).

## 06B · PB-02 · 16/12/2026

Dùng lại tay và dụng cụ PA-04, đất và giọt nước procedural, giỏ 8 chỗ cùng Web Audio nội bộ. Thay mốc kích hoạt và thời điểm hiển thị, không thêm model, mẫu âm, texture hoặc thư viện. Rung tùy hỗ trợ, tắt trong Giảm rung. [Ảnh, clip và log cục bộ](evidence/06B/PB-02/README.md) là bằng chứng QA của Slow Life. Chưa duyệt hình, âm hay độ rung trên máy đích.

## 06B · PB-01 · 16/12/2026

| ID | Nguồn và quyền | Quy cách | Trạng thái |
|---|---|---|---|
| PB01-01 | Slow Life, [hình học tự tạo](../src/render/focus.ts) | Bốn góc vàng bo tròn hoặc vòng dưới chân, một mesh hiện tại một thời điểm, dùng depth test, không vẽ vào gương. Không texture. | [Thử trên dist](evidence/06B/PB-01/README.md), chờ đánh giá trên máy thật |
| PB01-02 | Slow Life, [Web Audio nội bộ](../src/audio/farm.ts) | Một tiếng ngắn khi cầm dụng cụ theo gợi ý, dùng chung bộ đệm nhiễu và mute. | Chưa nghe thử trên thiết bị đích |

Ảnh, clip và số đo trong thư mục bằng chứng chỉ dùng cho QA. Không nhập tài nguyên bên ngoài hoặc thêm phụ thuộc.

## 06A · Kiểm lại 0e30cba · 16/12/2026

[Hồ sơ kiểm lại](evidence/06A/recheck-0e30cba/README.md) gồm số đo, log QA nội bộ và ảnh từ dist của dự án. Dùng lại rig, dụng cụ và nông sản PA04-01–03. Không thêm tài sản vào game, thay quyền sử dụng hay duyệt mỹ thuật.

## 06A · PA-04 · 15/12/2026

| ID | Nguồn và quyền | Quy cách | Trạng thái |
|---|---|---|---|
| PA04-01 | Slow Life, hình và chuyển động tự tạo bằng TypeScript, nội bộ | Hai bàn tay, móng, cẳng tay, tay áo. Tiết diện theo mm, xuất mét, gốc tại trục cầm +Y, tay trái đối xứng. Màu đỉnh, pháp tuyến theo bề mặt, không có UV/texture ngoài. | Rig dùng trong game, chờ duyệt art |
| PA04-02 | Slow Life, cùng quyền. Tái sử dụng cần của Phase 04 | Cuốc, túi hạt, bình tưới và giỏ tre cầm tay. Một mức chi tiết cận cảnh, không thêm collider gameplay hay tệp tải ngoài. | Trình diễn 06A, chưa có hoạt ảnh tiếp xúc 06B |
| PA04-03 | Slow Life, dùng lại [mô hình cây trồng](../src/render/plants.ts) của dự án | Tám loại nông sản thu gọn. Mỗi loại dùng chung hình học, tạo khi cần và dùng lại các bản đã ẩn. Tối đa 8 món hiển thị. | [Ảnh từ build](evidence/06A/PA-04/compare.html#harvest), không có tài sản bên ngoài |

Mỗi tay có 2.812 đỉnh, 5.216 tam giác. Cẳng tay và phần tay áo phía trên lần lượt có 3.712 và 960 tam giác. [Số đo rig](evidence/06A/PA-04/metrics/rig.json). Hình tham khảo câu cá chỉ dùng quan sát tư thế, không đưa hình gốc vào game.

## 15/12/2026 · Hạ tầng kiểm thử

Không đổi asset, giấy phép hoặc dependency. Ảnh tạm và log thử Playwright nằm trong `test-results/` cục bộ. [Số đo workers](TEST_STRATEGY.md) chỉ phục vụ QA.

## 06A · PA-03 · 15/12/2026

Nút chạy, dừng và trình đổi phím dùng chữ và CSS của dự án. Tái sử dụng vật liệu và bóng tiếp xúc sẵn có của đàn vật nuôi khi chuẩn bị shader cho màn hình và phản chiếu. Không thêm asset phân phối, thư viện, nguồn ngoài hoặc phí cấp phép. [Ảnh, video và log kiểm thử](evidence/06A/PA-03/) do dự án tạo từ bản production, chỉ dùng cho QA.

## Tải cảnh sau PA-02 · 15/12/2026

Tái sử dụng vân gỗ 1024×512, đất 512×512 và tán thông 256×640 của [batch.ts](../src/render/batch.ts) và [shore.ts](../src/render/shore.ts) cho cả thế giới và các nhóm mở rộng. Số canvas nguồn tương ứng giảm từ 8/9/9 xuống 1/1/1. Diện tích RGBA8 lý thuyết của ba nhóm giảm từ 30,625 MiB xuống 3,625 MiB, chưa tính mipmap, bản sao hay bộ nhớ tạm. Không phải số đo VRAM. Không đổi seed, kích thước, quyền sử dụng hoặc thêm tài nguyên phân phối. [Ảnh và log nội bộ](evidence/06A/initial-load/) chỉ dùng QA.

## 06A · PA-02 · 15/12/2026

Giữ tay và cần nội bộ [tackle.ts](../src/render/tackle.ts). Chỉ thêm dịch chuyển theo nhịp thở vào điểm cầm khi nghỉ. Camera, FOV và chuyển động được tính bằng mã. Không thêm mesh, texture, âm, gói, nguồn ngoài hay chi phí bản quyền. [Ảnh, clip WebM và số đo](evidence/06A/PA-02/) do Playwright thu cục bộ từ bản dựng của dự án, phục vụ QA, không đóng gói vào dist. Chưa duyệt rig hoặc art cuối.

## 06A · PA-01 · 15/12/2026

Không thêm tài nguyên runtime, dependency, license hay nguồn ngoài. Các trường chất liệu và độ ướt trong [ground.ts](../src/world/ground.ts) là dữ liệu tiếp xúc. Dốc, bậc và đá ướt dùng fixture số. Chưa có âm bước hoặc rig mới. [Clip, ảnh bến và số đo](evidence/06A/PA-01/) do Playwright ghi cục bộ từ dist của dự án, chỉ dùng cho QA, ngoài gói phát hành.

## Phase 00
Phase 00 dùng tài nguyên tạo trực tiếp từ mã dự án. Không tải model, font, ảnh hoặc âm thanh bên ngoài. Kích thước dưới đây là kích thước texture khi tạo, chỉ favicon có tệp tải độc lập.
| ID | Path | Source URL | Author | License | Attribution | Size | LOD | Status |
|---|---|---|---|---|---|---|---|---|
| P00-01 | src/render/Deck.tsx | Nội bộ | Slow Life | Nội bộ, chưa cấp phép phát hành riêng | Không | Vân gỗ 1024×512 | Một mức | Bến và đèn thử |
| P00-02 | src/render/shore.ts | Nội bộ | Slow Life | Như trên | Không | Tán thông 256×640 | Instancing | Đồi và rừng thử |
| P00-03 | src/render/sky.ts, Lake.tsx | Nội bộ | Slow Life | Như trên | Không | Reflection target 768×512 | Cache theo camera | Shader bầu trời và nước thử |
| P00-04 | src/ui/App.tsx, public/lake.svg | Nội bộ | Slow Life | Như trên | Không | SVG inline và favicon 318 B | Vector | Logo, favicon và icon điều khiển |

Các tài nguyên thử không phải art đã nghiệm thu. Thay cảnh kiểm thử khi xây world và đánh giá lại theo UX-04/07. Ảnh trong evidence là kết quả build, không đóng gói vào dist. Đã kiểm tra metadata MIT của React, React DOM, Three.js và R3F trong package cài đặt. Kiểm kê notice đầy đủ trước phát hành.

## Phase 01 · 14/12/2026
Tất cả dòng P01 do Slow Life tạo tại chỗ. Không có URL nguồn ngoài, yêu cầu attribution bên thứ ba hay tệp asset tải riêng. Quyền sử dụng nội bộ dự án, chưa cấp phép phát hành riêng. Không mua, nhúng hoặc phân phối lại font. Bảng dùng Georgia hoặc serif hệ thống. Kích thước dưới đây là tài nguyên khi chạy.

| ID | Đường dẫn | Nội dung và kích thước | LOD / sử dụng | Trạng thái |
|---|---|---|---|---|
| P01-01 | src/render/batch.ts, structures.ts | Gỗ 1024×512 chuyển từ Deck, đất luống 512², bảng tên 512×128, nhà và nội thất | Mesh instancing, bảng riêng | Art Phase 01 |
| P01-02 | src/render/terrain.ts, nature.ts, shore.ts | Bản màu 2048², chi tiết 512², tán thông 256×640, hoa và cỏ | Địa hình theo vành, cành chi tiết gần trại, ít cỏ hơn trên touch | Art Phase 01 |
| P01-03 | src/render/Deck.tsx, Lake.tsx, sky.ts | Bến, dây, đèn, shader nội bộ P00-03, phản chiếu 768×512 hoặc 384×256 | Cache theo camera, bóng 2048² hoặc 512² | Art Phase 01 |
| P01-04 | src/ui/App.tsx | Biểu tượng dụng cụ, tương tác, mắt và nhảy SVG inline | Vector | HUD Phase 01 |

P00-01/02 là mốc lịch sử. Các tài nguyên P01 chưa được duyệt art cuối. Ảnh build và số đo trong docs/evidence/01 nằm ngoài dist.

## Phase 02 · 14/12/2026

Tác giả Slow Life, nguồn nội bộ trong các tệp dưới đây, không có URL ngoài, không phát sinh phí, attribution bên thứ ba hay tệp tải riêng. Quyền sử dụng nội bộ dự án. Chưa cấp phép phát hành riêng, chưa duyệt art hoặc âm thanh cuối. Không thay đổi gói thư viện và lockfile.

| ID | Đường dẫn | Nội dung và kích thước | LOD / sử dụng |
|---|---|---|---|
| P02-01 | src/render/plants.ts, src/farm/config.ts | 3 giống × 4 giai đoạn, màu đỉnh, lá cong và gân, hoa, quả, củ | Sinh mesh khi cần, instancing theo giống và giai đoạn, một mức chi tiết |
| P02-02 | src/render/garden.ts, batch.ts | Luống 48×40 phân đoạn, texture đất 512² nội bộ P01, cuốc, bình tưới, tối đa 72 hạt hiệu ứng cùng lúc | Instancing đất và hạt, dụng cụ chỉ hiện lúc thao tác |
| P02-03 | src/audio/farm.ts | Web Audio mono, buffer nhiễu 1 giây theo sample rate thiết bị, bộ lọc và oscillator | Dùng lại buffer cho xới, gieo, tưới, bón, hái và nhổ |
| P02-04 | src/ui/Garden.tsx | SVG nội bộ 32×32 cho rau quả, dùng font hệ thống | Vector, menu túi và chọn hạt |

## Phase 03 · 15/12/2026

Tác giả Slow Life, nguồn nội bộ ngay trong tệp liệt kê. Không có URL nguồn ngoài, tải asset riêng, mua tài nguyên hay phát sinh yêu cầu ghi công mới. Quyền sử dụng nội bộ dự án, chưa duyệt art hoặc âm thanh phát hành. Dùng Three.js và BufferGeometryUtils trong cùng gói đã cài đặt. Đã kiểm tra `node_modules/three/LICENSE` (MIT, © 2010–2026 three.js authors). Giữ notice khi phân phối. Không thêm gói hoặc đổi lockfile.

| ID | Đường dẫn | Nội dung và kích thước | LOD / sử dụng |
|---|---|---|---|
| P03-01 | src/render/chickens.ts | Ba phối màu lông, thân, cánh, đuôi, cổ, đầu, mắt, chân và bóng tiếp xúc dùng chung texture 64² | Mesh màu đỉnh ghép theo 9 khớp mỗi con, một mức chi tiết. Ngừng vẽ nhóm ngoài 39 m từ giữa sân |
| P03-02 | src/render/chickens.ts, structures.ts | Cổng trượt, tay nắm, hai máng, 360 hạt thóc, nước, trứng, ổ rơm, chỗ ngủ, chổi, hai bảng tên 512×128 | Đồ tĩnh dùng Batch, thay đổi lượng trong máng và số trứng theo bản lưu. Chữ Georgia hệ thống |
| P03-03 | src/audio/farm.ts | Tiếng bước, mổ, uống, cục tác, tiếng gà khi vuốt ve. Dùng lại buffer nội bộ 1 giây và oscillator Web Audio | Giảm âm theo khoảng cách trong 10 m và hướng nhìn, không tải tệp audio |
| P03-04 | src/ui/Garden.tsx | Biểu tượng trứng 32×32 trong túi | SVG nội bộ |

## Phase 04 · 15/12/2026

Nguồn nội bộ Slow Life tại các đường dẫn dưới đây, không URL tải ngoài, không mua tài nguyên và không thêm nghĩa vụ ghi công. Đã đối chiếu `node_modules/three/LICENSE`, MIT © 2010–2026 three.js authors. Giữ notice khi phân phối. Các tệp sinh bằng mã được tính trong bundle. Hình ảnh và âm thanh cần đánh giá trước bản phát hành.

| ID | Nguồn | Nội dung | Kích thước và cách dùng |
|---|---|---|---|
| P04-01 | src/render/tackle.ts | Cần có tay cầm, bàn tay, guồng quay, khoen, phao, dây và dự báo đường ném | 18 đoạn cần, 4 khoen, 33 đỉnh dây, 22 chấm dự báo instanced. Một mức chi tiết góc nhìn thứ nhất, ẩn khi bỏ cần |
| P04-02 | src/render/tackle.ts, sky.ts | Bọt nước, sóng tròn, nhiễu phản chiếu và bóng cá dưới phao | Tối đa 24 giọt instanced. Hai uniform vec4 trong shader hồ hiện có, không tải texture |
| P04-03 | src/ui/Fishing.tsx, App.tsx | Minh họa rô phi, chép, trắm cỏ và hồi vân, nút mở sổ | SVG 240×110 cho sổ, kết quả và túi, icon 24×24. Chữ hệ thống |
| P04-04 | src/audio/farm.ts | Quăng cần, phao rơi, cắn mồi, guồng quay, vùng vẫy, hụt và bắt cá | Tái sử dụng buffer noise 1 giây với bộ lọc và oscillator, không có tệp âm thanh tải riêng |

## Phase 05 · 15/12/2026

| ID | Nguồn | Nội dung | Kích thước và cách dùng |
|---|---|---|---|
| P05-01 | src/ui/App.tsx, Inventory.tsx | Biểu tượng túi và bao phân do dự án Slow Life vẽ bằng SVG | 24×24 và 32×32 trong bundle, không tệp rời, không cần LOD |
| P05-02 | src/ui/Garden.tsx, Fishing.tsx, Inventory.tsx, inventory.css | Tái dùng hình rau, trứng và 4 cá trong túi, kho và quầy. Chữ hệ thống | SVG nội bộ 32×32 và 240×110. Không phân phối tệp font |

Không thêm nguồn ngoài, gói, chi phí hoặc nghĩa vụ ghi công. Ảnh kiểm thử trong docs/evidence/05 chỉ dùng làm bằng chứng, không tải khi chơi.

## Phase 06 · 15/12/2026

Tác giả dự án Slow Life. Hình học, màu, shader, sóng âm và SVG tạo trong mã nguồn. Không nhập tệp bên ngoài, không có giấy phép hay ghi công bên thứ ba mới. Dùng Three.js, Web Audio và font hệ thống hiện có. Kích thước bundle và số đo được ghi trong PROGRESS. Chưa duyệt art và âm thanh cuối.

| ID | Nguồn | Nội dung | Kích thước và cách dùng |
|---|---|---|---|
| P06-01 | src/render/plants.ts, garden.ts | Dâu hoa trắng và quả đỏ, lá bắp cải cuộn, đĩa hoa hướng dương, khoai có hoa và củ, dây bí có quả chia múi | 8 giống × 4 giai đoạn, 2 mức lưới theo khoảng cách. Sinh khi dùng và gom instance tối đa 60 ô |
| P06-02 | src/render/structures.ts, batch.ts, nature.ts | Nhà kính, cửa khóa, van và đầu phun, mái chuồng, máng, rơm, bãi cỏ, ao vịt | Dùng lại vân gỗ, đất và bảng chữ 512 × 128. Kính bán trong theo góc. Tối đa 288 giọt tưới |
| P06-03 | src/render/parts.ts, chickens.ts, livestock.ts | Vịt, dê, cừu, bò và gà ghép theo khớp, trứng, thóc, cỏ, nước, gợn ao | Tạo theo con đã mua, ẩn model ngoài 39 m. Tái dùng bóng tiếp xúc 64 × 64 |
| P06-04 | src/audio/farm.ts | Tiếng vịt, dê, cừu, bò với cao độ, nhịp và bộ lọc riêng | Tổng hợp sau tương tác, suy giảm theo khoảng cách cho âm tự nhiên |
| P06-05 | src/ui/Garden.tsx, Inventory.tsx | Biểu tượng hạt và nông sản, trứng vịt, sữa và len | SVG 32 × 32 trong bundle. Ảnh ở docs/evidence/06 chỉ dùng kiểm thử |

## 15/12/2026 · Kiểm kê Kit 1.1

Không có asset, font, âm thanh, package hay license mới. [public/lake.svg](../public/lake.svg) là tệp duy nhất ở public. Các ảnh 00–06 vẫn là bằng chứng lịch sử. Bộ ảnh đo lại nằm ở test-results, không nằm trong dist. Mục tiêu [ART_DIRECTION](ART_DIRECTION.md) chưa phải phê duyệt sử dụng cho release.

| Nhóm cần rà lại | ID gốc | Việc phải có trước khi thay hoặc duyệt |
|---|---|---|
| Tay, tool, cá | P02-02, P04-01/02 | 06A/B kiểm điểm nắm, clip, hành lang phao. 09.4 đo pass nước. |
| Mặt đất, cây, công trình, luống | P01-01–03, P06-01/02 | 09.1–09.5 kiểm tỷ lệ, LOD, mật độ texel, lặp vật liệu và bóng. |
| Đàn | P03-01/02, P06-03 | 09.6 kiểm rig, clip, stride, culling và chi phí 16 con. |
| Âm, icon, font | P02-03/04, P03-03/04, P04-03/04, P05-01/02, P06-04/05 | 08/10 kiểm nguồn, mute, attribution, đọc tiếng Việt và license nếu nhúng. |

Mỗi mục mới cần ID riêng, phiên bản, đường dẫn nội bộ, URL gốc hoặc mã nội bộ, tác giả, bằng chứng license và ngày kiểm, quyền chỉnh sửa/phân phối, câu ghi công và vị trí credits, biến đổi, dung lượng nén/giải nén, LOD, nền tảng, fallback, trạng thái duyệt và link ảnh/profiling. Với rig ghi thêm skeleton, số xương, clip và pivot. Không dùng ID asset thay ID issue trùng tên. Trước UX-07/REL-02 kiểm notice gói và từng asset trên dist thực.

### Chi phí 09.1A · Lake-Celrr1oB

[Terrain](../src/render/terrain.ts) giữ map nền và dùng [grain RGBA](../src/render/terrainDetail.ts) 512² data tuyến tính, lặp, mip và anisotropy 4. Mặt nạ cục bộ 512×384 RGBA8, clamp, mip, xấp xỉ 1 MiB mới. Material sở hữu cả ba texture, giải phóng theo disposeScene. Hình học tăng ròng 10.340 tam giác main, thêm 425.644 B buffer ở V2. Không có LOD riêng cho sỏi, chi phí nộp lệnh còn khi quay lưng. [Bảy WebP và log](evidence/09.1A/images.json) do dự án tạo từ production, dùng lại hai PNG cũ. Chỉ nằm trong docs, không giao cho client game.

### D102 · Gỗ công trình 09.3

[highlandPine.webp](../src/render/highlandPine.webp) · nguồn nội bộ do dự án sinh ngoại tuyến, seed 31968, được sửa và phân phối cùng game. Không ảnh ngoài, không phụ thuộc runtime mới. Vân sớm/muộn, sợi, 9 mắt, nhiễu liên tục và pha biên hai chiều. Một ô 1024×512 sRGB thay canvas cùng kích thước, không chứa bóng của nẹp cửa kho. Dùng chung ba preset. Giữ nguyên atlas riêng của D101.

- 123.158 byte, SHA-256 67c63398f4dd896f3a37081aee50f225839305e6e09bd41395c1325f948f943e. [Tiết diện và UV](../src/render/timber.ts) theo mét, [chi tiết động](../src/render/joinery.ts) theo proxy. Tổng dist tăng 132.856 byte so D101, truyền lạnh tới điều khiển tăng 126.926 byte. [Hash build và ảnh](evidence/09.3/images.json) · [chi phí](evidence/09.3/cost.json). Tám ảnh WebP và clip WebM từ gameplay chỉ cho QA, ngoài build. Không đổi giấy phép hoặc dữ liệu nguồn D101.

### D148 · 11.3

Không đổi nguồn, quyền hay bytes ảnh. Hai WebP highlandPine và storePine dùng chung logic tải, texture thuộc cảnh, giữ vertex color khi mất file. [Manifest và chi phí](evidence/11/README.md).

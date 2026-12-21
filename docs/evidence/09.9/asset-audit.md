# UX-07 · Tài nguyên và quyền sử dụng

[Manifest chính](../../ASSET_MANIFEST.md) · [Kiểm kê A](../09.0/ASSETS.md) · [Tệp, byte, SHA-256 và gói](assets.json) · [Bản dựng](builds.json)

**PARTIAL, chưa ký duyệt quyền phát hành.** Đối chiếu 32 ID lịch sử với nguồn ở `7436568` ngày 21/12/2026. Các mã R bên dưới gom nguồn hiện hành để tra cứu, không đổi ID lưu hay cấp phép mới. Một nhóm có thể thay nhiều phiên bản cũ. Không dùng quy cách bản đầu như chi phí hiện tại.

## Cách đọc

- Tác giả và nguồn R01–R15 là Slow Life, nội bộ theo manifest. Được sửa và dùng trong game. Không có chứng từ để cấp lại quyền bán riêng asset. Không yêu cầu attribution bên ngoài cho phần tự làm. Không có asset mua hoặc mượn mới.
- Mặc định là mesh, rig, GLSL hoặc texture procedural tạo tại runtime, đơn vị mét, Y lên. Tên module hình tương đối với [src/render](../../../src/render), âm với [src/audio](../../../src/audio), UI với [src/ui](../../../src/ui). Cột cuối chỉ phương án có thật. “Cố định” giữ cùng hình, không có model thay thế. Low giảm chi phí theo từng hệ, không phải chế độ thay WebGL2.
- [Danh mục](assets.json) ghi từng tệp của render, UI, âm và public, tổng 83 mục. Nguồn render 961.074 B gồm hai WebP. UI 114.274 B. Âm 24.706 B. Đây là dung lượng nguồn chưa đóng gói. [Số đo](performance.md) tách truyền tải, texture, hình học và các lượt vẽ. Các bộ đệm dùng chung chỉ tính một lần khi lấy số toàn cảnh.

| Mã và đối chiếu lịch sử | Tài nguyên dùng ở C và nguồn | Quy cách, chi phí, LOD và fallback |
|---|---|---|
| R01 · P00-01, P01-01, P01-03 | Ván cầu, dây và đèn · Deck, structures, timber, batch | Gỗ R03 dùng chung, batch theo vật liệu. Cầu thật cố định ở mọi mức. Bóng theo R09 |
| R02 · P01-02 | Đất, đường đá, bờ · terrain, terrainDetail, shore | Nền 1024² Low và Medium, 2048² High, chi tiết 512². 136 proxy đá bờ giữ nguyên. Đá và sỏi trong batch nền, không pass riêng |
| R03 · P00-01, P01-01, 09.3/store | Hai bản vân gỗ tự tạo ngoại tuyến · batch, storeDoor | W1/W2 dưới đây. Mip và UV theo bề mặt. Không thấy handler thay WebP lỗi trong browser. Nhánh không DOM của cửa dùng map rỗng, không tính là fallback runtime |
| R04 · P00-02, P01-02, VA-02 A–D | Thông, bụi, hoa, cỏ · pine, shore, nature, flowers, grass, foliage, breeze | 576 thông, 34 bụi, 12 chậu treo. Tán xa 256 × 640, gió bằng uniform, màu instance. Cắt theo khoảng cách và cấp chi tiết, giữ collider khi hình xa đổi |
| R05 · P01-01, P06-02, VA-03 | Kho, nhà kính, mái chuồng, van, rào · structures, storeDoor, joinery, batch | Ván, mái và kính theo batch. Cửa và van là khớp riêng, lọc theo frustum, không thay collider. Biển 512 × 128 |
| R06 · 07A–D, VA-08A/B | Vỏ, rèm, ghế, bếp, lò, trà, đồ trang trí · shell, interior, kitchen, hearth, dining, parlor, loft, workshop, upholstery, tea, decor, fixtures | Một cabin [10 × 8 m](../09.8A/refinement/LAYOUT.md). Vải 128² và 256², khay mới 1.608 tam giác, 47.664 B, preview dùng chung hình. Giữ neo và lưới tương tác ở Low |
| R07 · VA-08C, PA04-01 | Chăn, gối và tay vén · bedroom, cabinBuffers, hands, handMotion | Biến dạng lưới đã có, một cặp tay. Tắt hoạt cảnh, bỏ qua hoặc giảm chuyển động không tạo bộ asset khác. [Chi phí và lifecycle](../09.8C/refinement/performance.md) |
| R08 · P00-03, P01-03, P04-02 | Mặt hồ, gợn, bọt, phản chiếu · Lake, water, graphics, tackle | Một đích 384 × 256 / 768 × 512 / 960 × 640 theo mức. Cache và loại lượt thừa khi khuất, shader Low giản lược. Không thêm đích cho C08 |
| R09 · P00-03, VA-07/A, VA-08 | Trời, sương, đèn, mưa, khói, lá · sky, lighting, ambient, traces, response | Shadow 512² / 1024² / 2048². Pool lá và côn trùng 20 / 36 / 52. Vệt mưa tái dùng, cắt dưới mái. Bầu trời procedural không cần ảnh mạng |
| R10 · P02-01/02, P06-01, PA04-03 | Ô đất, 8 cây, nông sản · plants, garden, batch, harvestBasket | [32 tổ hợp](../09.5/catalog.webp), 60 ô khi mở hết, đất 512². Batch giống × pha, ngưỡng cây 8 / 10 / 12 m. Mẫu xa rút gọn, stage và ID giữ nguyên |
| R11 · P03-01/02, P06-02/03 | Gà, vịt, dê, cừu, bò, ổ và máng · chickens, livestock, animalBatch, animalMotion, animalCoat | Đàn 16 con, tile lông R8 128² seed 4711, mip 21.845 B. Giảm cập nhật hình xa, giữ AI. [Mẫu tiếp xúc và chi phí](../09.6A/README.md) |
| R12 · PA04-01/02, P04-01 | Hai tay, cuốc, bình, hạt, giỏ, cần và guồng · handModel, hands, implements, gardenRig, hoeRig, wateringRig, careRig, rodModel, fishingRig, landingRig, tackle | Sáu slot, vải 64² RGBA 21.844 B với mip. Ba mesh mỗi tay 6.352 + 3.360 + 1.632 tam giác. Dây động 4 đoạn tới khoen và 32 ra phao. Tư thế nghỉ và steady dùng cùng rig |
| R13 · P00-04, P01-04, P02-04, P03-04, P04-03, P05-01/02, P06-05 | Favicon, SVG, biểu tượng, túi, món và sổ · public/lake.svg, App, Garden, Fishing, Inventory, Kitchen, Homestead, Weather | Favicon 318 B, inline 24², 32² và cá 240 × 110. Vector không LOD, chữ hệ thống, không tải font |
| R14 · P02-03, P03-03, P04-04, P06-04, PB01-02 | Web Audio do dự án tổng hợp · farm, mixer, footsteps, soundscape | Nhiễu mono 1 giây theo sample rate, oscillator và bộ lọc. Không có mẫu thu ngoài. Cue C08 dùng điểm phao. Mute hoặc thiếu AudioContext vẫn cần thao tác bằng hình |
| R15 · PB01-01, PA04-02 | Vòng nhắm, tiếp xúc, chuyển động và phản hồi · focus, contact, handContact, response | Một chỉ dấu theo đích. Tắt hỗ trợ hoặc rung không đổi lệnh. Dùng lại rig, không post-process mới |

## File riêng và giấy phép ngoài

| Mã | Phân loại và nguồn | Tác giả, quyền, chi phí và trạng thái |
|---|---|---|
| W1 | [storePine](../../../src/render/storePine.webp) · seed 31967 | Slow Life · sRGB 1024², 289.740 B, 5.592.404 B RGBA với mip, dùng cửa kho. D100 cho sửa và phát hành cùng game |
| W2 | [highlandPine](../../../src/render/highlandPine.webp) · seed 31968 | Slow Life · sRGB 1024 × 512, 123.158 B, 2.796.204 B RGBA với mip, dùng lại trên nhiều công trình. Quyền như W1 theo D102 |
| X1/X2 | [Concept nội và ngoại thất](../../art-references/lakeside-cozy-cabin/README.md) · chủ dự án cung cấp theo D118 | PNG 1672 × 941, 2.975.335 / 3.416.605 B. Chỉ tham khảo, tác giả gốc và quyền phân phối pixel chưa xác minh. Không dùng làm texture, không có trong dist hoặc gói review |
| X3 | [Ảnh định hướng Đà Lạt](../09.0/ASSETS.md) | Chủ dự án cung cấp để đối chiếu. Chưa xác minh tác giả, kích thước tệp gốc và chuyển quyền. Không nhập vào game |
| X4 | [Open-Meteo](https://open-meteo.com/en/docs) · dữ liệu tùy chọn | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), lọc và quy đổi tại meteo, ghi nguồn ở Weather. Dữ liệu biến đổi, không có byte cố định hoặc LOD. Mất mạng có mô phỏng. Không gọi API trong ma trận |
| X5 | Thư viện sản xuất · [lock](../../../package-lock.json) | 18 mục non-dev theo lock, gồm type và phụ thuộc gián tiếp. 17 MIT, ieee754 BSD-3-Clause. Mục non-dev không đồng nghĩa đã bundle. Kích thước phân phối xem builds.json. Không tự gỡ notice |
| QA99 | Hình, clip, sơ đồ và báo cáo tự tạo từ dự án | Ngoài runtime, chỉ dùng xét nội bộ. Không đưa evidence vào public, preload hay đồ họa. Xem review.html, không lấy ảnh QA thay asset |

**Kiểm quyền còn thiếu.** Tệp nguồn, dist và hash W1/W2 trùng nhau. Không thấy GLB, audio, decoder hay font mới. Seed và mô tả quy trình không thay thế file sinh ngoại tuyến, chưa tái tạo byte từ seed. Bản cài `@react-three/fiber` 9.8.2 ghi tác giả Paul Henschel và MIT trong metadata, không thấy file LICENSE/NOTICE kèm gói. 17 mục khác có tệp license cục bộ. Trước phát hành đối chiếu văn bản gốc theo đúng phiên bản với [upstream](https://github.com/pmndrs/react-three-fiber), ghi công và giữ đủ notice trong gói phân phối. Kiểm lại [điều khoản API](https://open-meteo.com/en/terms) và gói phù hợp mục đích thương mại, kiểm hiển thị nguồn, xác nhận quyền với chủ dự án. Không coi việc không phát sinh asset ngoài là UX-07 PASS.

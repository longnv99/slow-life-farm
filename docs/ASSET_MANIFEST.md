# Asset manifest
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

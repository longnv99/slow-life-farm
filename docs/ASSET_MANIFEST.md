# Asset manifest
Phase 00 dùng tài nguyên tạo trực tiếp từ mã dự án. Không tải model, font, ảnh hoặc âm thanh bên ngoài. Kích thước dưới đây là kích thước texture khi tạo, chỉ favicon có tệp tải độc lập.
| ID | Path | Source URL | Author | License | Attribution | Size | LOD | Status |
|---|---|---|---|---|---|---|---|---|
| P00-01 | src/render/Deck.tsx | Nội bộ | Slow Life | Nội bộ, chưa cấp phép phát hành riêng | Không | Vân gỗ 1024×512 | Một mức | Bến và đèn thử |
| P00-02 | src/render/shore.ts | Nội bộ | Slow Life | Như trên | Không | Tán thông 256×640 | Instancing | Đồi và rừng thử |
| P00-03 | src/render/sky.ts, Lake.tsx | Nội bộ | Slow Life | Như trên | Không | Reflection target 768×512 | Cache theo camera | Shader bầu trời và nước thử |
| P00-04 | src/ui/App.tsx, public/lake.svg | Nội bộ | Slow Life | Như trên | Không | SVG inline và favicon 318 B | Vector | Logo, favicon và icon điều khiển |

Các tài nguyên thử không phải art đã nghiệm thu. Thay cảnh kiểm thử khi xây world và đánh giá lại theo UX-04/07. Ảnh trong evidence là kết quả build, không đóng gói vào dist. Đã kiểm tra metadata MIT của React, React DOM, Three.js và R3F trong package cài đặt. Kiểm kê notice đầy đủ trước phát hành.

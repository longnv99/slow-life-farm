# Hợp đồng renderer · WebGL2 / R3F

**Mốc 06**. [Lake](../src/render/Lake.tsx) dựng cảnh theo nhóm, một useFrame theo dõi pose, bóng tĩnh và gương riêng 768×512 hay 384×256. `pointer: coarse` chọn mức cỏ, bóng 512 thay 2048 và DPR tối đa 1 thay 1,5. Chưa có ba preset hoàn chỉnh. [sky](../src/render/sky.ts) trộn mẫu phản chiếu theo hướng nhìn, gợn và wake. Biến depth tại đây phụ thuộc góc tia, chưa phải độ sâu đáy. [garden](../src/render/garden.ts) gom theo loài, giai đoạn và LOD dựa vào ô camera 4 m. Không gắn logic thưởng vào visibility.

## Thứ tự và chi phí

| Bước | Quy tắc đích | Kiểm tra |
|---|---|---|
| Simulation → view | Giữ một vòng R3F. Sau fixed steps nội suy mắt, lấy chung snapshot, cập nhật transform, vật liệu và instance thay đổi. HUD khoảng 8 Hz hoặc có lệnh. | Ghi thời gian step, sync, render riêng. Chạy lại cùng input, đổi preset không đổi world. |
| Địa hình và phủ xanh | Dùng cùng hàm nền và bờ với gameplay, texture nhiều tỉ lệ pha theo mép đường, độ dốc và ẩm. Batch theo vật liệu và vùng có bounds đúng. LOD có dải chuyển. Gió và tiếp xúc dùng biến dạng gần, giữ gốc. | Đo culling và tam giác từng vùng. Kiểm bờ, bậc, tuyến đi, tán chéo và mép chuyển. |
| Ánh sáng và bóng | Ánh sáng môi trường, mặt trời và đèn lấy từ cùng snapshot 08. Cập nhật bóng theo thay đổi hình học hoặc góc sáng đủ lớn. Tách bóng tiếp xúc gần. Thử AO, sương thể tích sau khi đo, có fallback nhẹ. | So bóng động dưới mái, đêm, góc sát chân. Không render lại shadow chỉ do độ ẩm. |
| Phản chiếu | Giữ gương phẳng, loại nước, tay và overlay khỏi pass. Cập nhật theo camera gồm FOV/aspect, thay đổi nguồn sáng, geometry và thời tiết. Thử ngưỡng sai số chiếu trên màn hình, cache khi hồ khuất. | Đếm lượt vẽ thật khi đứng, thở, quay và kéo cá. Kiểm ảnh cũ, viền gương, giữ trạng thái render target sau lỗi. |
| Nước, kính | Fresnel theo góc, độ sâu từ khoảng cách bờ hoặc đáy, khúc xạ giới hạn và mặt phản sáng. Low thử màu độ sâu và phản chiếu giảm cỡ. Kiểm thứ tự alpha, giảm chồng lớp. | Phải còn thấy dây, phao, sóng và phần khô trong kính. Không đổi phép kiểm cast theo shader. |
| VFX và trình bày | Pool giọt mưa, bắn nước, bụi, lá và côn trùng phù hợp. Loại phần dưới mái trước vẽ. Thử AA, tone mapping, grading riêng từng bước. Quản lý sRGB đầu vào màu, dữ liệu tuyến tính, một lần chuyển ở đầu ra. | So bật/tắt, kiểm shader tùy biến đang chuyển màu thủ công. Không double gamma, không blur HUD hay lạm dụng bloom. |
| UI và vòng đời | DOM overlay độc lập, pause dùng demand. Cache theo tài nguyên và mức, hủy tải lỗi thời. Chủ sở hữu dispose geometry, material, texture, instance và render target sau người dùng cuối. | Lặp load/reset, chuyển preset và context loss. Kiểm đếm sau hồi phục, fallback giải thích được. |

**Cách chọn**. Đo từng pass kể cả mirror, shadow và hậu kỳ, tổng draw, tam giác, thời gian CPU/GPU, tải ảnh và bộ nhớ theo [ngân sách](PERFORMANCE_BUDGET.md). Chỉ thêm pass nếu có cặp ảnh chứng minh lợi ích và còn dư trên thiết bị đích. Kiểm thử frustum trước occlusion phức tạp. Với asset nhập, thử GLB, mesh và texture nén có fallback tương thích, lazy theo khoảng cách với giới hạn cache. Tính cả decoder và thời gian warm shader. Không thêm dependency chỉ vì có kỹ thuật trong danh sách.

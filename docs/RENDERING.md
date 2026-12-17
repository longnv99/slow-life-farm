# Hợp đồng renderer · WebGL2 / R3F

## Phân trách nhiệm từ 09.0A

- [09.0](../phases/09.0-audit.md) ghi cấu hình thật và baseline. [09.0A](../phases/09.0A-graphics.md) đưa ra ba cấu hình thử có thể khóa độc lập với input. Tách khả năng chạm, rung, reset phiên và chất lượng. Không để đổi mức dựng lại luồng gameplay, hủy lệnh, mất rung hoặc đưa người chơi về hiên. 11.0–11.3 chốt chi phí trên cảnh hoàn chỉnh, 11.4 mới hoàn thiện Auto.
- Đếm tất cả pass trong cùng frame, tách main, shadow, mirror và hậu kỳ. Đánh dấu lần vẽ màn hình đầu và thời điểm nhận input, không tính gương là màn hình. Đo CPU và GPU riêng khi có thể. Không suy thời gian GPU từ rAF hoặc số draw. [E08-01](KNOWN_ISSUES.md) còn mở.
- Gương chỉ cập nhật khi cần và có khả năng thấy mặt hồ. Dùng bounds mặt nước với biên cho sóng. Khi chắc chắn khuất, bỏ pass nhưng ghi thay đổi. Cập nhật trước khung nhìn lại, kể cả khi đổi FOV, ánh sáng, thời tiết hoặc hình học. Không bỏ pass nếu chưa chắc khuất. Khôi phục render target và visibility cả khi lỗi. Kiểm cạnh màn hình và khi kéo cá.
- Tách hình khỏi AI, input, âm và mốc tương tác khi culling. Dùng chung geometry/material có chủ sở hữu rõ. Giới hạn cache, giải phóng sau người cuối kể cả ảnh, skeleton, instance và target. Warm-up biến thể shader có chi phí lần đầu đã xác định, theo dõi cả chi phí khởi động. Tránh thêm hệ streaming, occlusion hay pass phức tạp khi chưa có nhu cầu đo được.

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

# 10 · Hình ảnh và phản hồi

Điểm tựa là **Semi-realistic Cozy Đà Lạt** theo D86. Cảnh 3D có chiều sâu, ánh sáng dịu và vật liệu thủ công. Thẻ kem, xanh rừng và minh họa nông sản hiện tại hợp với căn nhà. Khi nhìn lâu, mật độ nhãn và cách báo trạng thái cần ưu tiên hơn trang trí thêm.

|Hạng mục|Hiện trạng đọc từ CSS và ảnh|Nguyên tắc đề nghị cho 10.1|
|---|---|---|
|Chữ|Nền tảng 15px/1,4 Segoe UI, Arial. Georgia 42 cho logo, 33 cho h2, Cambria trong kho, nhãn hạt ngang 11, phụ đề 8–10|Serif 24/30 cho tiêu đề chức năng, sans 16/24 và nhãn 14/20 theo đặc tả. Kiểm dấu trên font fallback, số thẳng cột, không ép một dòng|
|Nền, viền và bóng|Dialog kem góc 23, nút HUD pill 40, kho 13, footer 20. Lớp kính #162d29b8 blur 14px và bóng nhiều tầng|Cùng nhịp 4, khoảng 8/12/16/24. Nền đặc cho số quan trọng, bớt bóng trùng. Không tăng blur khi chưa đo|
|Màu và tương phản|Nút chính trắng trên #254e40 9,36:1, lựa chọn slot 7,53:1, nhãn Bite 5,98:1. Focus vàng trên kem 1,67:1|Phân biệt vai trò nhấn, phụ, hủy và nguy hiểm bằng chữ, biểu tượng và vị trí. Giữ kem, rừng, sage, gỗ và vàng làm điểm nhấn|
|Icon, cấp bậc|SVG nét mảnh 22, slot 26. Dãy sáu nút trên phải ngang trọng số. Reset cạnh sổ và Pause. Hạt mất hình ở mobile|Giữ một action chính theo đích, nhãn ngắn cho món đang cầm, tách reset. Không dùng màu làm tín hiệu duy nhất|
|Trạng thái|Hover nền xanh, pressed vàng, disabled opacity .55. Quầy giải thích thiếu tiền, bếp nêu nguyên liệu. Không phải nút mờ nào cũng có lý do|Đo focus-visible và pressed cạnh nhau. Lý do vẫn đọc được khi disabled, ô chờ giữ kích thước, success sau ghi|
|Tải và chuyển động|Loading một dòng, H17 có Skip, thanh lực và tiến độ rõ. Panel hiện thẳng, ít dấu quay lại. Cờ steady hiện quá rộng|Tách tải dữ liệu, dựng cảnh và chờ ghi. Không bịa %. Press phản hồi ngay, thử 120–200 ms khi chuyển lớp, cho giảm chuyển động. Không kéo dài lệnh|

## Đọc trên cảnh thật của bản build

- [Trời sáng và rừng](screenshots/1366x768-hud.webp) · chữ thương hiệu sáng nằm trực tiếp trên trời, vùng bóng phụ thuộc nền. Nhãn vị trí có nền đỡ tốt hơn. [Vườn](screenshots/harvest.webp) · viền sáng dễ hòa đất vàng ở rìa dù tâm còn trống.
- [Nước phản chiếu](screenshots/667x375-float.webp) · phao cam còn phân biệt ở cự ly 11,6 m, đường dây mảnh trên vệt sáng. Nút X phủ tay phải. [Bite](screenshots/bite.webp) có chữ ngoài màu.
- [Đêm](screenshots/night.webp) và [mưa](screenshots/rain.webp) · nền biển báo câu ít biến động, phao vẫn có điểm sáng. Độ tách silhouette tay thay đổi. Mẫu Low, không chứng nhận mọi trời/preset.
- [Cabin](screenshots/wake.webp) và [bếp](screenshots/kitchen.webp) · gỗ ấm đi cùng kem, món ăn có hình và nhãn. Pause dọc dài làm mất mối liên hệ giữa hướng dẫn và vật đang nhìn. Chỉ nên giữ thông tin phục vụ lựa chọn tức thời.

## Tra cứu Astra ngoại tuyến

Dùng [skill](../../../.agents/skills/gpt-6-3-astra-cases/SKILL.md), search.mjs --limit 3 cho cozy game interface, game inventory UI, game HUD, mobile game controls, first person interaction, game menu, accessibility, UI animation. Mở rộng cozy, inventory, mobile và first person. Chọn bốn ví dụ cho cùng bài toán HUD trong thế giới 3D. Không có kết quả trực tiếp về kho, mobile hay accessibility. Dùng chuẩn repo cho các phần đó. Chỉ đọc mô tả cục bộ, chưa xem demo hay đo tác phẩm.

|Bài gốc|Quan sát qua mô tả|Tuyên bố được nêu|Đề xuất Slow Life|Đối chiếu riêng trong game|
|---|---|---|---|---|
|[@kureakurea01](https://x.com/kureakurea01/status/2131538314843000928)|HUD, slot, dialog và pause cùng bộ|Mô tả demo 20 giây, không có số đo UX|Nhất quán nhấn/chọn giữa slot và panel|Có nhiều kiểu góc và selected khác nhau|
|[@Hamerti015](https://x.com/Hamerti015/status/2131943395677352275)|Chuyển động kết hợp vật 3D và UI|Mô tả yêu cầu tạo đoạn 20 giây|Đồng bộ báo hoàn tất với tay và biên nhận|Đã thấy bước cooking và served riêng|
|[@0X_Vetra](https://x.com/0X_Vetra/status/2132130748630995250)|Tay và dây trong góc nhìn thứ nhất|Mô tả Blender 4K, không phải số đo trình duyệt|Giữ khoảng nhìn tay và đích khi đặt HUD|Phao không bị che ở sáu điểm đo, tay có giao|
|[@vib3coded](https://x.com/vib3coded/status/2132091411948261602)|Cảnh làng chiều, nước phản chiếu|Tác giả nêu thời gian, chi phí tạo cảnh, chưa xác minh|Thử độ đọc trên sáng, tối, mặt nước|Đã so ảnh hồ ngày, đêm, mưa|

Không sao chép UI, asset, mã hay cập nhật dataset. Các tỷ lệ trong bài là của [dự án](measurements/derived.json), tính cặp màu đặc theo độ chói tương đối. Chưa đo từng pixel chữ trên nền động.

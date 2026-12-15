# Hướng mỹ thuật · cao nguyên ven hồ

**Đích** là một nông trại Đà Lạt bán hiện thực. Người đứng ở hiên nhìn ra được bến, hàng thông và các lối rẽ. Khi lại gần, nhận ra đất vừa tưới, độ chín và vật có thể cầm nhờ vật liệu, hình khối và ánh sáng. Giữ vẻ yên tĩnh ở mọi preset. Chưa phê duyệt art cuối. [Đánh giá ảnh hiện hành](PROJECT_AUDIT.md) và [góc duyệt](VISUAL_QUALITY.md) là mốc so sánh.

## Ba lớp khoảng cách

| Tầm | Dấu hiệu chính | Tránh |
|---|---|---|
| Tay với tới, 0–2,5 m | Ngón ôm cán, vân theo chiều gỗ, cạnh mòn tại chỗ cầm, đường gân lá, điểm tì chân và bóng sát vật. Kích thước đối chiếu mắt cao 1,65 m và cửa nhà rộng 2 m. | Vật lơ lửng, xuyên, màu phẳng trên khối thô, chi tiết giả không cùng hướng sáng. |
| Hoạt động, 2,5–15 m | Nhận ra giống, luống ướt, con đang ăn và lối vào. Xen nhịp cao thấp, đầu lá và hoa không đồng hướng tuyệt đối. Mái nhà, kho, kính và chuồng có hình bóng riêng. | Lặp chính xác, cỏ che biển, bóng đặc làm mất thao tác. |
| Đường chân trời | Thông nhiều tầng, sườn núi giảm tương phản trong sương. Mặt hồ nối màu trời, dải bờ có chiều sâu. | Tường billboard quay mặt trước mắt, sương trắng xóa phao, đường ngắt LOD rõ. |

## Màu, ánh sáng và vật liệu

- Giữ kem `#F5F1E8`, xô thơm `#A3B18A`, xanh rừng `#344E41`, gỗ `#BC9B78`, nắng `#DDAE72` làm mốc nhận diện chung với UI. Đất nâu sẫm hơn khi ẩm, lá có sắc độ theo tuổi, quả chín nổi nhờ cả hình và màu. Tránh phủ vàng lên mọi bề mặt.
- Bình minh có sương phân tầng, trưa phân biệt lá bóng và đất mờ, hoàng hôn giữ chi tiết vùng sáng trên hồ. Đêm có nguồn sáng định vị đường và đèn nội thất ấm. Dưới mái khi mưa phải nhìn ra ranh giới khô/ướt và nghe được khác biệt.
- Dùng PBR theo vật liệu. Gỗ ráp theo thớ, đầu đinh kim loại, kính có cạnh phản sáng và còn nhìn thấy luống, đất có hạt nhiều cỡ. Cân roughness dưới ba nguồn sáng trước khi sửa grading. Không dùng bloom nặng, DOF che thao tác, motion blur hay rung để che lỗi.
- Chọn một cụm chuẩn ở 09.0 gồm tay–bình–luống, cột–kính–van và máng–con vật. Duyệt ở góc chơi, có vật chuẩn mét và cùng ánh sáng. Mỗi đợt đổi hình cần ảnh cận, trung, xa, chi phí và kết luận giữ/sửa/thay. Dù sinh bằng mã hay nhập, model cuối cần hình bóng sạch, tỷ lệ đáng tin, vật liệu đúng, không primitive thô hoặc placeholder.

## Đường vào asset

Trước khi tích hợp, điền [manifest](ASSET_MANIFEST.md) cho từng tài nguyên, nguồn gốc và quyền phân phối. Kiểm đơn vị mét, hướng, pivot, kích thước thật, UV/seam, normal, kênh màu, điểm cầm, proxy, LOD, clip và dung lượng. Không mua hay tải runtime từ nguồn ngoài tùy tiện. Không có quyền rõ thì giữ ngoài build và báo blocker. Không dùng ảnh ý tưởng làm bằng chứng.

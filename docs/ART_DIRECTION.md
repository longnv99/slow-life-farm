# Hướng mỹ thuật · cao nguyên ven hồ

**Đích** là **Semi-realistic Cozy Đà Lạt**, chân thực về chất liệu và chiều sâu, dịu mắt và thư giãn khi chơi lâu. Người đứng ở hiên nhìn ra được bến, hàng thông và các lối rẽ. Khi lại gần, nhận ra đất vừa tưới, độ chín và vật có thể cầm nhờ vật liệu, hình khối và ánh sáng. Giữ vẻ yên tĩnh ở mọi preset. Chưa phê duyệt art cuối. [Đánh giá ảnh hiện hành](PROJECT_AUDIT.md) và [góc duyệt](VISUAL_QUALITY.md) là mốc so sánh.

## Lakeside Cozy Cabin · [Hai concept được duyệt](art-references/lakeside-cozy-cabin/README.md)

- **Trong nhìn ra** — Trần dốc lộ xà dẫn mắt tới hồ. Tách sắc xanh xô thơm của bếp trái khỏi thớ thông, kem sofa và đá lò bên phải. Ánh cửa sổ làm rõ nếp đệm, chân ghế và bóng tiếp xúc. Góc ngủ riêng có giường đôi, đèn và cửa sổ hướng hồ. Chưa có ảnh riêng, cần duyệt từ tư thế nằm, ngồi và đứng.
- **Ngoài nhìn vào** — Cửa và ống khói bên trái khung kính lớn. Thấy chiều sâu, ghế, đèn và cùng nhịp đố kính. Giữ hình mái, chân cột đá, lối cỏ xen đá và cụm cẩm tú cầu ngay cả ở Low. Kiểm bóng xiên, mưa và đêm, không nung sẵn nắng chiều hoặc khói lò vào texture.
- **Duyệt** — Theo [mặt bằng](TECHNICAL.md#cabin), [D91](VISUAL_QUALITY.md) và [VA-09](../phases/09.9-review.md). Duyệt concept không thay duyệt build. Chất lượng phải đạt trong lúc di chuyển và sử dụng, kể cả khi tắt lò hoặc giảm chuyển động.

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
- Chọn ba cụm chuẩn ở 09.0 gồm tay–bình–luống, cột–kính–van và máng–con vật. Duyệt ở góc chơi, có vật chuẩn mét và cùng ánh sáng. Mỗi đợt đổi hình cần ảnh cận, trung, xa, chi phí và kết luận giữ/sửa/thay. Dù sinh bằng mã hay nhập, model cuối cần hình bóng sạch, tỷ lệ đáng tin, vật liệu đúng, không primitive thô hoặc placeholder.

## Nhất quán từ Low đến High

Low vẫn phải đọc được phao và dây, tay và dụng cụ, giống cây, độ chín, vật nuôi, ánh sáng theo giờ, khô/ướt, thời tiết và tín hiệu tương tác. Giữ bố cục, tỷ lệ, màu, điểm tiếp xúc và điểm nhận diện chung. Giảm chi tiết xa, hiệu ứng phụ, độ phân giải gương và bóng trước khi giảm chi tiết cận cảnh. Không che lỗi bằng sương đục, rung hay hậu kỳ.

## Đường vào asset

Theo [D86](DECISIONS.md), dùng procedural cho địa hình, phân bố, biến thể, gió, nước và chuyển động đáp ứng trạng thái. Dùng GLB/glTF chọn lọc cho vật thể cận, sinh vật hoặc rig cần topology và UV tốt. PBR theo nhu cầu vật liệu. Blender Python Automation là công cụ ngoại tuyến tùy chọn để chuẩn hóa, tạo biến thể, bake hoặc xuất theo lô. Không bắt buộc Blender trong quy trình hay runtime. Ưu tiên tài nguyên miễn phí có quyền rõ. Thử một mẫu đại diện từng nhóm trong cảnh thật, so chất lượng, tiếp xúc, chi phí và quyền trước khi nhân rộng.

Trước khi tích hợp, điền [manifest](ASSET_MANIFEST.md) cho từng tài nguyên, nguồn gốc và quyền phân phối. Kiểm đơn vị mét, hướng, pivot, kích thước thật, UV/seam, normal, kênh màu, điểm cầm, proxy, LOD, clip và dung lượng. Không mua hay tải runtime từ nguồn ngoài tùy tiện. Không có quyền rõ thì giữ ngoài build và báo blocker. Không dùng ảnh ý tưởng làm bằng chứng.

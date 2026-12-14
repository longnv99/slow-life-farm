# Farming — FR, BR & balance
FR-F01 chọn dụng cụ, highlight ô trong tầm 2.5m; cuốc, gieo, tưới, bón, thu hoạch có animation/audio và phản hồi trạng thái. FR-F02 hiển thị giống, độ ẩm, giai đoạn, thời gian sinh trưởng ước tính. FR-F03 nhà kính bảo vệ khỏi mưa, có tưới riêng. FR-F04 thu hoạch vào kho, không mất sản phẩm khi đầy.
## FSM
Empty → Tilled → Seeded → Sprout → Growing → Mature → Harvested. Cây tái sinh quay Growing sau thu hoạch; cây một vụ quay Tilled. Remove yêu cầu xác nhận nếu có cây. Mỗi ô có ID, cropId, growthMinutes, moisture 0–100, fertilized, harvestCount, revision. Không trồng chồng; thao tác sai không trừ vật phẩm. Tưới tăng 40 điểm clamp 100; đất khô dưới 20 làm tăng trưởng chậm còn 25%, không chết. Mưa ngoài trời +8 điểm/phút simulation; khô -1/phút, nắng nóng -1.5; nhà kính -0.7. Bón phân một lần/vụ, +20% tốc độ, không bắt buộc. Tăng trưởng chỉ theo farm clock, hệ số 0.25–1.2; mature không hỏng. Không tăng growth theo frame rate. Mỗi giai đoạn 25/55/100% có mesh riêng. Thu hoạch atomically cập nhật ô và kho; kho đầy giữ nguyên ô. Có thể tưới bằng hold kéo qua nhiều ô, mỗi ô cooldown 1s, không tiêu hao nước trong v1.
| Cây | Phút farm | Sản lượng | Tái sinh | Giá hạt / giá bán mỗi đơn vị |
|---|---:|---:|---|---|
| Xà lách | 8 | 2 | Không | 4 / 4 |
| Cà rốt | 12 | 3 | Không | 6 / 4 |
| Cà chua | 18 | 3 | 8 phút, tối đa 3 lượt | 10 / 5 |
| Dâu tây | 20 | 3 | 10 phút, tối đa 3 lượt | 12 / 6 |
| Bắp cải | 16 | 2 | Không | 8 / 7 |
| Hướng dương | 15 | 2 | Không | 6 / 5 |
| Khoai tây | 18 | 4 | Không | 10 / 4 |
| Bí đỏ | 25 | 2 | Không | 14 / 12 |
Phút farm là phút tiến trình, không phải phút trên đồng hồ bầu trời. Config có model, stage assets, giá, yield, regrow, climate modifier. Không cần code mới khi thêm cây cùng cơ chế. Hạt giống cơ bản luôn có gói cứu trợ miễn phí nếu không còn tiền/hạt/cây.
## AC
FARM-01 thao tác đúng thứ tự, sai guard không mất đồ; FARM-02 growth đúng khi đủ/thiếu nước, pause và offline; FARM-03 mưa chỉ tưới ngoài trời; FARM-04 thu hoạch đúng một lần kể cả double tap/reload; FARM-05 cây tái sinh đúng giới hạn; FARM-06 desktop/touch thao tác liên tục không mỏi, mesh phản ánh stage; FARM-07 kho đầy không mất sản phẩm.

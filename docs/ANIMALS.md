# Animal Husbandry
FR-A01 vật nuôi có tên, trạng thái và animation tự nhiên; cho ăn, nước, vuốt ve, thu sản phẩm, dọn chuồng. FR-A02 mở/đóng cổng, vật nuôi tự tìm vùng ăn/ngủ; không thoát khỏi khu vực. FR-A03 journal ghi loài, sản phẩm, mức gắn bó. Không giết mổ, chết, sinh sản hoặc bệnh trong v1.
## Behavior
Idle → Wander → SeekFood/SeekWater → Eat/Drink → Rest → Sleep; Pet là tương tác ngắn ưu tiên khi an toàn. AI tick 4Hz, stagger theo ID; waypoint trong vùng nav, steering tránh nhau, timeout 8s chọn waypoint mới; nếu kẹt 3 lần, reset về điểm an toàn ngoài tầm nhìn. Không teleport trước camera. Animation idle/walk/eat/sleep/pet tùy asset; transition blend, không trượt chân rõ. Ban đêm ưu tiên chuồng, mưa ưu tiên mái che; không khóa sản phẩm theo giờ thật. Cổng mở chỉ tới vùng chăn thả có ranh giới. Không dùng full physics cho từng con.
## Needs & production
Hunger, thirst, comfort, bond 0–100 (hunger/thirst biểu diễn mức no/đủ nước). Khởi tạo 80/80/80/0; giảm 1/phút farm, ăn +40, uống +40; dọn chuồng +30 comfort; vuốt ve +5 bond, cooldown 60s. Nếu no/nước dưới 30, production 25% tốc độ; không mất bond hoặc chết. Sản phẩm tích tối đa 2 lượt, không spoil; thu một lần mỗi production ID. Feed cơ bản và nước luôn có, không gây softlock. Sản phẩm chỉ tiến khi simulation active. Số lượng v1 tối đa 16 con, phân bổ theo sức chứa chuồng; không bán vật nuôi trong v1.
| Loài | Chu kỳ phút farm | Sản phẩm | Sức chứa đề xuất |
|---|---:|---|---:|
| Gà | 8 | 1 trứng | 5 |
| Vịt | 10 | 1 trứng vịt | 3 |
| Dê | 15 | 1 sữa dê | 3 |
| Cừu | 20 | 1 len | 2 |
| Bò | 20 | 2 sữa | 3 |
Dê/bò thu sữa bằng tương tác giữ 2s, cừu thu len 3s, gà/vịt thu tại ổ. Cancel không mất sản phẩm. Không mô phỏng sinh học chi tiết; animation tôn trọng động vật.
AC AN-01 AI không thoát vùng/kẹt lâu; AN-02 nhu cầu và production đúng clock, không chết/offline penalty; AN-03 thu sản phẩm idempotent, kho đầy an toàn; AN-04 mưa/đêm chuyển hành vi tự nhiên; AN-05 16 con không vượt budget, có bằng chứng; AN-06 touch/desktop và reload giữ tên, needs, sản phẩm.

## Tích hợp theo phiên

06 dùng sức chứa trong bảng trên và slot cố định theo ID. Máng từng loài nhận tối đa số con đang nuôi. Giữ sẵn thức ăn/nước cơ bản. “Cầm thức ăn” ở 06B là phản hồi của tay trong luồng châm máng, không tạo vật phẩm bắt buộc mới. Giữ logic theo mốc produced và collected, kiểm sức chứa **túi** trước khi nhận. Mất đích, đổi tool hoặc chưa đủ thời gian không trừ sản phẩm.

[A01–A14](INTERACTION_MATRIX.md) giao tiếp xúc cho 06B. 08 nối cùng mẫu mưa/đêm thật vào đầu vào đã thử bằng mô phỏng. 09.6 thay hình theo mode và stride, giữ nhịp AI và trần đàn. Có fixture 16 con ở 06 không đồng nghĩa đã đạt AN-05 của 11.5.

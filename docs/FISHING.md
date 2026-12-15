# Fishing — Fishing System Development
FSM đã xây ở 04, 4 loài, cast 1.5s, 3–25m, bite 4s, tension >80% 2s hoặc <20% 3s từ reference/fishing/RULES.md. Giữ phao, dây, splash, rod bend, âm thanh, thời tiết và journal. Thêm Assist: cửa sổ bite 7s, ngưỡng fail kéo dài gấp đôi, không giảm phần thưởng. Tùy chọn giảm rung camera.
Thay đổi duy nhất về reward: Caught tạo pendingCatch và journal theo catch ID đúng một lần; Keep chuyển cá vào túi atomically; Release không thêm vật phẩm; cả hai tính kỷ lục. Nếu túi đầy, giữ pendingCatch và cho Release hoặc chuyển đồ, không tự mất cá. Save pendingCatch khi reload; không restore lượt đang quăng/kéo. Không tiêu hao mồi bắt buộc; mồi nâng cao ngoài v1. Cá giữ dùng nấu/bán. Chốt thông số khi bite; đổi thời tiết không thay đổi lượt đang kéo. Không thao tác nông trại khi đang câu; cancel trước khi đổi tool.
AC FISH-01 toàn bộ G01–G06 trong reference/fishing/ACCEPTANCE.md pass; FISH-02 Keep/Release đúng kho/journal, reload pending không duplicate; FISH-03 Assist và mọi thời tiết đều chơi được; FISH-04 input đổi tool/pause không kẹt; FISH-05 túi đầy có đường thoát.

## Bảo toàn qua nâng cấp

[Luật tham chiếu](../reference/fishing/RULES.md) và [G01–G06](../reference/fishing/ACCEPTANCE.md) đối chiếu với D26–30. Khi phao chạm nước chốt loài và thời gian chờ. Khi Bite chốt cá, lực và mẫu. Tốc độ farm, rung, clip và đổi thời tiết sau đó không được sửa kết quả. Giữ giới hạn căng liên tục, trở về an toàn reset bộ đếm. Thả giữ thành tích, không tăng túi. Từ 05 khi pending chỉ cho cất bớt đồ vào kho để giải phóng chỗ, chưa được tiêu thụ cá đó.

[C01–C14](INTERACTION_MATRIX.md) dùng chung cung, điểm rơi, khoen và phao. 06A giữ hướng ngắm ổn định khi chuyển động, 06B nâng phản hồi, 07 kiểm [tiêu thụ cá](LIFE_ECONOMY.md), 08 truyền Water vào angle, 09.4 nâng hình, 10 giữ phao và cue rõ. Không đổi ngưỡng, xác suất, Assist hay thuật toán thưởng. Mọi đề xuất đổi luật phải ghi riêng trước khi áp dụng.

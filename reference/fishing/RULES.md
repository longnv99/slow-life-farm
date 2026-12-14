# Gameplay & Business Rules
Các giá trị dưới đây là mặc định đề xuất v2, không phải thông số sinh học. Đưa vào config và điều chỉnh bằng playtest.

## Fishing state machine
| State | Event / guard | Next state / action |
|---|---|---|
| Idle | Cast press, có cần, đứng tại vùng câu | Charging |
| Charging | Release | Casting; tính lực và quỹ đạo |
| Charging | Cancel | Idle |
| Casting | Phao chạm vùng nước hợp lệ | Waiting; splash, bắt đầu timer |
| Casting | Chạm bờ/vật cản | Failed; thông báo quăng lỗi |
| Waiting | Timer cá cắn | Bite; phao chìm, âm thanh |
| Waiting | Cancel | Idle; thu phao |
| Bite | Reel press trong cửa sổ 4s | Reeling |
| Bite | Hết 4s | Failed; cá thoát |
| Reeling | Khoảng cách cá về 0, chưa thất bại | Caught; tạo catch ID |
| Reeling | Tension > 80% liên tục 2s hoặc < 20% liên tục 3s | Failed |
| Caught | Keep hoặc Release | Idle; lưu kết quả đúng một lần |
| Failed | Acknowledge hoặc sau thông báo 2s | Idle; dọn phao, dây, timer |

BR-01: Chỉ một lượt câu tồn tại. Input không hợp lệ bị bỏ qua. Không quăng lần hai khi phao đang hoạt động.
BR-02: Khóa di chuyển/chạy/nhảy trong Charging đến Caught; cho phép nhìn quanh giới hạn hợp lý. Cancel trong Casting/Waiting/Bite/Reeling kết thúc lượt không thưởng. Chuột phải là Cancel/thu phao, không phải Reel; Reel dùng chuột trái hoặc nút cảm ứng.
BR-03: Pause, Journal, mất focus, pointercancel hoặc app background giải phóng input đang giữ; pause đóng băng simulation và timer câu, resume không tự quăng/thu. Đồng hồ thực cập nhật lại khi resume.
BR-04: Caught ghi journal một lần theo catch ID ngay khi thành công; Keep/Release chỉ ghi lựa chọn, cả hai tính kỷ lục. Keep chỉ là thống kê cá giữ, không có inventory hay kinh tế. Không cho phép đóng màn kết quả làm mất bản ghi.
BR-05: New Game xác nhận trước khi xóa tiến trình; giữ settings. Continue khôi phục journal, settings và vị trí an toàn gần cabin/bến; không khôi phục lượt câu dở. Save hỏng: cảnh báo, dùng mặc định, không tự ghi đè trước khi xác nhận. Save có schemaVersion.
BR-06: Da Lat Reality mặc định, giờ theo Asia/Ho_Chi_Minh; Local Reality dùng timezone địa điểm API trả về sau khi cấp quyền; Creative dùng giờ/thời tiết/gió thủ công và tùy chọn thời gian chạy nhanh. Chỉ một nguồn thời gian điều khiển môi trường tại một thời điểm.
BR-07: Đèn cabin mặc định Auto theo ngày đêm; thao tác thủ công chuyển sang On/Off, có lựa chọn Auto để khôi phục. Không tự ghi đè lựa chọn thủ công.
BR-08: Mọi thời tiết đều câu được. Trọng số loài sau điều chỉnh phải chuẩn hóa; xác suất không âm; thời gian chờ có giới hạn. Chốt thông số cá khi bite để API không thay đổi độ khó giữa lượt kéo.

## Balance config ban đầu
| Loài | Trọng số | Chiều dài cm | Cân nặng kg | Sức kéo 0–100 | Chờ giây |
|---|---:|---|---|---|---|
| Rô phi | 45 | 15–35 | 0.2–1.2 | 20–35 | 5–15 |
| Chép | 30 | 25–65 | 0.5–5 | 35–55 | 10–25 |
| Trắm cỏ | 18 | 35–90 | 1–10 | 55–75 | 15–30 |
| Hồi vân | 7 | 20–60 | 0.3–3 | 65–90 | 20–40 |

Lực quăng 0–100% tích trong tối đa 1.5s, khoảng cách đề xuất 3–25m. Tension bắt đầu 50%; thu dây tăng tension và giảm khoảng cách; thả giảm tension, cá vùng vẫy có thể tăng khoảng cách. Dùng delta time/fixed step, clamp 0–100; reset timer nguy hiểm khi trở về vùng an toàn. Không dùng RNG quyết định thắng/thua trực tiếp. Kích thước và cân nặng tương quan theo loài. Độ hiếm dựa trên trọng số cơ sở. Thời tiết/giờ/vị trí dùng hệ số cấu hình, không làm trọng số về 0. Seed RNG trong test.

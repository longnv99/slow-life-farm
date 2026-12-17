# Time, weather and simulation
Hai đồng hồ độc lập: EnvironmentClock điều khiển bầu trời/ánh sáng/âm thanh, FarmClock điều khiển growth/needs/production. FarmClock mặc định 1 phút tiến trình = 1 phút chơi active, tùy chọn 2× hoặc 4× (không ảnh hưởng câu cá); không chạy khi pause/menu/background/offline. Không dùng Date.now delta cho tiến trình, không catch-up offline, không phạt người chơi. Có thể nghỉ/ngồi và farm vẫn chạy khi scene active; pause thực sự dừng. Đổi tốc độ chỉ tác động tương lai. Creative environment chỉnh giờ/mưa/gió, không tự tăng farm clock; Creative sandbox riêng nếu thử vật phẩm vô hạn.
Environment modes kế thừa Da Lat Reality mặc định, Local Reality opt-in, Creative. Open-Meteo fields, timezone, sunrise/sunset, 15 phút refresh khi active, timeout 8s, stale 60 phút, cache/fallback simulation, attribution theo reference/fishing/TECHNICAL.md. Không lưu tọa độ chính xác, không yêu cầu quyền khi chưa chọn Local. Request generation ID/abort để tránh response cũ. Không fetch Creative. Không tuyên bố live khi cache/offline. Mưa/gió/sương chuyển mượt 10–30s, ánh sáng theo giờ, auto cabin lights không ghi đè manual. Weather affects moisture, animal shelter, fish weights; clamp để không khóa gameplay. Đà Lạt không mặc định tuyết; mùa chỉ thay đổi cảnh quan/nhẹ balance, không khóa cây; 4 mùa Creative tùy chọn sau core.
AC ENV-01 pause/background/reload không tăng farm time; ENV-02 đổi mode/giờ không nhảy growth; ENV-03 rain/animal/fish đồng bộ snapshot; ENV-04 denied/offline/timeout/stale/race đúng; ENV-05 Creative không fetch; ENV-06 audio/light chuyển mượt, manual override; ENV-07 test live thật hoặc ghi unverified.

## Hợp đồng 08

### 08A · Mô phỏng trong phiên

Theo [D84](DECISIONS.md), offline ở quy tắc tiến trình là thời gian ngoài phiên chơi active. Trang đang mở và chơi được dù mất mạng vẫn tính đúng số giây active. Không dùng tình trạng mạng để tua hay dừng đồng hồ. Khi đóng trang chỉ khôi phục bản đã ghi. Pause, menu, nền và khung trở lại không cấp thời gian trôi qua cho farm.

[EnvironmentClock](../src/core/environment.ts) nhận hàm đọc mili giây đơn điệu, mặc định dùng `performance.now()`. Mô phỏng bắt đầu lúc 10:00 quang, tốc độ 1× độc lập hệ số farm. `sampledAtMs` là mốc đầu phút trên lịch **mô phỏng** UTC+7 từ 17/12/2026, không dùng tính tuổi dữ liệu thật. Mốc thử dawn 05:00, day 07:00, dusk 17:00, night 19:00. Đổi ngày lúc 00:00. Chưa dùng giờ mặt trời thật.

- `?env=V1` đến `?env=V6` khóa phần môi trường của [sáu góc](VISUAL_QUALITY.md) lần lượt ở 05:45 sương, 10:00 quang, 08:00 khô, 18:05 quang gió 2 m/s, 14:00 mưa gió 3 m/s và 21:00 khô. Seed 808. Nếu không chỉ định gió, tạo gió theo seed và khoảng 15 phút mô phỏng. Tên lạ dùng mẫu mặc định chạy liên tục. Không thiết lập camera, vật nuôi, đèn, save, RNG câu hay cảnh chuẩn 09.0.
- `select` đặt lại mốc mock trong bộ nhớ. `read` trả snapshot v1 bất biến, dùng lại đến khi đổi phút hoặc đổi mẫu. Nguồn `simulation` (Mô phỏng). Mode `da-lat` hoặc `creative` chỉ là dữ liệu thử. Chưa có UI chọn mode, quyền, cache, tọa độ hoặc request. Creative thử kệ 07D vẫn tách biệt.
- Mưa ưu tiên hơn nóng cho farm. Đàn nhận mưa và đêm. Water ưu tiên rain → fog → hot → clear và dùng cùng pha sáng. Hiệu ứng mưa PB-06 nhận cờ mưa, giá trị nội suy và tùy chọn `pb06` không tác động ngược. Chưa ghép gió, sương, đèn hay âm theo giờ.

### Hợp đồng tích hợp toàn phase

06 chỉ truyền normal khi bước và mặc định daylight khi câu. Thử mưa, nóng và đêm trong domain chưa phải đồng bộ trực tuyến. 06B bàn giao vùng mái, 07 bàn giao trạng thái cửa, đèn và lửa. [W01–W13](INTERACTION_MATRIX.md) quy định phản hồi.

- Một snapshot có version, thời điểm lấy, trạng thái nguồn, mode, giờ tại vùng, pha sáng, mưa, nóng, sương và gió. Chọn một lần cho mỗi tick. Ánh xạ farm thành rain nếu mưa, hot nếu nóng khô, còn lại normal. Vật nuôi nhận night/rain. Water dùng clear/fog/rain/hot và dawn/day/dusk/night, giữ mốc chốt [câu cá](FISHING.md). Hiệu ứng chuyển dần không cộng thêm lần tưới.
- Đối chiếu [trường dữ liệu tham khảo](../reference/fishing/TECHNICAL.md) khi triển khai, xác minh đơn vị, điều khoản và ghi nguồn tại thời điểm đó. Mốc 10–30 s của Farm Retreat ưu tiên. Đà Lạt có thể cache, Local chỉ trong phiên sau opt-in và giải thích chuyển tọa độ cho nhà cung cấp. Không lưu tọa độ chính xác vào world, settings, log hoặc ảnh thử.
- Gắn nhãn Live, Cache (kèm tuổi), Stale hoặc Mô phỏng. Mất mạng khi đã mở vẫn có fallback. Không suy thành khả năng tải game mới khi offline. Hủy request cũ khi đổi mode, kiểm generation sau parse và trước khi áp dụng. Creative không fetch, thử đồ dùng bản nháp tách biệt.

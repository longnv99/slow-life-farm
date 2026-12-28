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

### 08B · Chọn nguồn trong Tạm dừng → Thời tiết & giờ

Áp dụng sau [08A](evidence/08A/README.md). Đà Lạt Reality là mặc định mỗi lần tải. Dùng giờ hiện tại tại vùng do Open-Meteo trả về. Trước mẫu đầu hoặc khi dịch vụ lỗi và không có cache, mô phỏng trời khô theo giờ Đà Lạt, hoặc giờ thiết bị khi chọn Local. Các mốc V1–V6 giữ nguyên, không gọi mạng khi đang khóa mẫu.

- **W09**. [Adapter](../src/core/meteo.ts) dùng Forecast API với `timezone=auto`, `timeformat=unixtime`, một ngày, kiểm timezone, offset, thời điểm, đơn vị và miền giá trị. Đọc nhiệt độ và cảm nhận °C, độ ẩm và mây %, giáng thủy và mưa mm, mã WMO, gió m/s và hướng độ, cờ ban ngày, giờ mặt trời mọc/lặn. Giờ vùng theo Intl và timestamp UTC. Pha bình minh/hoàng hôn cách mốc tương ứng dưới 60 phút, còn lại xét khoảng giữa hai mốc. Mẫu cũ giữ giờ mọc/lặn gần nhất. Thiếu mốc hợp lệ dùng fallback.
- Mưa khi rain > 0 hoặc mã mưa phùn, mưa, rào, dông. Sương theo 45/48. Nóng từ 30 °C. Giới hạn gió trong game 20 m/s. Không tạo tuyết/bão. Ánh xạ vào cùng [resolver](../src/core/environment.ts) và giữ ưu tiên của 08A. Snapshot v1 bổ sung múi giờ, nhiệt độ, mây, hướng gió và phút mọc/lặn khi có. Không dùng giờ trời để bù tick.
- **W10**. Chỉ nút “Dùng vị trí của tôi” mới xin quyền. HTTPS hoặc localhost. Giải thích tọa độ và [nhật ký nhà cung cấp](https://open-meteo.com/en/terms) trước khi chọn. Làm tròn tại máy đến 0,1°, gửi không kèm cookie hay referrer. Dùng lại vùng này trong lần chọn Local, không theo dõi vị trí liên tục. Không ghi vùng hay mẫu Local xuống đĩa. Từ chối, không định vị được hoặc trình duyệt báo thu hồi quyền thì quay về Đà Lạt kèm thông báo. Trình duyệt không hỗ trợ Permissions API chỉ kiểm được quyền khi xin vị trí.
- **W11**. Creative giữ giờ 00:00–23:59, mưa và gió 0–20 m/s trong bộ nhớ. Không fetch. Chỉ lần chơi active tiếp theo mới áp dụng dữ liệu cho farm. Không dùng chế độ này để bật bản nháp trang trí.
- **W12**. [WeatherService](../src/core/weather.ts) khởi động ngoài render. Tự động lấy mẫu khi active, online và đến hạn 15 phút, kiểm lại khi tiếp tục. Riêng thao tác chọn vị trí hoặc thử lại cho phép đồng bộ một lần khi bảng đang hiển thị, kể cả trong menu và khi tạm dừng (D152). Giữ một mẫu địa phương trong RAM theo vùng làm tròn 0,1° và dùng lại nếu còn hạn. Không tự thăm dò lúc dừng. Hết 8 giây hủy request. Đổi mode hủy request, loại callback vị trí và kết quả parse cũ. Nếu lỗi dùng cache hoặc mô phỏng. Đà Lạt lưu một mẫu chuẩn hóa tại `slow-life.weather.da-lat.v1` nếu có thể. `received` tính lịch refresh. Tuổi trên UI tính từ `current.time` (snapshot `sampledAtMs`), quá 60 phút ghi Stale. Live chỉ sau phản hồi hợp lệ còn hạn trong lượt chọn, Cache khi mở lại, mất mạng hoặc chờ làm mới. Mất mạng không hỗ trợ tải game mới.

[Minh chứng 08B](evidence/08B/README.md) gồm dữ liệu Đà Lạt đã lọc. Phần hình tiếp nối ở 08C. Âm thanh không gian chờ 08D.

### 08C · Trời, mái và đèn

- [Atmosphere](../src/world/atmosphere.ts) hiển thị ngay mẫu đầu. Khi đổi mẫu, từng giá trị đi từ mức đang thấy tới đích theo đường cong smoothstep trong 14 giây active. Bề mặt thấm trong 18 giây, khô trong 26 giây. Không khởi động lại kênh có đích giữ nguyên. Đổi giờ hoặc nguồn liên tiếp không tua FarmClock. Dừng nội suy khi tạm dừng hoặc ẩn. Không lưu quá trình chuyển.
- W05, W08, W11 dùng giờ địa phương và phút mọc/lặn, mặc định 06:00 và 18:00. Trời chuyển quanh mỗi mốc, gió dùng hai thành phần hướng thổi tới theo trục +X đông và −Z bắc. Mây, thông, bụi và mưa dùng chung hướng. Giảm rung giảm biên độ cây và độ nổi của mưa. V1–V6 giữ seed và dữ liệu 08A.
- W06–07 dùng [Shelter](../src/world/shelter.ts) cho nhà, hiên, kho, kính, quầy và chuồng đã mở. Đầu và đuôi vệt nghiêng đều phải ở trên mái. Mở cửa hoặc cửa sổ thay bóng và tầm nhìn, không mở lỗ trên mái. Độ ướt hình ảnh áp dụng cho nền lộ thiên, gỗ bến và giọt trên mái kính. Gợn mưa trên mặt hồ độc lập với phao. Không tạo lần tưới hoặc đổi độ ẩm trong kính.
- H04 và W08. Đèn hiên, đường mòn và bến tự sáng khi trời tối. Nhắm đèn để thắp hoặc tắt tay, chọn “Đèn tự động” để trả về Auto. Công tắc trong nhà xoay vòng Auto → Tắt → Bật → Auto cho hiên và đèn trần. Trạng thái tay ưu tiên cho tới khi người chơi đổi hoặc hết phiên. Lò riêng. [Kết quả](evidence/08C/README.md).

### Hợp đồng tích hợp toàn phase

06 chỉ truyền normal khi bước và mặc định daylight khi câu. Thử mưa, nóng và đêm trong domain chưa phải đồng bộ trực tuyến. 06B bàn giao vùng mái, 07 bàn giao trạng thái cửa, đèn và lửa. [W01–W13](INTERACTION_MATRIX.md) quy định phản hồi.

- Một snapshot có version, thời điểm lấy, trạng thái nguồn, mode, giờ tại vùng, pha sáng, mưa, nóng, sương và gió. Chọn một lần cho mỗi tick. Ánh xạ farm thành rain nếu mưa, hot nếu nóng khô, còn lại normal. Vật nuôi nhận night/rain. Water dùng clear/fog/rain/hot và dawn/day/dusk/night, giữ mốc chốt [câu cá](FISHING.md). Hiệu ứng chuyển dần không cộng thêm lần tưới.
- Đối chiếu [trường dữ liệu tham khảo](../reference/fishing/TECHNICAL.md) khi triển khai, xác minh đơn vị, điều khoản và ghi nguồn tại thời điểm đó. Mốc 10–30 s của Farm Retreat ưu tiên. Đà Lạt có thể cache, Local chỉ trong phiên sau opt-in và giải thích chuyển tọa độ cho nhà cung cấp. Không lưu tọa độ chính xác vào world, settings, log hoặc ảnh thử.
- Gắn nhãn Live, Cache (kèm tuổi), Stale hoặc Mô phỏng. Mất mạng khi đã mở vẫn có fallback. Không suy thành khả năng tải game mới khi offline. Hủy request cũ khi đổi mode, kiểm generation sau parse và trước khi áp dụng. Creative không fetch, thử đồ dùng bản nháp tách biệt.

## Đầu phiên H17 theo [09.8C](../phases/09.8C-wake.md)

Dùng nguồn EnvironmentClock đang chọn kể cả ban đêm, ngoại tuyến hoặc fallback. Không ghi đè giờ bằng mốc ảnh concept. Lấy cùng mẫu cho cửa sổ, đèn, mưa và âm mái. Tôn trọng mute, gesture và trạng thái lò thực tế. Không bù thời gian tải, ẩn tab hoặc hoạt cảnh vào FarmClock, không phát lại cue khi resume. So farmClock, activeSeconds và trạng thái cây/đàn trước tick chơi đầu ở cả ba đường xem đủ, bỏ qua và tắt.

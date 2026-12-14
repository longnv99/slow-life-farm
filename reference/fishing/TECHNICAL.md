# Technical Design Document
## Stack và kiến trúc
Đề xuất React + TypeScript + Vite + Three.js/R3F, Drei nếu cần, Zustand cho state UI tần suất thấp, Web Audio, LocalStorage, Vitest, Playwright. Rapier chỉ khi collision đơn giản không đủ. Chọn phiên bản tương thích, lockfile, không thêm backend. WebGL2 là baseline; hiển thị thông báo rõ nếu không hỗ trợ.

`src/core` game loop/state/events; `src/input` keyboard, pointer lock, touch; `src/gameplay` player, fishing FSM, fish config; `src/world` terrain, collision, cabin; `src/render` water, lighting, quality; `src/environment` TimeManager, WeatherService, EnvironmentController; `src/audio`; `src/persistence`; `src/ui`; `tests`; `public/assets`.

Một simulation dùng chung cho Desktop/Mobile. Input adapter phát action press/release/cancel; không gọi gameplay từ DOM riêng lẻ. Simulation fixed step đề xuất 60Hz, giới hạn catch-up; rendering dùng interpolation. Không set React state mỗi frame; dùng refs/uniforms và snapshot HUD giới hạn tần suất. Dispose geometry/material/texture/audio/listeners; dừng render khi hidden. Không đưa secret vào client.

## Asset pipeline
Ưu tiên GLB/glTF, PBR texture, HDRI, âm thanh có license phù hợp; Poly Haven, ambientCG, Sketchfab, Freesound là nguồn ứng viên, không mặc định mọi asset đều miễn phí. Kiểm tra từng license, ghi attribution, lưu local nếu được phép; không hotlink runtime. Dùng procedural cho địa hình, cỏ, chi tiết phù hợp; không dùng hình nón/hộp thô làm cảnh cuối. Kiểm tra tỷ lệ mét, màu, normal/roughness, UV, LOD, texture compression nếu hỗ trợ. Asset manifest bắt buộc. Không mua asset nếu chưa được phép.

## Rendering & performance budget (mục tiêu thử nghiệm)
| Metric | Low | Medium | High |
|---|---|---|---|
| DPR cap | 1 | 1.5 | 2 |
| FPS mục tiêu | 30 mobile | 45–60 | 60 desktop |
| Draw calls mục tiêu | 100 | 200 | 350 |
| Shadow map | 512–1024 | 1024 | 2048 |
| Texture thường | 512–1024 | 1024 | 2048 |
| Reflection | environment approximation | reduced resolution | planar nếu đủ budget |
| Vegetation | 40% | 70% | 100% |
| Postprocessing | off | nhẹ | có chọn lọc |

Đo FPS/frame time, draw calls, triangles, texture memory ước tính, tải mạng. Initial transfer mục tiêu <=20MB, lazy load asset phụ; ghi kích thước thực. Auto quality giảm khi FPS dưới mục tiêu liên tục 5s; cooldown 15s, tăng lại chỉ sau 30s ổn định; không ghi đè manual mode. Ưu tiên giảm reflection, shadow, particle, vegetation trước gameplay. Test 60s sau warm-up ở bến và khi mưa; ghi thiết bị, browser, preset, median FPS và p95 frame time. Không tuyên bố đạt trên thiết bị chưa đo.

## Time & Weather
Real-world Time & Live Weather Synchronization

Xây dựng hệ thống đồng bộ thời gian và thời tiết ngoài đời thực để tăng tính chân thực và nhập vai.

### 17.1. Real-time Clock
- Sử dụng thời gian thực từ thiết bị người chơi hoặc múi giờ của địa điểm được chọn.
- Đồng bộ giờ, phút và ngày tháng.
- Tính toán vị trí mặt trời dựa trên thời gian và giờ bình minh, hoàng hôn thực tế.
- Điều chỉnh hướng chiếu sáng, bóng đổ, màu sắc bầu trời và cường độ ánh sáng liên tục.
- Tự động bật đèn cabin vào ban đêm.
- Thay đổi âm thanh thiên nhiên theo thời điểm trong ngày.
- Không yêu cầu người chơi tải lại trang khi thời gian thay đổi.

### 17.2. Live Weather API

Tích hợp Open-Meteo Weather API.
Tài liệu chính thức: https://open-meteo.com/en/docs

Sử dụng các trường dữ liệu:
- temperature_2m
- relative_humidity_2m
- apparent_temperature
- precipitation
- rain
- weather_code
- cloud_cover
- wind_speed_10m
- wind_direction_10m
- is_day
- sunrise
- sunset

Sử dụng Browser Geolocation API khi người chơi chủ động cho phép truy cập vị trí.
Nếu người chơi từ chối quyền vị trí, sử dụng địa điểm mặc định là Đà Lạt, Việt Nam hoặc cho phép lựa chọn thủ công.
Không bắt buộc đăng nhập, không thu thập thông tin cá nhân không cần thiết, không lưu lịch sử vị trí người chơi.

### 17.3. Environment Synchronization

Chuyển đổi dữ liệu thời tiết thực thành các tham số môi trường 3D:
- Mật độ mây.
- Màu sắc bầu trời.
- Cường độ ánh sáng.
- Mật độ sương mù.
- Số lượng hạt mưa.
- Cường độ và hướng gió.
- Biên độ sóng mặt hồ.
- Độ rung của cây cối.
- Gợn nước do mưa.
- Độ ẩm và hiệu ứng bề mặt vật liệu.
- Âm lượng và loại âm thanh môi trường.

Tái sử dụng ba trạng thái thời tiết cốt lõi đã xây dựng. Điều chỉnh cường độ để thể hiện nhiều điều kiện thời tiết khác nhau thay vì xây dựng thêm nhiều hệ thống độc lập.
Các hiệu ứng phải chuyển đổi từ từ bằng interpolation, không thay đổi đột ngột khi nhận dữ liệu API mới.

### 17.4. Fishing Environment

Cho phép thời gian và thời tiết ảnh hưởng đến gameplay:
- Xác suất cá xuất hiện.
- Thời gian chờ cá cắn.
- Hành vi và sức kéo của cá.
- Chuyển động của phao.
- Khả năng quan sát phao.
- Gợn nước và chuyển động dây câu.

Sử dụng các quy tắc mô phỏng cân bằng để phục vụ gameplay. Không khiến một điều kiện thời tiết bất kỳ làm game trở nên không thể chơi.

### 17.5. Environment Modes

Local Reality: Đồng bộ thời gian và thời tiết tại vị trí người chơi sau khi được cấp quyền.
Da Lat Reality: Đồng bộ thời gian và thời tiết thực tế tại Đà Lạt, Việt Nam. Đây là chế độ mặc định.
Creative Mode: Cho phép tùy chỉnh thời gian, thời tiết và cường độ gió để thư giãn hoặc kiểm thử đồ họa.

Cho phép chuyển đổi giữa các chế độ ngay trong Settings mà không cần khởi động lại trò chơi.

### 17.6. API Optimization & Offline Fallback
- Fetch dữ liệu khi bắt đầu game.
- Cập nhật thời tiết mỗi 15 phút khi game đang hoạt động.
- Không gọi API trong render loop.
- Cache dữ liệu thời tiết gần nhất.
- Xử lý timeout và lỗi kết nối.
- Nếu mất mạng, sử dụng dữ liệu cache và ghi rõ thời điểm cập nhật.
- Nếu không có cache, sử dụng thời tiết mô phỏng và hiển thị trạng thái offline.
- Không để lỗi API làm gián đoạn gameplay.
- Tuân thủ điều khoản sử dụng và ghi nguồn Open-Meteo.

### 17.7. UI/UX

Thiết kế widget thời tiết nhỏ gọn hiển thị:
- Giờ hiện tại.
- Nhiệt độ.
- Biểu tượng thời tiết.
- Tốc độ gió.
- Địa điểm đang đồng bộ.
- Trạng thái Live hoặc Offline.
- Thời điểm cập nhật dữ liệu gần nhất.

Giao diện phải tương thích Desktop, Tablet và Mobile.

### 17.8. Architecture

Tách hệ thống thành các module độc lập:
- TimeManager
- WeatherService
- EnvironmentController

Sử dụng chung dữ liệu môi trường cho ánh sáng, shader mặt nước, cây cối, particle, âm thanh và gameplay câu cá.
Không tạo thêm bản đồ, không nhân đôi game engine và không mở rộng phạm vi dự án không cần thiết.
Kiểm thử bằng dữ liệu thời tiết giả lập trước, sau đó kiểm tra kết nối API thực tế. Đảm bảo game vẫn hoạt động đầy đủ khi người chơi không cấp quyền vị trí hoặc khi API thời tiết không truy cập được.

### Quy tắc tích hợp bổ sung
Dùng Open-Meteo current fields cho dữ liệu hiện tại, daily sunrise/sunset, timezone=auto; kiểm tra schema và đơn vị thực tế trước tích hợp. Dùng vị trí mặt trời theo tọa độ và thời gian hoặc mô hình xấp xỉ có ghi rõ. Mapping weather_code về clear/fog/light rain; cloud cover và wind điều chỉnh liên tục; không thêm bão/tuyết. Không gọi geolocation trước khi người chơi chọn Local Reality. Thông báo tọa độ được gửi đến nhà cung cấp thời tiết. Không lưu tọa độ chính xác hoặc lịch sử; cache Local chỉ trong session, cache Đà Lạt có thể lưu. Timeout đề xuất 8s, refresh 15 phút khi active; hủy request cũ khi đổi mode, bỏ response lỗi thời. Cache >60 phút ghi Stale; mất mạng dùng cache có timestamp hoặc simulated fallback. Creative không fetch. Offline fallback không đồng nghĩa game có thể tải mới khi offline; PWA ngoài phạm vi. Interpolate hiệu ứng 3–10s, không reset lượt câu.

## Mobile/browser
Desktop Chrome/Edge, Android Chrome, iOS Safari là mục tiêu; kiểm tra tablet và touch thực nếu có. Landscape ưu tiên, portrait hướng dẫn xoay nhưng menu vẫn dùng được. Pointer events theo pointerId, pointer capture, touch-action chỉ trên vùng game, safe area; nút >=44 CSS px. Có nút Pause, Cancel, Journal, HUD và Jump trên mobile theo ngữ cảnh; chạy nhẹ bằng joystick ngoài deadzone cao. Audio unlock sau gesture; pointer lock chỉ sau gesture, ESC thoát và pause. WebGL context lost: pause và thông báo reload/khôi phục an toàn.

## Deployment
Vite static build, output dist, Vercel HTTPS, không backend trả phí. Kiểm tra đường dẫn asset, reload, CORS, geolocation, license API và giới hạn gói tại thời điểm release. Không tự tạo dịch vụ trả phí. Build và kiểm thử production preview trước deploy. Deploy thật chỉ khi có quyền; nếu thiếu, cung cấp hướng dẫn và ghi blocker.

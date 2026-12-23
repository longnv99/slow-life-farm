# UI-01A · Vòng đời khóa và lệnh

[Hồ sơ cuối](README.md) · [Adapter](../../../../src/input/browser.ts) · [PointerLook](../../../../src/input/pointerLock.ts) · [Input](../../../../src/input/input.ts) · [Test](../../../../tests/unit/controls.test.ts)

## Các lỗi tái hiện được

1. **P1 · Quyền cấp muộn.** Ở `4ef29b4`, dispose gỡ cả hai listener document. Khi request trả void, không còn cách nào nhận kết quả. Chỉ đảo thứ tự dispose vẫn bỏ lỡ quyền đến sau đó. Khi có Promise, tín hiệu tới trước lúc có chủ khóa cũng chưa đủ. Bây giờ mỗi lần xin có một cặp callback có thể tách khỏi scene. Khi hủy scene còn chờ, chuyển cặp này cho bộ quan sát chỉ dùng WeakRef tới phần tử. Gỡ các listener chính ngay, bỏ callback UI. So sánh chính xác chủ khóa và instance trước khi exit. Gỡ bộ quan sát trước khi exit để chống lặp.
2. **P2 · Mất click.** Cả main và bản review đặt khoảng kéo thành Infinity theo tên phím trước khi phân biệt nhả, lặp hay lệnh mới. Nay Input.key trả về hành động chỉ ở lần nhấn đầu thực sự được nhận. Adapter chỉ vô hiệu click khi nhận act, cancel hoặc phím ô mới. Giữ kiểm đích lúc nhả, ngưỡng 5 px và 160 ms, kiểm slot, press và đích ở tick.
3. **P13 · Nhấp lại ngay sau Esc.** Khi trình duyệt đã bỏ chủ khóa nhưng chưa gửi sự kiện, trạng thái Releasing vẫn nuốt thao tác hợp lệ. Adapter đồng bộ lại khi có nhấp mới sau nhả. Yêu cầu chưa cấp và lệnh thoát đang chờ nhả thực sự vẫn chặn yêu cầu chồng. OS có thể từ chối cấp lại ngay sau Esc.

## Bằng chứng trước và sau

Các lượt C dưới đây cùng `look101a`, 1 worker. Lệnh chung dùng `npm run test:targeted -- --session look101a --workers 1 --suite tests/unit/controls.test.ts --name refinement`. Mỗi lần chạy sau lỗi có lý do riêng gắn với thay đổi. Bộ lọc tập trung chỉ chọn nhóm mới. Xem số unit toàn phần trong hồ sơ D.

| Lượt | Quan sát |
|---|---|
| run-vnaYt5 · mã gốc | 40 đạt, 13 lỗi trên 53. Legacy và Promise báo trước khi có owner sau dispose đều gọi exit 0 thay vì 1. Năm tình huống mất act ở mỗi chế độ gồm Digit2 up trong click, repeat, keydown trùng, hai lệnh giữa tick và E up. Esc rồi nhấp lại chỉ xin 1 thay vì 2 lần. |
| run-c0SOEX | 52/53. Sau sửa lần đầu vẫn còn mỗi loại listener 1 khi Promise kết thúc dưới chủ mới. Phân biệt tín hiệu Promise đã xong với change không liên quan. |
| run-OCBI1M, run-3IXTGH | 57/61 rồi 59/61. Sửa phép kiểm mới đọc đúng snapshot sau cập nhật farm bất biến. Xà lách cho đúng một lứa nên sau thu hoạch phải xóa cây, đặt harvestCount về 0 và cộng đúng 2 rau mỗi ô. Không đổi mô phỏng. |
| run-W0y4if | 61/61. Đạt cả kiểm thu hoạch, tưới, cây chưa chín và 12 vòng gắn/tháo. |
| run-QLHO21 · chỉ delayed-promise | Thử thêm quyền tới sau hạn dọn listener 60 s bằng đồng hồ unit. Exit 0 thay vì 1. |
| run-8kheVm | 62/62 sau khi tách thời hạn listener khỏi kết quả Promise. |

## Vòng đời Pointer Lock

| Chuyển trạng thái | Điều đã kiểm | Nguồn |
|---|---|---|
| Unlocked → Requesting | Nhấp xin quyền không phát lệnh, 3 nhấp khi đang chờ chỉ xin 1 lần | Unit và ca native cho nhấp đầu |
| Requesting → Locked | Chỉ nhận khi chủ là scene, có adapter hoạt động, trang đang hiện | Chromium và unit |
| Requesting → mở Túi → đóng sớm | Tháo/gắn lại adapter. Nhận quyền muộn chỉ thoát 1 lần, không delta hay lệnh | Unit legacy, browser mô phỏng cấp khi đang mở |
| Requesting → blur, tab ẩn hoặc mất WebGL | Không nhận quyền muộn, giải phóng đúng scene | Unit legacy |
| Requesting → dispose → cấp | Promise trước change, change trước Promise, Promise trước owner, void chỉ có change, Promise sau 60 s. Mỗi ca 1 exit, 0 callback UI sau dispose | Unit sự kiện document |
| Requesting → dispose → từ chối | Promise reject, legacy error, legacy im lặng hết hạn. Không exit phần tử khác | Unit |
| Dispose → scene khác, dùng lại phần tử | Chủ mới được giữ. Đổi chủ khác trong lúc chờ legacy không làm mất quan sát scene cũ | Unit |
| Locked → nhả | Xóa phím W, Shift, Space, E, delta và giữ. Esc đầu không bật Pause. Sau native unlock không cần nhận keydown Esc | Unit và browser |
| Locked → mở panel | Không nhận delta trong lúc tháo adapter. Gắn lại không tự xin. 12 vòng có 1 listener mỗi loại khi gắn và 0 sau cleanup | Unit, Túi qua Chromium |
| Denied, Unsupported → Kéo | Exception, Promise reject, pointerlockerror và không có API. Thử lại chủ động | Unit và browser mô phỏng |

**Giới hạn.** Bộ quan sát sau dispose gỡ hai listener khi có kết quả, khi node được xin lại hoặc sau 60 s. Đây là hẹn giờ dọn tài nguyên, không xin quyền. WeakMap có khóa yếu theo phần tử, callback đã tách không giữ DOM hay React. Nếu API void cũ hoàn toàn im lặng rồi mới báo grant sau 60 s thì ứng dụng không còn listener của scene đã hủy. Promise vẫn xử lý được kết quả sau thời hạn. Sự kiện lỗi legacy thuộc document không mang ID. Các phép đếm listener dùng getEventListeners trên EventTarget của Node và fake timer. Chưa đo heap hay hành vi của trình duyệt legacy vật lý.

## Ma trận click và giữ

Mỗi hàng chạy ở Kéo và Nhìn tự do trừ khi ghi riêng. `act(P)` mang aimId plot-1. Slot đánh số từ 0 trong hàng lệnh. Đếm đến lần sample tiếp theo không còn lệnh.

| Thao tác | Lệnh nhận theo thứ tự | Giữ và đích |
|---|---|---|
| Digit2 up trước, giữa hoặc sau click | 1 → act(P) | Nhả hết, không đổi P |
| Digit2 repeat hoặc keydown trùng | 1 → act(P) | Chỉ 1 đổi ô |
| Chọn ô và click trước tick | 1 → act(P) ở hai sample | Không giữ |
| Digit3 mới trong click | 2 | Không có act khi nhả hoặc khi timer chạy |
| E mới trong click | act(P) | Nhả E và chuột không thêm act |
| E đã phát lệnh trước click, nhả trong click | act(P) trước đó → act(P) của click mới | Hai thao tác chủ động, nhả E không phát lệnh |
| X hoặc phải khi giữ trái | cancel | Không act lúc nhả |
| Đổi hoặc mất aimId | 0 | Không bắt đầu sweep |
| Cây không còn chín, cùng ID | act(P) → world từ chối | Không thu hoạch, tồn kho giữ nguyên |
| Click 159 ms có thể sweep | act(P) ở up | Không giữ |
| Đến 160 ms, quét qua hai luống rồi quay lại | 1 act(P) từ timer, press 1 | Đang giữ đến up, đúng 4 xà lách, không cộng lại |
| Tưới liên tục | 1 act(P) từ down, press 1 | 2 luống đều đạt 40, không cộng lặp |
| Giữ cần | 1 act(P) từ down | Giữ đến up. Clip câu của C cũ vẫn UNVERIFIED |
| X khi giữ cần trước tick | Chỉ cancel | Xóa lệnh chờ, nhả kết thúc giữ |
| Mở panel lúc tưới trước tick | 0 | Ngắt giữ, up không gửi lệnh |
| Esc lúc giữ trong Nhìn tự do | 0 sau clear | Không tiếp tục chạy, nhảy hay giữ |
| Chuột → touch, mất khóa hay context | 0 sau ngắt trước tick | Không có release mới. Máy lai thật còn chờ |

## Rà soát giữa hai tick

- App gắn adapter khi playing và không stopped. Pause, Túi, Journal hoặc menu Settings làm mất quyền gameplay. Đóng panel chỉ gắn lại. Thay chế độ khi đang ở Settings không khôi phục khóa. Khi đổi tab, blur và context loss, đường reset xóa cả delta và giữ. Các đường dùng chung được kiểm bằng unit tháo/gắn. Không suy ra mọi panel đều đã được đi qua trên thiết bị thật.
- Lake kiểm hold và xử lý interrupted trước Input.sample, chuyển động, fishing và Interaction.update. Trả chuột với lý do pointer gọi interrupt không có pose để giữ đồ đang bố trí và bữa ăn. Rời gameplay dùng ngắt đầy đủ. Không sửa các guard world về đích, slot, transaction, press hoặc thưởng. Cần kiểm trực tiếp các tình huống trang trí, HUD bữa ăn, Journal và đồng thời nhiều thiết bị.

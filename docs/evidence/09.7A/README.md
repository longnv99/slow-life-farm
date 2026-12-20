# 09.7A · Một ngày bên hồ

[So ảnh bằng thanh kéo](review.html) · [VA-07 và ENV-06](TESTS.md) · [Hồ sơ 09.7](../09.7/README.md) · [PR #7](https://github.com/longnv99/slow-life-farm/pull/7)

**VA-07 PARTIAL.** Mốc trước `80f0ba0` có cùng build với `e254f04`. Mốc sau `89d5dff`. Chủ dự án giữ quyền duyệt mỹ thuật 09.7 và 09.7A. [D114](../../DECISIONS.md) cho phép phần độc lập này dù VA-06 còn PARTIAL.

## D91 · Năm cặp cùng điều kiện

| Cảnh | Trước | Sau | Chi tiết nên xem |
|---|---|---|---|
| V1 · 05:45, sương, Auto, tick 100 | [09.7](../09.7/dawn.webp) | [09.7A](dawn.webp) | Viền mây trước đĩa sáng, các hàng thông qua sương và chữ Bến câu |
| V4 · 18:05, quang, gió 2 m/s, tick 653 | [09.7](../09.7/dusk.webp) | [09.7A](dusk.webp) | Trời chuyển từ đào sang tím, bóng núi và vệt đồng dưới nắng. Phao 20 m, Waiting 0,533 s |
| Hiên · 21:00, Auto, tick 100 | [09.7](../09.7/night.webp) | [09.7A](night.webp) | Mây che một phần trăng, sao, đèn ấm và lối xuống hồ |
| V6 · 21:00, cửa mở, đèn On, lò bật, tick 195 | [09.7](../09.7/home.webp) | [09.7A](home.webp) | Sắc tường cạnh bếp, gầm ghế, chân bàn và chén trà |
| Hiên · 12:00, quang, Auto, tick 100 | [09.7](../09.7/day.webp) | [09.7A](day.webp) | Độ nổi của mây, tách lớp núi và rừng trong nắng |

Hai ảnh bổ sung cho những vùng ngoài khung trên là [vệt trăng từ bến](moon.webp) và [bàn trà cạnh lò](fire.webp). Bảy WebP mới 773.052 byte, ngoài dist. Mở review.html từ checkout để dùng thanh kéo. Không cần tải lại bộ ảnh cũ.

Dùng đúng fixture của 09.7, ngày 15/06/2026 UTC+7, mặt trời mọc 05:30 và lặn 18:15 theo mẫu cố định. Chromium, Medium 1366×768 DPR 1, FOV 70°, Reduced Motion. Đã đối chiếu tick, mắt, ma trận view và projection, sky, preset, viewport, pha và thời gian câu trong [cost.json](cost.json). Không phát hiện lỗi JS/WebGL tại các mẫu. Dùng ảnh nguyên khung từ canvas và giao diện thu gọn, không chỉnh màu sau chụp.

## Đã thử và giữ lại

- Vòng đầu có đỉnh núi cao che mất nắng sớm, màu cam phẳng phía phải lúc chiều. Hạ hai vùng theo hướng nắng, tách màu xa khỏi màu sương sát đường chân trời, bổ sung nếp dốc và lớp tán. Màu cỏ chuyển dần về sắc rừng ngoài biên chơi. Không sửa bản đồ.
- Thử tia hướng tâm ở V1. Các vệt vẫn rõ khi mây che đĩa, nên bỏ. Dùng quầng tán xạ mềm phía sau vật cản, viền sáng theo độ dày mây và góc mặt trời. Không dùng sprite xuyên tường, volumetric, ray marching, bloom hay pass mới. Nguồn đèn giữ kính khuếch tán của 09.7 và ánh hắt cục bộ.
- Bản đầu của mây quá nhòe. Hai lớp hiện trôi chậm theo gió, khác tỷ lệ, mật độ và hướng kéo dài. Sao không nhấp nháy theo thời gian, thay đổi theo hướng nhìn và độ che phủ. Đĩa trăng mô phỏng có biến thiên bề mặt. Ánh đèn và lửa giảm tầm trực tiếp để hạn chế xuyên vách. Ánh hắt trên gỗ chỉ áp dụng bên trong, AO cục bộ bám chân đồ.
- Đã xem [góc phụ](views.json), cả hai phía cửa, trần và góc tường. Chưa thấy mảng sáng lớn xuyên vách ở các góc đã xem. Bóng điểm, che khuất từng đồ vật và khe nhỏ sát mái vẫn là xấp xỉ. Cần lia máy liên tục trên thiết bị thật.

## Đối chiếu chi phí

Trong bảng, draw gồm màn hình + gương + bóng ở khung ép làm mới. Cột tĩnh là lượt thật sau đó không làm mới bóng hay gương. Số chương trình và texture bằng nhau giữa hai bản ở từng cặp. Geometry giảm hai ở mỗi góc. MB là 10⁶ byte.

| Cảnh | Tổng trước → sau | Chi tiết sau | Tĩnh trước → sau | Tam giác sau | Program | Geometry / texture sau | Buffer sau (B) | TexStorage sau (B) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| V1 Low | 106 → 100 | 39 + 32 + 29 | 42 → 39 | 1.491.049 | 32 | 50 / 12 | 3.584.026 | 14.244.192 |
| V1 Medium | 108 → 102 | 40 + 33 + 29 | 43 → 40 | 1.541.457 | 32 | 51 / 12 | 3.728.722 | 16.603.488 |
| V1 High | 110 → 104 | 40 + 35 + 29 | 43 → 40 | 1.601.229 | 34 | 51 / 12 | 3.728.722 | 42.817.888 |
| V4 Medium | 89 → 83 | 39 + 15 + 29 | 42 → 39 | 1.321.133 | 37 | 71 / 13 | 4.512.538 | 16.625.332 |
| V6 Medium | 77 → 74 | 45 + 0 + 29 | 48 → 45 | 967.318 | 36 | 70 / 16 | 5.165.478 | 23.244.488 |
| Hiên Low touch 844×390 | 107 → 101 | 40 + 32 + 29 | 43 → 40 | 1.493.889 | 32 | 50 / 12 | 3.589.422 | 14.244.192 |

- **Cảnh xa và gương** · Ba dải núi vào một mesh, hai lô thông chung một draw. Low dùng 640 thay vì 840 đoạn mỗi dải, bớt 4.000 tam giác cả gương và 66.400 byte buffer. Medium và High giữ số tam giác, lượng buffer. Không hạ độ phân giải gương hay PCF. Hiên Medium lúc trưa và đêm cùng chi phí đếm với V1.
- **Mây** · Cùng một pass bầu trời, vẽ sau vật đục để có thể bỏ pixel bị che. Riêng mây dùng 5 → 7/8/10 lần noise2 mỗi fragment Low/Medium/High. Đêm có thêm sao và chi tiết trong đĩa trăng. Số draw giảm không đảm bảo GPU nhanh hơn. Vite Lake gzip 349,65 → 351,73 kB.
- **Bóng, AO, sương và đèn** · 29 draw bóng khi ép làm mới, 0 khi đứng yên. Depth24 danh nghĩa 0,75 / 3 / 12 MiB. AO và sương mỗi phần thêm 0 draw, 0 texture, 0 target. Tái dùng kênh G, bổ sung vệt chân đồ khi vẽ map. Sương núi tính theo đỉnh. Ánh hắt thêm phép tính trên vật liệu gỗ, vẫn 5 point light. Chỉ đổi uniform khi đổi trạng thái, không đổi macro shader. Giữ đường prime KHR_parallel_shader_compile. Thu hồi mesh và instancing cùng scene, tái dùng cờ cập nhật, mảng loại trừ và trạng thái visible của gương.
- **Giới hạn đo** · Renderer.info từng render và bốn hàm draw WebGL tại shadow target. TexStorage tính từng mip WebGL đã ghi, 4 B cho RGBA8, sRGB8_ALPHA8, RG16F và 3 B cho Depth24 mỗi texel. Không gồm padding, renderbuffer hoặc toàn bộ driver. Chưa đo thời gian GPU từng shader, frametime, compile lạnh, VRAM thực, FPS hay P2 trên máy thật.

### Chuyển giờ, bóng và gương

[Trace](transitions.json) · [Script](transitions.mjs). Chỉ gọi Atmosphere và lighting, không gửi WebGL. Mỗi cặp trong requests là số lần yêu cầu cập nhật bóng và gương từ lighting. Gương còn phụ thuộc frustum, camera, input và cờ bóng. Không cộng hai cờ thành draw.

| Mẫu | Low 09.7 → 09.7A | Medium/High 09.7 → 09.7A |
|---|---|---|
| Đứng yên 600 tick ngày hoặc đêm | 0 / 30 → 0 / 30 | 0 / 60 → 0 / 60 |
| Mỗi chiều cửa 44 tick | 7 / 2 → 7 / 2 | 7 / 4 → 7 / 4 |
| Trưa khô sang mưa, 840 tick | 0 / 42 → 0 / 42 | 0 / 84 → 0 / 84 |
| Trưa mưa sang đêm mưa, 840 tick | **21 / 42 → 31 / 42** | **53 / 84 → 76 / 84** |

Đổi nhanh sang đêm khiến hướng chính đi xa hơn vì trăng nằm thấp hơn. Chi phí tăng thêm 10 và 23 lần yêu cầu bóng trong 14 giây ở mẫu cuối. Giữ ngưỡng góc hiện hành để tránh bóng giật. Cần đo riêng thao tác nhảy giờ trên máy thật trước khi kết luận về ngân sách.

Trong realtime, lấy thời gian thực từ Node cho hai lần chuyển mẫu 05:10 → 05:50 và 17:55 → 18:35, qua mốc 05:30 và 18:15. Thời lượng 14,012 s và 14,003 s, lần lượt 853 và 857 cập nhật. Từng hàng gồm giây, hướng XYZ, hệ số mặt trời và trăng, màu chân trời sRGB, cường độ đèn hướng, đích Auto. Mức thay đổi lớn nhất giữa hai lần đọc của bất kỳ kênh nào là 0,00548 và 0,00581. Đây là hai lần nội suy trạng thái hiển thị. Không giả định 40 phút đồng hồ trong game đã trôi qua hoặc đã đo độ mượt hình ảnh liên tục trên GPU.

### Heap Low · VA07-02 vẫn mở

[Chín lần đo](heap.json) trên Chromium mới cho từng mẫu. V1 Low 1366×768, tick 100, cùng fixture và ma trận. Kiểm hash build 32a36af và 80f0ba0 khớp [hồ sơ trước](../09.7/cost.json). Các nhóm chạy nối tiếp theo lượt cũ, 09.7 rồi mới đo 09.7A. Giữ số đọc trong trang ở lúc chụp, lấy thêm Runtime.getHeapUsage qua CDP sau ảnh và sau HeapProfiler.collectGarbage. Hai API và thời điểm lấy mẫu khác nhau.

| Build | Trong trang, ba lượt (MB) | Trung vị CDP thô (MB) | Trung vị CDP sau GC (MB) |
|---|---|---:|---:|
| 32a36af | 39,04 / 43,64 / 40,51 | 23,96 | 19,52 |
| 80f0ba0 | 39,57 / 52,98 / 60,79 | 23,07 | 19,59 |
| 89d5dff | 59,99 / 39,15 / 66,96 | 22,87 | 19,56 |

Cặp cũ 41,85 → 64,09 MB là hai ảnh chụp tức thời. Ngay trong 09.7A số thô có biên độ 27,81 MB. Các lần sau GC tập trung trong 19,51–19,65 MB. Dữ liệu phù hợp với ảnh hưởng thời điểm lấy mẫu, cấp phát tạm và lịch GC. Chưa xác định nguyên nhân duy nhất hoặc chứng minh không rò rỉ.

Lượt thứ nhất của mỗi bản còn đi ba vòng trời mưa đêm, mở cửa, vào nhà, quay lại V1, đóng cửa và trả trời. Mỗi lần về đều đo lại sau GC, tick 2112 / 4124 / 6136. Kiểm bằng tick và các khung chọn lọc. Cờ đóng cửa được đặt trực tiếp. Không ghi save mới vào môi trường người chơi.

| Build | Heap sau GC qua ba lần về (MB) | Từ lần 1 tới 3 | Geometry / texture / program sau lần 1 |
|---|---|---:|---|
| 32a36af | 21,14 / 21,48 / 21,67 | +0,54 | 70 / 16 / 34 |
| 80f0ba0 | 21,15 / 21,65 / 21,72 | +0,57 | 70 / 16 / 36 |
| 89d5dff | 21,12 / 21,51 / 21,76 | +0,64 | 68 / 16 / 36 |

Sau vòng đầu, các số đếm trên giữ nguyên cho từng build. Bản mới giữ 371 buffer, 4.982.382 byte dữ liệu và backingStorageSize 18.327.455 byte qua ba lần về. Lần đầu đổi vùng có thêm tài nguyên. Ở tuyến Medium, cả 09.7 và 09.7A ghi cùng số program ở các mốc Off, mưa giây 7, Auto, trong nhà, trong kho lần lượt là 33, 40, 40, 43, 46. Còn nguy cơ khựng lúc mới gặp vật liệu. Cần trace lần đầu, lặp lâu hơn và thử thoát/mở lại scene trên máy thật, đo heap giữ lại và CPU/GPU riêng.

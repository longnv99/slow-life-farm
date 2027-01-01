# Phase 14 · Cabin Overhaul

Tiếp nối `27636e7` trên main sau PR #58. Kế thừa H01–17, 08, 11.7B/C, mèo 13.1, album 13.2, gỗ 13.6 và bể cá D172. Giữ scene, điều khiển, kho và đồng hồ dùng chung. [Cách chơi](../docs/PLAYING.vi.md#trong-nhà-gỗ--phase-14) · [Ảnh, video, kiểm thử và số đo](../docs/evidence/14/README.md).

Sau PR #59, [D174](../docs/DECISIONS.md#d174) điều chỉnh CAB-01, 02, 08 và 11 theo phản hồi khi chơi trên điện thoại. [Kiểm lại thao tác trong nhà](../docs/evidence/14/direct/README.md). Các ảnh bảng màu và thanh dụng cụ mở rộng ở D173 lưu lại giao diện cũ.

| AC | Điểm kiểm tra khi chơi | Ranh giới cần giữ |
|---|---|---|
| CAB-01 · H04, ENV-06 | Gỗ và vải bắt sáng khác nhau, bóng ở nếp gấp, bụi trong vệt nắng. Thử đèn phòng và đầu giường lúc tối | Mỗi đèn tự theo trời đầu phiên. Gạt công tắc trên tường hoặc kéo dây đèn để bật tắt riêng. Giữ công tắc hiên |
| CAB-02 · H03, H05, H07 | Tương tác trực tiếp với vạt rèm và cánh kính trượt khi đứng, quan sát giọt mưa và bóng đèn. Ngồi nghe radio, đọc, uống trà, cà phê hoặc cacao | Mở kính không mở đường đi. Tách không xuyên kính. Đóng sách giữ ghế |
| CAB-03 · H05, H08 | Ngả sofa và đắp chăn. Châm tối đa ba thanh củi, chọn ba mức lửa rồi tắt | Rời sofa trả tư thế. Than nguội chậm hơn lửa. Củi không trừ kho |
| CAB-04 · FISH | Chuyển Vịnh xanh, Bờ sỏi, Vườn đá, Lau đỏ. Rắc thức ăn, gõ kính, chọn cá, theo cá, chờ ẩn HUD | Một chạm đánh thức. Giữ giới hạn điểm, số cá, bảo vệ cá và tư thế lúc thoát |
| CAB-05 · H09–11, SAVE | [Tám món mới](../docs/LIFE_ECONOMY.md) bên cạnh bốn món cũ. Chế biến, bày, chọn món trong túi khi ngồi tại bàn | Kiểm cả hủy, ghi chậm, thiếu chỗ, chọn cá, lưu v7 và đọc lại v8. Chỉ trừ một lần |
| CAB-06 · H06 | Nằm dưới chăn, chọn 1/5/15 phút thật hoặc tắt, nhắm mắt, đánh thức sớm hoặc chờ chuông | Không tua đồng hồ. Thoát giường hoặc tạm dừng hủy hẹn |
| CAB-07 · H16 | Đọc hướng dẫn vườn, cá, bếp và hai truyện ngắn. Vào album, nhật ký | Nội dung tra từ cấu hình thật, giữ điều khiển chuột, bàn phím và chạm |
| CAB-08 · H12–14 | Bỏ bảng màu và nút Nội thất. Kiểm lựa chọn cũ và bố cục bể cá | Giữ dữ liệu đã lưu, kệ trang trí và khay hoa |
| CAB-09 · H16 | Ghim ảnh, ghi chú, ép hoa, chọn mốc đã đạt. Xem tên bài trên ảnh chụp lúc radio phát | Album theo hồ sơ, không ghi đè thay đổi ở thẻ khác. Không sao chép âm thanh |
| CAB-10 · 13.1 | Mèo đã nhận nuôi chọn hoạt động cạnh sofa, giường, bếp, cửa sổ, lò | Không chặn lối, nhảy khi đủ chỗ, ngừng khi bị gọi, không đổi thưởng |
| CAB-11 · H01, UX | Vào nhà dùng bàn tay, giữ máy ảnh. Thử phím số, cuộn chuột và túi đồ. Ra hiên cầm lại dụng cụ. Xem sáng, trưa, chiều, đêm, mưa và giông | Không đổi HUD ngoài nhà, màu trời không điều khiển tiến độ nông trại |

## Điều kiện bàn giao

- Development Acceptance **PARTIAL**. Kiểm theo thay đổi và luồng chịu tác động như yêu cầu của chủ dự án. Dừng phát hành nếu sai kho, mất ảnh, không đọc được save, kẹt tư thế hoặc sai thưởng. Giữ nguyên các gate cũ.
- Release Acceptance **UNVERIFIED**. Cần đối chứng GPU trên tuyến cabin, thao tác thật trên Android và iOS ngang, người đọc từng bản dịch, máy có âm thanh và vòng đời tab nền. Chỉ đo hiệu năng từ cùng cặp build, camera, thiết bị và điều kiện. Xem [QA](../docs/QUALITY_ASSURANCE.md) và [Budget](../docs/PERFORMANCE_BUDGET.md).

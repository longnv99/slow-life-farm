# 12A · Ghi chú bản dựng cá nhân

**D149 · [Bản cá nhân sau hotfix PF-04](../11/hotfix/README.md)** · 833eced, [manifest hiện tại](hotfix/manifest.json), 3.741.991 B, 65 tệp. Auto nhớ lần thử thất bại và kiểm soát thời gian thử lại. Sửa tay giữ model phòng cũ khi đổi mức. Preview, khôi phục tách hồ sơ và mất dự báo đã qua. Ba ca walk còn FAIL. Dùng slow-life-12A-PF04.zip sau khi sao lưu. Giữ nguyên giới hạn REL-02–04 và Pending Hardware QA.

## Lịch sử D148

27/12/2026 · [D148](../../DECISIONS.md#d148) · [Báo cáo tích hợp](../11/README.md) · [Cách chơi và phục hồi](../../../README.md) · [Gate](../../../phases/12-release.md)

**PARTIAL · chỉ dùng thử cá nhân.** Trước khi mở save chính, giữ JSON và bản game đang dùng. Ưu tiên hồ sơ mới. Giữ Cozy Soft Glass, Mobile V3.3, Mouse Look, tiến trình local-first và world v6. Mới có Tự động, Thấp, Vừa, Cao lưu riêng máy, giảm phép tính di chuyển đàn, lượt vẽ dây bến và gương ngoài tầm, thu hồi dữ liệu tạm và dự phòng khi thiếu vân gỗ. Không thêm gói, API, schema, Ultra hoặc dịch vụ đám mây.

## Checklist REL

- [x] REL-01 · Vite 8.4.3 production từ lock đã cài, 218 module. [Manifest](manifest.json) 65 tệp, 3.741.123 B thô (+24.419 B so mốc 11.0B), dưới 20/100 MB. SHA-256 theo distHash của runner `ae92fd774375e866f26c73322d639a29d4e8bd7d0824e4109a3f671de4a304c6`. Chạy `npm run build` rồi `node docs/evidence/12A/package.mjs` và so nguyên JSON với manifest. Cảnh báo chunk Lake-SlPDcBnU 1.242.319 B, gzip 368.945 B. JS chính index-BacCCcX2 gzip 152.645 B. Không tăng ngưỡng.
- [x] [Vercel](../../../vercel.json) dùng Vite, gốc kho, npm ci → npm run build → dist, phục vụ ở /. Chỉ /assets/ có cache immutable một năm. Không đặt cache dài cho HTML, credits hoặc giấy phép. Kiểm cấu hình tĩnh, chưa kiểm môi trường Vercel. Giữ cả gói khi đổi bản và tránh xóa chunk còn dùng ở tab cũ.
- [x] Preview localhost 4173 qua `node docs/evidence/11/browser.mjs --diagnostic`, cùng hash, Chromium 156, 667×375, V2, bỏ chuyển cảnh thức dậy bằng setting, DPR 1, không có lỗi trang hoặc HTTP ≥400 ở mẫu. Dữ liệu bên dưới.
- [x] [Hướng dẫn](../../../README.md) chơi, sao lưu trước đổi origin, khôi phục và rollback trên bản tương thích. Giữ dữ liệu mới nhất ngoài kho, không hạ version JSON. Lệnh preview chỉ dùng thử tại máy.
- [ ] REL-02 PARTIAL · Mở **Giới thiệu → Ghi công** để xem [notice](../../../public/credits.txt). Chưa xác nhận toàn bộ quyền phân phối hoặc mọi tình huống trên thiết bị.
- [ ] REL-03 · Chủ dự án chấp thuận phạm vi cá nhân. Giữ gate 11, hồi quy cũ, phần cứng và kiểm thủ công ở trạng thái gốc. Không nghiệm thu phát hành đa nền tảng.
- [ ] REL-04 không áp dụng khi chưa deploy. Chưa có URL. Trước phát hành cần quyền riêng, kiểm điều kiện hosting, chính sách dữ liệu thời tiết, cache, headers, đường dẫn và smoke trên URL thật. Hoãn 12B.

| Mẫu | Transfer B | Đến HUD ms | Draw đầu gồm bóng, gương, chính | Trần draw |
|---|---:|---:|---:|---:|
| [Thấp lạnh](low-cold.json) | 1.855.736 | 7.108 | 25 + 15 + 76 | 120 |
| [Thấp ấm](low-warm.json) | 10.800 | 7.465 | 25 + 15 + 76 | 120 |
| [Vừa lạnh](medium-cold.json) | 1.855.736 | 7.503 | 25 + 30 + 76 | 220 |
| [Cao lạnh](high-cold.json) | 1.855.736 | 9.893 | 25 + 66 + 76 | 350 |

Một mẫu mỗi cấu hình. Chụp sau H17 và hai callback rAF. Thời gian từ điều hướng tới footer gồm thao tác menu tự động. Transfer là tổng đến lúc lấy mẫu, không gồm tệp chưa mở. Cache giảm byte nhưng chưa chứng minh giảm thời gian. Chưa đo được first playable, độ trễ thao tác và pacing trên máy thật. Ngân sách draw toàn tuyến còn mở.

## Nguồn và giới hạn

[Kiểm kê](../../ASSET_MANIFEST.md) · [Quyền và nguồn trước UI](../09.9/asset-audit.md). Vân gỗ W1/W2 và âm procedural nội bộ. Biểu tượng Cozy từ ImageGen và gói Mobile V3.3 A do chủ dự án cung cấp. Cả 13 biểu tượng D135 giữ nguyên SHA. Nền là cảnh game V2 High. Cần xác minh quyền phân phối hình D131–135 trước public. Font Be Vietnam Pro và Lobster Two theo SIL OFL 1.1, giữ cả hai notice trong dist. Open-Meteo tùy lựa chọn, ghi nguồn và CC BY 4.0. X1–X3 chỉ tham khảo, không trong gói. Không cấp quyền tách bán asset.

`node docs/evidence/12A/package.mjs --notices` tái sinh credits trước build. Đối chiếu tên, version và license của 18 gói ngoài dev theo lock, 17 có LICENSE, @react-three/fiber 9.8.2 khai MIT và tác giả Paul Henschel trong metadata nhưng thiếu notice gốc trong bản cài. Đã kèm điều khoản MIT và ghi rõ giới hạn. Đối chiếu copyright upstream trước phân phối. Script so hash từng asset với nguồn, giới hạn loại tệp, dò một số mẫu secret và đường dẫn QA trong JS, HTML, CSS. Đây là kiểm tra giới hạn, không cấp chứng nhận pháp lý hoặc an toàn.

## Kiểm tra cục bộ C

- `node docs/evidence/12A/package.mjs --preview` đối chiếu 65/65 phản hồi HTTP 200 từ / và từng đường dẫn với SHA trong manifest, gồm giấy phép và credit. Không gửi nội dung ra ngoài máy. Kiểm loại tệp, hash icon và quy tắc cache đạt. Không tìm thấy TODO, FIXME hoặc placeholder trong src/public khi rà chuỗi, vẫn cần review thiết bị.
- `npm run test:targeted -- --session cloud11 --workers 1 --suite tests/browser/inventory.spec.ts --name REL-01` · FjtSR8 dừng ở liên kết checklist, ZGni9H dừng ở Vite lock PID 5175 zombie. Bổ sung tài liệu, xác minh không còn con hoặc socket, lưu khóa vào log, dùng slow_life_cloud_run. 7oZgu3 qua 23.974 ms với build dùng lại. Hai hồ sơ cùng origin, hủy Chơi mới, Tiếp tục, lưu, xuất, hủy nhập, nhập, reload, so toàn bộ data, beforeReplace và hồ sơ nguồn. Không dùng save thật.
- Cùng lệnh đổi sang weather.spec.ts · lYR89H qua 48.649 ms, mock 503 không cache, HUD mô phỏng, disconnect, tạm dừng và tiếp tục. Không thay điều kiện mạng thật. Tách kết quả C khỏi D.
- Trước khi khóa, phát hiện CRLF tại một notice khi kiểm diff, chuẩn hóa và bổ sung nguồn icon. Bản 4ad6200c của C chỉ khác credits.txt so với ứng viên. Đã build lại và lặp kiểm HTTP và preset theo hash cuối. So [mốc 11.0B](../11/base/) Thấp/Vừa/Cao lạnh 122/140/176 → 116/131/167 draw. Tổng tam giác đầu giữ 1.635.507/1.717.909/1.922.523, 14 React commit và 78/86/110 lần compileShader mỗi cặp. HUD lạnh từ 6.686/6.883/9.901 ms, Thấp ấm từ 8.101 ms. Thấp và Vừa lạnh chậm hơn ở lần đo này, heap JS biến động cả hai chiều. Không suy mức tăng tốc chung hoặc tiết kiệm VRAM.

**Đối chiếu cuối** · [QA tích hợp](../11/README.md) và [ma trận](../11/matrix.md) trên b39f0dc. REL-01 đạt phần build/preview, khôi phục và thời tiết trên Cloud. Không hoàn thành toàn bộ hành trình chơi của release. Kiểm lại manifest sau D khớp. Gói riêng slow-life-12A-personal.zip 2.439.033 B gồm dist, manifest và hướng dẫn. CRC và 65 hash sau đóng gói khớp. SHA-256 của ZIP `09a1230f1f498c590d0ec33aea613c86ce79aed8198870681e3a10dc6f6b0dc6`. Không đưa gói ZIP vào Git hoặc public.

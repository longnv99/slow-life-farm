# 09.8C · Thức giấc và nghỉ trong cabin

**VA-08C PARTIAL** · [Phòng duyệt](review.html) · [Kiểm thử](tests.md) · [Chi phí](performance.md) · [Snapshot](snapshots.json) · [Lệnh giao máy thật](tests.md#hardware)

**Development Acceptance** · [D124](../../DECISIONS.md#d124) ghi nhận duyệt mỹ thuật PR #13 ở 77cf3e0, runtime 663f273. Merge vào main 1256eb4 rồi tách nhánh C. Chủ dự án giữ quyền duyệt trải nghiệm. Các neo [D120](../09.8A/refinement/LAYOUT.md), [ngoại thất D123](../09.8B/refinement/README.md), địa hình và thế giới v6 được giữ. Dừng trước 09.9.

**Release Acceptance** · Chưa đạt. [D125](../../DECISIONS.md#d125) giữ các lỗi độc lập và queue theo build. Máy thật, duyệt nhịp chuyển động, âm và phép đo tải còn mở. Không suy diễn FPS hay chất lượng màn hình cảm ứng từ Chromium giả lập.

## Vòng đời

```mermaid
stateDiagram-v2
  [*] --> Loading : yêu cầu mở phiên
  Loading --> Waiting : đọc dữ liệu và quyền ghi
  Waiting --> Recovery : pendingCatch hoặc savingCatch
  Recovery --> Recovery : túi đầy hoặc đang ghi
  Recovery --> Waiting : giao dịch kết thúc
  Waiting --> Ready : writer hợp lệ, môi trường và main frame
  Ready --> Waking : camera nằm dưới lớp tối
  Waking --> Sitting : 3 s
  Sitting --> Standing : 4 s
  Standing --> Finish : 5 s
  Ready --> Finish : tắt hoạt cảnh
  Waking --> Finish : bỏ qua hoặc tĩnh đủ 0,85 s
  Sitting --> Finish : bỏ qua
  Standing --> Finish : bỏ qua
  Finish --> Gameplay : xác minh lối xuống, đồng bộ và bật HUD
  Gameplay --> Gameplay : P07, đóng panel, kết thúc mẻ câu
  Gameplay --> Rest : chọn H05 hoặc H06
  Rest --> Gameplay : dậy hoặc hủy
```

Lỗi đọc/ghi, mất writer hoặc thay thế giữ quyền ở UI phục hồi. Làm xong mới được đi tiếp. Mất context ngắt vẽ, đóng băng và đợi pass màn hình mới. Khi blur hoặc ẩn trang, tạm dừng và ngắt âm. Quay lại từ bfcache phải lấy lại writer và so revision. Resume giữ cùng yêu cầu và loại delta đầu. Tải lại chủ ý cấp yêu cầu mới. Giữ thẻ cá và kho khi cần cất bớt, chờ cả giao dịch quyết định. Nếu không còn điểm ra hợp lệ sẽ chưa trao quyền.

- [PlayRequest](../../../src/ui/play.ts) giữ một promise tải, FarmSession, Wake và pose, được tạo ngoài React. Đây là điểm cấp yêu cầu sau này cho Chơi mới/Tiếp tục. Không thêm menu hay Pointer Lock.
- [Wake](../../../src/world/wake.ts) kiểm tra mặt đỡ cao 0, khoảng trống đầu, collider và đường capsule liên tục tới lối ngang. Cạnh (1,35 / 8,51), cạnh (3,89 / 8,51), lối chân giường Z 7,10, rồi hiên. H06 ưu tiên cạnh vào còn an toàn, H05 dùng logic ghế, P07 dùng homePose ở hiên.
- [Lake](../../../src/render/Lake.tsx) chỉ cho H17 điều khiển mắt khi đang mở phiên. EnvironmentClock cấp giờ và mưa. Không chạy fixed loop, cây, đàn, tăng FarmClock, dùng đồ hay nhận thưởng. Kết thúc kiểm lại lối ra, đặt previous và current, dừng cue, reset motion, xóa input rồi bật binding cùng HUD. Space giữ tới keyup, click chạm khi nhả. Sau giao quyền, H06 giữ nhịp simulation hiện hành và không đổi ngày.

## Nhịp và tự rà hình

| Mốc | Chuyển động và nhận xét |
|---|---|
| [0–1,08 s](open.webp) | Sáng dần trên view trần và xà, mặt gỗ còn rõ. Không thêm blur hoặc pass. |
| [1,09–2,43 s](approach.webp) | Đầu hơi nghiêng theo hướng cửa rồi hạ tầm nhìn. Tay vươn từ khoảng 1,70 s. YXZ có yaw và pitch liên tục, roll bằng 0 và FOV cố định. |
| [2,31 s](touch.webp) → [2,89 s](fold.webp) | Hai cổ tay cùng theo mép chăn. Đường gấp nhô thêm 5,2 cm và trượt 18 cm. Tiếng vải một lần nếu mixer cho phép. Tay rút tới 3,47 s. |
| [2,76–4,04 s](window.webp) | Đầu nâng theo cung tới mốc ngồi, nhìn qua ô kính về phía hồ. Mép hiên, bờ, cây và đồ đạc che bớt nước. Không nâng trần mắt để lấy thêm mặt hồ. |
| [3,77–5 s](rise.webp) | Chuyển trọng tâm rồi vươn lên từ 4,11 s. Kết thúc mắt ở (1,35 / 2,13 / 8,51), yaw 0,266902 và pitch −0,085 rad nếu lối chính trống. |
| [5 s và sau đó](hud.webp) | Trace desktop ghi Y 2,128989 → 2,130000 → 2,130000 cùng X/Z, HUD hiện rồi W đưa mắt về trước. |
| [Nghỉ tự chọn](rest.mp4) | Quay về gối, E để nằm rồi đứng. Pha ngồi giữa hai neo ngắn hơn H17. Vẫn thấy HUD. |

Đã rà chuyển động theo chuỗi frame giải mã từ clip. Ở các mẫu V2/V5 thấy một cặp tay, mép chăn đi cùng bàn tay và hạ dần. Chưa thấy cắt xuyên gối hay giật lúc giao quyền trong clip lấy mẫu. [Phép đo](contact.mjs) lấy một đỉnh mỗi 13 đỉnh lưới bàn tay và bắn tia dọc xuống mặt chăn. Các mốc 2,31 / 2,55 / 2,70 / 2,90 s cho khe nhỏ nhất trái 2,7 / 1,3 / 1,7 / 2,7 mm và phải 2,4 / 1,1 / 1,5 / 2,4 mm. Chưa bao hết mọi đỉnh, góc nhìn hoặc tần số. Đây là biến dạng theo trọng số vùng chạm trên lưới hiện có, không mô phỏng va chạm vải toàn phần.

## Phạm vi kiểm chứng

| AC và ID | Bằng chứng | Còn mở |
|---|---|---|
| VA-08C, H17 | [Trọn đoạn và W](full.mp4), [đêm và giữ Space](night.mp4), [chạm bỏ qua](tap.mp4), [tĩnh](steady.mp4). Unit skip đầu, lúc chạm và 4,99999 s, kiểm chỉ một lần. | Kiểm thực tế độ dịu, tư thế, giữ Space, nhịp và input đầu. |
| H05, H06, P04, P07, P12 | [H06](rest.mp4), unit hai lối và vật cản, bàn chân, hỗ trợ, thử hủy và P07. Camera mô phỏng 30/60/120 Hz có freeze mỗi giây, không sprint hay bob. | Cảm giác ở nhiều FOV, máy yếu và ngưỡng cửa. |
| S01–S06, S10, SAVE-01–05 | [Dữ liệu](snapshots.json), FarmSession với activeSeconds 600 và farmClock 1200, revision giữ 1. Settings v1 mặc định wake bật, tôn trọng steady. | Xem từng lỗi đọc/ghi, reload, phục hồi và import ở [báo cáo](tests.md). |
| S07–S09 | Unit dùng lại PlayRequest, gọi load lặp và resume đồng thời. Thử revision lệch và mất quyền, extension WebGL, sự kiện persisted giả lập. | Bfcache thực, StrictMode gắn lại toàn cây, mất GPU vật lý và đóng process. |
| FISH-01–05 | Full bag, pending và savingCatch, quyết định ghi thành công và thất bại. Chỉ giao quyền nếu đã ghi xong. | Các hành trình câu và giao dịch trình duyệt chưa xác minh hết. |
| ENV-01–03/06, H04/H08, UX-05 | [Mưa và blur](touch.mp4) ở 3,00 s, [đêm](night.mp4), cấu hình mixer và AudioContext bị thiếu. | Clip im tiếng. Nghe trực tiếp cường độ, đồng bộ, ngắt âm và tắt tiếng. Giờ thực, bình minh và hoàng hôn cần kiểm thêm. |
| QA-03/04 | [Chi phí](performance.md) và [D108](tests.md). | P2 GPU thật và đối chiếu thiết bị Phase 11. |

## Phương pháp

[replay.mjs](replay.mjs) chạy preview bản build, nghe scene thật từ Three và lấy subscriber trên root R3F. Đặt frameloop never trong phiên chẩn đoán, chạy từng bước thời gian rồi render và chụp màn hình thật, không chỉnh bundle. Cố định hạt khởi tạo và preset. Hình trọn và H06 ở V2, mưa V5, đêm V6, touch ngang 844 × 390, desktop 854 × 480. Tệp H.264 không âm thanh, ghép theo nhịp thời gian trình diễn. Bản ghi mưa đầu bị vòng vẽ tự động tiếp quản khi đóng pause, đã loại. Lần ghi lại giữ đúng ba mẫu liên tiếp ở 3,00 s và kết thúc trước tick đầu.

[Clip 07](live.mp4) trên runtime cuối 7e9d76d dùng [Playwright ghi trực tiếp](live.mjs) với rAF bình thường. [Mốc trong trang](live.json) ghi đầu H17 ở 10.565 ms, hoàn tất 16.901 ms, HUD 19.254 ms, W được nhận 23.486 ms. Xem lại cho thấy màn chờ dài và rất ít khung hình riêng biệt. Sau lớp tối thấy tay đẩy chăn rồi gần như chuyển ngay đến góc đứng. Việc rơi khung làm mất nhịp ngồi dậy trên máy ghi. Không thể dùng độ mượt của clip 01–06 để kết luận về lỗi này. [Đo không ghi video](performance.md) cũng thấy trễ trước H17 và từ lúc hoàn tất đến HUD.

Hồ sơ gồm hai bản sao nguyên farm trước/sau và SHA-256 JSON chuẩn hóa khóa tăng dần, UTF-8 không khoảng trắng cho từng nhánh. Với farm tạo mới, trọn, mưa + pause, Skip desktop, chạm, OFF, Reduced Motion và nhánh trước H06 đều có cùng dữ liệu, revision null, t=0, một lần bắt đầu, một lần hoàn tất, cùng pose. Dữ liệu lấy trong RAM ngay trước tick, kiểm giao dịch bằng repo bộ nhớ ở unit và các ca IndexedDB riêng trong D.

```sh
npm run build
node docs/evidence/09.8C/replay.mjs full touch night tap steady rest off porch
node docs/evidence/09.8C/contact.mjs
node docs/evidence/09.8C/load.mjs after
node docs/evidence/09.8C/live.mjs
ffmpeg -i test-results/live.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart live.mp4
ffmpeg -framerate 15 -i test-results/full/%d.png -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart full.mp4
```

Các clip 02–06 dùng 12 thay cho 15. Đo trước bằng load.mjs before trên checkout base đã build, chép dist của base sang test-results/basedist rồi gọi replay.mjs base riêng. Nguồn chính 1b55f3e, clip chạm và trace porch 295ba48. Bản cuối 7e9d76d thu hẹp tối ưu Low vào giường, tách khỏi vùng chuyển phản chiếu. Không chuyển kết quả chẩn đoán thành PASS cuối.

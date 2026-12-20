# VA-08C · Nhật ký D108

[Review](review.html) · [Chi phí](performance.md) · [Snapshot](snapshots.json) · [11 FAIL của D123](../09.8B/refinement/failures.json)

## Điều kiện và chẩn đoán

- Mã wake098c, base 1256eb4, Chromium 156.0.8078.79 Linux SwiftShader, một worker. Không có máy thật trong môi trường này. A xác định T2 Extended và P2 cabin. D bổ sung 2 ca startup VA-08C, kiểm camera, world, chuyển động, tay, input, phiên, UI và âm thanh.
- C · run-pLwNA7, T1/P0, 131/131 qua trong 6,37 s trên 1b55f3e, nhóm fixtures, farm-session, camera và hands. Ca PlayRequest bổ sung sau đó nằm trong D. Chẩn đoán không cấp receipt nghiệm thu.
- C · run-167fvU exit 1. Ca desktop chờ nút sau restore hết 60 s, mobile đọc chiều cao từ boundingBox null. Cả hai ảnh lỗi đã có HUD. Sửa cách đọc tại thời điểm gắn nút, giữ 48 px và kiểm click thật. run-uSRpbb exit 1. Desktop qua context loss, hồi phục, P07, pagehide/pageshow persisted giả lập, một completion. Touch qua ba lần chạm, đúng nút, tay trống, mở pause và chọn OFF khi thiếu AudioContext. Cả hai hết 60 s khi chờ footer sau reload. Giữ hai FAIL, bổ sung log mốc document/load/H17/footer để phân biệt chờ writer với chờ render.
- D · run-RAwOw5 dừng sau 2,30 s khi kiểm liên kết performance.md tới báo cáo này. Đã bổ sung tệp còn thiếu. Chưa chạy ca nào, không có checkpoint để resume. Lập lại plan toàn diff, giữ thời hạn và ngưỡng.

## Tái lập

```sh
npm run test:plan -- --session wake098c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c
npm run test:changed -- --session wake098c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c
```

Trên Cloud dùng subreaper theo hướng dẫn repo. Trước khi lặp kiểm checkpoint, nhật ký và lý do. Giữ nguyên FAIL gốc và bằng chứng từng lượt.

# Technical Design
Greenfield React/TS/Vite/R3F/Three.js, WebGL2, Vitest/Playwright. Thêm Drei, Zustand UI, Web Audio, Rapier theo nhu cầu thực tế. Không backend/auth. Vercel static dist, không deploy nếu chưa được phép. Tách module theo nhu cầu từng phase.
## Modules
core loop/events/clock; input adapters; world terrain/collision/interactables; render lighting/water/quality; environment weather/time; gameplay farming/animals/fishing/inventory/economy/homestead; audio; persistence; UI; configs; tests. Domain pure TS không import React/Three; renderer đọc snapshot/refs; commands validate guard, transaction commit, emit event sau commit. Entity stable ID, seeded RNG tests. Fixed step 60Hz player/fishing, farm tick 1Hz, animal AI 4Hz, render interpolation; max 5 catch-up steps, bỏ excess và log, không tăng growth theo frame. Không set React state mỗi frame; HUD snapshot 5–10Hz. Spatial grid cho interaction/AI, instancing cây/cỏ, LOD, frustum culling, lazy load GLB, compressed textures khi tương thích, dispose resources. Không tải asset runtime từ nguồn không kiểm soát.
## Ranh giới triển khai Phase 00

| Đường dẫn | Trách nhiệm |
|---|---|
| src/config.ts | Tần số mô phỏng, giới hạn camera thử, DPR, namespace và phiên bản dữ liệu |
| src/core | FixedLoop nhận thời gian active, trả hệ số nội suy và số bước bỏ qua. Hàm move nhận InputFrame và Pose, không phụ thuộc DOM, React hoặc Three |
| src/input | browser.ts quản lý phím, pointer capture và đa chạm. input.ts gom trục, chuẩn hóa đường chéo và tiêu thụ delta nhìn một lần |
| src/persistence | SaveRepository<T> định nghĩa load, commit theo revision và đọc backup. decode kiểm tra metadata, chuỗi migration và dữ liệu. settings.ts lưu độ nhạy cục bộ |
| src/render | Lake.tsx kết nối useFrame với loop, nội suy pose và cập nhật camera. Deck, shore và sky dựng cảnh kiểm tra. Phản chiếu bờ tĩnh được vẽ lại khi góc nhìn thay đổi |
| src/ui, src/main.tsx | Kiểm tra WebGL 2 trước khi tải scene, giao diện điều khiển, pause, mất focus và fallback |
| tests/unit, tests/browser | Vitest cho logic độc lập, Playwright cho bản build và input thực trên trình duyệt |

Giới hạn camera chỉ áp dụng cho bến thử. Phase 01 sẽ đưa di chuyển, va chạm và tương tác vào module riêng. Tick 1 và 4 Hz là tín hiệu lập lịch, chưa chạy growth hay AI. Chưa có EnvironmentClock. Khi khôi phục từ pause bỏ delta khung đầu. Không lưu pose thử vào tiến trình.

## Save
Versioned snapshot: schemaVersion, revision, savedAt, farmClock, plots, animals, inventory/storage, money, unlocks, decorations, journal, pendingCatch, settings, safeSpawn. IndexedDB cho world, LocalStorage cho settings. Interface tách khỏi gameplay để sau này có thể thêm cloud adapter. Atomic transaction, backup previous valid revision, autosave dirty debounce 2s và mỗi 30s active, save sau harvest/trade/catch; visibilitychange best effort, không hứa save khi kill tab. Namespace riêng slow-life-farm. Chỉ migrate phiên bản Farm Retreat, từ chối schema lạ và không nhập save Fishing Retreat. Corrupt: offer backup/export/reset, không tự xóa. Export/import JSON validate size/schema, không thực thi nội dung. Multi-tab writer lock nếu hỗ trợ, tab khác read-only hoặc cảnh báo; không last-write-wins âm thầm. New Game confirm, giữ settings. Restore safe spawn, reset input/active action, pending catch riêng. Không lưu tọa độ chính xác.
## Performance targets (chưa đo)
| Metric | Low mobile | Medium | High desktop |
|---|---:|---:|---:|
| FPS median | 30 | 45 | 60 |
| DPR cap | 1 | 1.5 | 2 |
| Draw calls | 120 | 220 | 350 |
| Shadow map | 512 | 1024 | 2048 |
| Texture thường | 512–1024 | 1024 | 2048 |
Initial transfer <=20MB mục tiêu, lazy load phần còn lại; tổng asset mục tiêu <=100MB, đo thực tế. Low giảm reflection, shadows, vegetation, particles, animal animation distance trước gameplay. Auto quality giảm sau 5s dưới mục tiêu, cooldown 15s, tăng sau 30s ổn định; manual không bị ghi đè. Test 60s warm scene tại vườn đầy, 16 vật nuôi, bến mưa; ghi median FPS/p95 frame time/draw calls/transfer/device/browser. Context loss recover hoặc thông báo reload an toàn. Test 1920×1080,1366×768,1024×768,844×390,667×375, portrait; Chrome/Edge desktop, Chrome Android, Safari iOS. Emulation không thay thế máy thật.
## Asset & privacy
Manifest URL/license/author/attribution/local path/size/LOD; Poly Haven, ambientCG, Sketchfab, Freesound chỉ là nguồn ứng viên, kiểm tra từng asset. Không mua nếu chưa duyệt. Không secret client, không analytics mặc định, HTTPS geolocation, weather API terms kiểm tra trước release. Không claim Vercel free phù hợp thương mại nếu chưa kiểm tra điều khoản.

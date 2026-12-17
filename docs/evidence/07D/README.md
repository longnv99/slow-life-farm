# 07D · Trang trí, Creative và nhật ký

17/12/2026 · **PARTIAL** · [D79 và D83](../../DECISIONS.md). Bắt đầu trên main sạch, HEAD và base 07D `26f49884887efc26998c2a66f322e1a828ec280e`. Giữ base toàn 07 `6d02ffd`. Session `decor07d-1217`. World v6, IndexedDB và settings không đổi. Không đóng Phase 07.

## Trải nghiệm trên production

Build `Lake-C-G9I-BG`. [Unit](../../../tests/unit/decor.test.ts) và [Chromium](../../../tests/browser/decor.spec.ts) dùng fixture riêng, không đọc save người chơi. Ảnh từ run-gF7PeW. Desktop 1366×768, touch giả lập 844×390, DPR 1. [Clip desktop](desktop/video.webm) và [clip touch](touch/video.webm) quay riêng, không dùng làm bằng chứng âm thanh hay FPS.

| Yêu cầu | Kết quả trong phạm vi đã kiểm |
|---|---|
| LIFE-04, H12 | [Chọn một món](desktop/collection.png) từ kệ, [nhấc bình cúc](touch/lift.png). Đồ đã đặt được đánh dấu theo ô. Nhắm món để nhấc lại. Cất trả về bộ trang trí. Không lấy từ túi hoặc kho. |
| LIFE-04, H13 | [Xoay 90°](desktop/lift.png), [ô bị chiếm](touch/occupied.png), di chuyển bằng kéo hoặc vuốt. Giữ vị trí cũ nếu hủy. Unit thử 12 ID × 12 ô × 4 hướng, 12 lần nhắm cửa, vật che, mất nền, kiểm hộp bao mô hình và đích ngắm. |
| LIFE-04, H14 | [Đặt](desktop/placed.png), [tải lại](desktop/reload.png), [touch](touch/reload.png). Kiểm IndexedDB theo ID, slot và góc. Unit từ chối gửi chồng, lỗi ghi phục hồi bố trí gốc, JSON đầy đủ 12 món qua v6. Kiểm vùng đứng cửa, hành lang, ghế, kệ, bếp, giường, cửa sổ và tủ. Hồi quy PB-03 đi qua cửa, công tắc và khay hoa. Chưa có playtest người thật đi mọi lối với từng cách bố trí. |
| LIFE-06, H15 | [Vườn](touch/garden.png), [Bếp](desktop/recipes.png), Đàn và [Cá](touch/fish.png) qua Tab hoặc nút sách. Fixture có 3 cây, 2 món, 1 con đã vuốt ve, 1 loài cá đã thả. Kiểm cả 8 cây khi đầy túi và khi thu lặp, dấu báo lần đầu, sổ bếp và kỷ lục cá theo ID. Không suy lịch sử v1–5. |
| LIFE-05, H16 | [Creative](touch/creative.png) thử vịt gỗ, so nguyên snapshot IndexedDB sau 2,1 s, thoát rồi thử đèn bão và reload không còn nháp. Unit so toàn farm, chặn đổi tốc độ, cuốc, giao dịch và lưu thủ công. Mọi thao tác đều tùy chọn. |
| Giao diện | Kiểm chiều ngang thực của bảng ở [390×844](touch/menu-390.png), [667×375](touch/menu-667.png), [1024×768](touch/menu-1024.png) và [1920×1080](touch/menu-1920.png). Các kích cỡ này chỉ đổi viewport khi mở bảng. |

## D80 · Các lượt thực tế

- A, Node 22.14.0 và npm 11.6.4. Dùng npm.cmd sau khi PowerShell làm mất cờ và sửa tên scope fixtures thành world theo catalog. Hai lần gọi plan lỗi không chạy test. Plan ban đầu T2 Extended, P2. T0/P2 đối chứng cabin run-HA41XQ trong 215,73 s trên `Lake-02_4SFy4`. Ba mẫu phòng bổ sung trên cùng dist gốc.
- B/C, typecheck và lint qua. Lần đầu 22/23 unit qua, họa tiết thảm vượt chiều cao do xoay sai mặt phẳng. Sửa và kiểm riêng 1/1 rồi 23/23. Selector ban đầu 39/41 khi thiếu file browser và số suite phụ thuộc tăng. Đã đăng ký và cập nhật kiểm đúng 10 suite, qua 41/41, collection 3 ca. Chromium run-IBPFNG 3/3 trong 76,69 s. Chuyển thanh nút khỏi tay, chỉnh gợi ý và đĩa đỡ. Kiểm lại 24 unit gồm dấu trang mới, 3/3 Chromium run-zFjXyW trong 134,67 s. Lỗi chuyển hướng PowerShell sau lệnh không tạo log phụ, dùng lifecycle của runner.
- D1, run-tHr0ex exit 1 sau 11,88 s. 41 selector, 382/384 unit. Kệ tạo cạnh chặn trượt dọc tường, dừng trước browser. C kéo cạnh trái tới x=1,23 m, không đổi ô hay AC. Qua 88 unit world, movement, fixtures và decor trong 4,50 s, hai hành trình PB-03 trong 87,26 s và ba ca 07D trong 83,39 s. Thay build làm mất hiệu lực số đo và clip của `Lake-B51lOAy3`.
- D2, run-Wd7H1F exit 1 sau 877,34 s. 41 selector, 384/384 unit, typecheck, lint qua, dùng build run-n99lQ6. 86/89 ca chức năng qua. Hai lần đi ngang về x=−1,96 sau khi tiến tới z=4,86 hết 12 s ở [bếp sau reload](cooking-failure.png) và [lò touch](fixtures-failure.png). [Đường ướt touch](surroundings-failure.png) nhận 170 ms, thiếu 230 ms. Chưa chạy độc quyền và P2. C giữ nguyên build, timeout và assertion, kiểm riêng missing ingredients, hearth, rest và stick lần lượt 1/1, 2/2, 1/1. Chưa xác nhận nguyên nhân. Dấu hiệu gián đoạn vẫn mở.
- D3, run-cCAT2y exit 0 sau 696,13 s, snapshot hợp lệ. T2 Extended/P2 dùng lại 41 selector, kiểm kiểu, lint, build và 384 unit qua 24 file. Chromium 98/98 gồm 85 PASS dùng lại từ run-Wd7H1F, 4 chức năng chạy mới ở 2 worker và 9 ca độc quyền ở 1 worker. LIFE-04–06 và H12–16 PASS tự động trong phạm vi đã kiểm, có hồi quy save, câu, luống, đàn, bếp và đồng hồ. Giữ H07D-02 OPEN. Không có snapshot sau D1/D2. Giữ base, kiểm lại plan và collection, không dùng PASS chẩn đoán cho D. Một ca lò desktop cũng chạy lại do chẩn đoán dùng khóa riêng. [Trích log](runs.txt).

## Hiệu năng

Điều kiện `xe07d` · Windows, Iris Xe 30.0.101.3111, hệ thống báo 59 Hz, Chromium headless 160.0.8195.19 ANGLE D3D11, 1366×768 DPR 1, thiết lập mặc định, một worker, không video. Không khóa nguồn, nhiệt hoặc tải nền. Theo [Budget](../../PERFORMANCE_BUDGET.md), mỗi bản mỗi tuyến 3 × 60 s độc lập. Báo trung vị của ba lượt trừ tổng khung dài. Không làm tròn 59,88 thành đạt 60.

| Tuyến | FPS trung bình / trung vị | p95 / p99 ms | Đỉnh từng lượt ms | Tổng >50 / >100 ms | Draw trung vị / đỉnh |
|---|---|---|---|---|---|
| [Cửa trước](cabin-before.json) | 59,686 / 59,88 | 16,7 / 16,8 | 116,6 · 66,7 · 83,4 | 8 / 1 | 39 / 77 |
| [Cửa sau](cabin-after.json) | 59,802 / 59,88 | 16,7 / 16,8 | 16,8 · 50,1 · 83,3 | 3 / 0 | 40 / 79 |
| [Phòng trước](room-before.png) · [1](room-before-1.json) [2](room-before-2.json) [3](room-before-3.json) | 59,919 / 59,88 | 16,7 / 16,8 | 66,6 · 49,9 · 33,3 | 1 / 0 | 66 / 66 |
| [Phòng sau](room-after.png) · [1](room-after-1.json) [2](room-after-2.json) [3](room-after-3.json) | 59,536 / 59,88 | 16,8 / 16,8 | 133,3 · 33,3 · 533,3 | 9 / 2 | 78 / 78 |

Cửa có một khung 116,6 ms ở giây 32,35 trên bản gốc, không lặp. Draw đỉnh tăng 2,6%. Phòng dùng cùng fixture v6 đủ 12 bản ghi, 07C chưa vẽ. Vào nhà, bật lò, đứng nhìn kệ, chờ 3 s. Draw đỉnh tăng 18,2%, tương ứng chi phí hiển thị thêm đồ trong góc nhìn. Mesh ghép theo món, không thêm đèn. Còn dưới trần Medium 220, FPS trung bình giảm 0,64%, p95 tăng 0,6%, p99 ổn định. Chưa có số đo độ trễ input, tick bỏ, tải lạnh hoặc chi phí GPU riêng.

Hai khung trên 100 ms khi đứng yên, không nhấc hay đặt, xảy ra ở giây 20,25 của mẫu 1 và 53,53 của mẫu 3. Mẫu 3 có cụm khung 67–83 ms ngay trước đỉnh. Mẫu 2 không lặp. Đối chiếu mã cho thấy hình được tạo lúc dựng cảnh, khi đứng yên chỉ cập nhật 12 mesh sẵn có, không kích hoạt ghi bố trí. [Đo chẩn đoán](diagnostic.json) trên cùng build, thêm [PerformanceObserver và đồng hồ Node](observer.json) trong 60 s. rAF đỉnh 50 ms, hai long-animation-frame 51 và 52,2 ms không có script được quy trách nhiệm, không có longtask. Đồng hồ 20 ms ở worker Node có khoảng cách tới 148 ms. Tải bên ngoài là khả năng cần kiểm, chưa đủ dữ liệu để quy nguyên nhân. Giữ H07D-03 OPEN. Lượt chẩn đoán không thay ba mẫu sau sửa.

Ở D3, cửa sổ 2,6 s 1280×720, nâng vòng lá, xoay bốn lần, hủy. Mới/lặp 59,62/60,00 FPS trung bình, p95 16,8/16,8 ms, đỉnh 33,4/16,8 ms, draw 65 trung vị và 122 đỉnh, không khung >100 ms. Ở C run-gF7PeW đỉnh 83,2/33,4 ms, p95 16,8/16,7 ms. Cần kiểm lại lần đầu ở 11.5. Không dùng phép đo ngắn thay P2.

## Lệnh và giới hạn

Các cờ A, C và D. Dùng test:plan và test:changed cùng tham số, gọi thêm --list trước các lượt D. Hai lần lập lại plan có --reason như dưới đây.

```powershell
npm.cmd run test:plan -- --baseline --session decor07d-1217 --perf P2 --route cabin --conditions xe07d
npm.cmd run test:changed -- --baseline --session decor07d-1217 --perf P2 --route cabin --conditions xe07d
npm.cmd run test:dev -- --session decor07d-1217
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/unit/decor.test.ts --name 07D
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/unit/decor.test.ts --name filled
node --test scripts/test-strategy.test.mjs
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/browser/decor.spec.ts --name 07D --list
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/browser/decor.spec.ts --name 07D
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/unit/world.test.ts --suite tests/unit/movement.test.ts --suite tests/unit/decor.test.ts --suite tests/unit/fixtures.test.ts
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/browser/fixtures.spec.ts --name "PB-03 H01"
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/browser/cooking.spec.ts --name "missing ingredients"
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/browser/fixtures.spec.ts --name "hearth, rest"
npm.cmd run test:targeted -- --session decor07d-1217 --suite tests/browser/surroundings.spec.ts --name "stick"
npm.cmd run test:changed -- --session decor07d-1217 --perf P2 --route cabin --conditions xe07d --task sub-phase --scope world,hands,clock,save,inventory,fishing,cooking,decor,session,shell,ui,farm,animals,input --base 26f4988
npm.cmd run test:changed -- --session decor07d-1217 --perf P2 --route cabin --conditions xe07d --task sub-phase --scope world,hands,clock,save,inventory,fishing,cooking,decor,session,shell,ui,farm,animals,input --base 26f4988 --reason "D1 failed 2 wall slides after 382 unit passes, before Chromium or P2. Shelf geometry corrected. Targeted 88 units and 5 journeys passed. No snapshot. Reuse matching inputs and complete full 07D scope."
npm.cmd run test:changed -- --session decor07d-1217 --perf P2 --route cabin --conditions xe07d --task sub-phase --scope world,hands,clock,save,inventory,fishing,cooking,decor,session,shell,ui,farm,animals,input --base 26f4988 --workers 2 --reason "D2 384 unit and 86 of 89 functional passed. Two lateral walks timed out near fireside and touch mud cue missing. Isolated C with unchanged build and assertions passed all three. Keep intermittent findings open. No snapshot, validate outstanding cases and finish nine exclusive journeys and P2, reuse matching PASS."
npm.cmd run test:plan -- --mode delta --session decor07d-1217
npm.cmd run test:delta -- --session decor07d-1217 --reason "07D evidence and handover only"
npm.cmd run test:report -- --session decor07d-1217
```

Đo phòng và quay clip tách riêng. Mỗi vòng chạy từ gốc dự án, dist giữ nguyên, chuyển measurement.json ra thư mục mẫu riêng sau mỗi lượt. [sample](../../../tests/performance/sample.ts) ghi các khoảng rAF gốc. Hai cấu hình dưới đây đặt cạnh room.ts trong `test-results/decor07d/`. Thay đường dẫn output mỗi lượt.

```powershell
$env:FARM_ROUTE='room'
$env:FARM_SAMPLE_MS='60000'
node_modules/.bin/playwright.cmd test --config test-results/decor07d/playwright.config.ts --project chromium --output test-results/decor07d/finished-1 --reporter=list
node_modules/.bin/playwright.cmd test --config test-results/decor07d/clip.config.ts --project chromium --output test-results/decor07d/finalclip --reporter=list -g "07D H12"
```

room.ts

```ts
import { test, expect } from '@playwright/test'
import { controls, open, trackScene, walk } from '../../tests/browser/support'
import { sample } from '../../tests/performance/sample'
import { createFarm } from '../../src/farm/farm'
import { decorations,slots } from '../../src/farm/homestead'
test.use({ viewport:{width:1366,height:768}, video:'off' })
test('decor07d-1217 room @performance', async ({page,browser},info) => {
  const f=createFarm()
  f.homestead.decorations=decorations.map((id,i)=>({id,slot:slots[i]!,rotation:i<5?0:270}))
  await trackScene(page)
  const errors=await open(page,f)
  const aim=controls(page,false)
  await aim(0,2.15,1.25)
  await page.keyboard.press('e')
  await page.waitForTimeout(900)
  await aim()
  await walk(page,'s',4.86)
  await walk(page,'a',-1.96)
  await aim(-3.45,3.1,.97)
  await page.keyboard.press('e')
  await expect(page.locator('.feedback')).toContainText('Tắt · Lò')
  await aim()
  await walk(page,'d',2.35)
  await aim(4.54,4.16,1.12)
  await page.waitForTimeout(3000)
  console.log(await sample(page,'room',browser.version()))
  await page.screenshot({path:info.outputPath('room.png')})
  expect(errors).toEqual([])
})
```

playwright.config.ts

```ts
import base from '../../playwright.config'
export default {...base, testDir:'.',testMatch:'room.ts',timeout:120000,webServer:{...base.webServer as object,cwd:process.cwd()}}
```

clip.config.ts

```ts
import base from '../../playwright.config'
export default {...base, testDir:'../../tests/browser',testMatch:'decor.spec.ts',use:{...base.use,video:'on'},webServer:{...base.webServer as object,cwd:process.cwd()}}
```

Chẩn đoán H07D-03 chạy riêng như room.ts với file diagnose.ts, check.config.ts đổi testMatch tương ứng, output trace. Thay dòng gọi sample bằng đoạn dưới đây.

```ts
  await page.evaluate(()=>{
    const log:any[]=[]
    Object.assign(window,{log})
    for(const type of ['longtask','long-animation-frame']){
      new PerformanceObserver(list=>list.getEntries().forEach(e=>{
        const r=e.toJSON()
        log.push({type,start:r.startTime,duration:r.duration,render:r.renderStart,scripts:r.scripts?.map((s:any)=>[s.sourceFunctionName,s.duration])})
      })).observe({type})
    }
    let p=performance.now()
    const check=(t:number)=>{const now=performance.now();if(now-p>48)log.push({start:p,gap:now-p,t}); p=now; requestAnimationFrame(check)}
    requestAnimationFrame(check)
  })
  const gaps:number[]=[]
  let last=Date.now()
  const timer=setInterval(()=>{const now=Date.now();if(now-last>60)gaps.push(now-last);last=now},20)
  console.log(await sample(page,'room',browser.version()))
  clearInterval(timer)
  console.log(JSON.stringify({gaps,log:await page.evaluate(()=>(window as any).log)}))
```

Báo cáo runner trước E có 18 lượt, 3 lượt lỗi, 3 lượt diện rộng, tổng 2.406,843 s. 117 ca browser thực thi, 85 dùng lại, 924 lượt unit qua, 24 file unit dùng lại, 11 bước dùng lại, 6 mẫu cabin mới. Các số này tính cả kiểm cục bộ, không phải số ca độc nhất. Ngoài runner có kiểm selector trực tiếp, ba bộ phòng 3 × 60 s mỗi bộ (gốc, bản bị thay và bản cuối), một chẩn đoán phòng 60 s và hai lần quay mỗi lần hai clip (53,3 s và 57,9 s). Plan và list chỉ để kiểm phạm vi. Chưa có cặp nhiệm vụ tương đương để kết luận mức giảm 30–50%. [Giới hạn](../../KNOWN_ISSUES.md) còn playtest, chất lượng tay, âm, thiết bị đích, stress, soak, đóng cưỡng bức lúc ghi và duyệt hình. Không suy leak từ hai mốc heap. Giữ nguyên toàn bộ điều kiện 06A/06B và 07A–C. Dừng trước nghiệm thu chung và Phase 08.

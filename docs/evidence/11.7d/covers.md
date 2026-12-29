# 11.7D · Bìa riêng cho 14 bài radio

29/12/2026 · `feat/11-7d-radio-music` · Base `40a5069` · [Playlist](../../../public/music/playlist.json) · [Nguồn và dung lượng ảnh](../../ASSET_MANIFEST.md)

## Ảnh trên bản dựng

[Trước khi thêm bìa](playlist.webp) · Bản cũ dùng cùng ảnh hồ cho mọi bài. Bản này dùng một minh họa cho mỗi ID. Ảnh lớn và ảnh nhỏ lấy từ cùng tệp. Tiêu đề vẫn do game hiển thị.

| Desktop 1366 × 768 | Cảm ứng ngang mô phỏng 844 × 390 |
|---|---|
| ![Peace lúc mở bảng](desktop-fma-001.webp) | ![City Blues trên điện thoại ngang](landscape-fma-005.webp) |
| ![Maggie The Mut sau khi chọn](desktop-fma-010.webp) | ![rooms for music. sau khi cuộn](landscape-fma-013.webp) |

## QA đúng phạm vi thay đổi

Chỉ kiểm phần bìa trên Vite preview với Chromium 156, WebGL 2 qua Mesa llvmpipe, V5 Low. Không giả lập playlist, ảnh hoặc MP3. Dùng lại thao tác đi từ giường tới cửa sổ và ngắm radio của [lakeside.spec.ts](../../../tests/browser/lakeside.spec.ts).

```sh
npm run test:targeted -- --session covers117d --workers 1 --suite tests/browser/lakeside.spec.ts --name "11.7D covers" --reason "Verify gallery and now-playing artwork for the 14 real tracks on desktop and touch landscape"
```

Phiên `covers117d` · T1/P0 · `Zk1psj` · **2/2 PASS** · Static và build PASS · 137,07 giây cho CLI. Không tái dùng ca cũ.

| Ca | Thời gian | Bìa lớn | Ảnh trong danh sách | Kết quả |
|---|---:|---:|---:|---|
| Desktop | 71,55 s | 336 × 324 | 77 × 53 | 14/14 |
| Cảm ứng ngang mô phỏng | 58,34 s | 173 × 163 | 66 × 46 | 14/14 |

- Chưa nhận ảnh bìa khi đi tới ghế và ngắm radio. Mở bảng hiển thị *Peace* mà chưa yêu cầu MP3. Nhấp hoặc chạm lần lượt 13 bài sau, kiểm URL ảnh đã giải mã ở cả hai vị trí, tên, mục đang chọn và danh sách MP3 đã yêu cầu. Không có lỗi trang hoặc console.
- Cả 14 đường dẫn trả HTTP 200 và `image/webp`. Trên hai màn hình, chủ thể của các ảnh chụp vẫn nhận ra khi khung thu nhỏ cắt bớt phần trên và dưới. Đã kiểm riêng 14 mã SHA-256 khác nhau và từng tệp trong `dist` khớp bản trong `public`.
- Tệp MP3 giữ nguyên. Đối chiếu JSON với `40a5069` sau khi bỏ trường `cover` cho kết quả như nhau. Hình do OpenAI ImageGen tạo theo [hướng mỹ thuật](../../ART_DIRECTION.md), không dùng bìa gốc FMA. Tên chỉ hiện trên giao diện.
- Bản dựng có 698.542 byte WebP mới và thêm 602 byte JSON. Tổng dung lượng tệp trong `dist` là 105.499.518 byte, gồm 100.062.657 byte MP3. Nếu tính cả nhạc tải theo yêu cầu, tổng đã vượt [ngân sách 100 MB](../../PERFORMANCE_BUDGET.md) từ trước khi thêm bìa. Đây là dung lượng trên đĩa. Chưa đo dung lượng truyền lúc khởi động.
- Theo yêu cầu, không chạy full suite, changed, final, delta hoặc benchmark. Giữ lịch sử [QA âm thanh trước khi thêm bìa](music.md).

**Development Acceptance** · Đủ bằng chứng cho 14 bìa ở hai khung hình đã kiểm. Sau lượt này, chủ dự án chốt 14 bài và loại `fma-006`.

**Release Acceptance** · PARTIAL. Chưa kiểm trên điện thoại thật hay Vercel. Xem [dung lượng sau khi nén nhạc](compression.md).

<details>
<summary>Kịch bản kiểm tra đã dùng</summary>

Để tái hiện trên danh sách 14 bài hiện tại, thêm tạm đoạn sau vào cuối `tests/browser/lakeside.spec.ts` rồi chạy lệnh trên. Đã gỡ kịch bản sau QA để giữ nguyên phần kiểm thử của 11.7C.

```ts
for (const touch of [false,true]) test.describe('11.7D covers '+(touch?'landscape':'desktop'),()=>{
  test.use({hasTouch:touch,isMobile:touch})
  test('matches each local cover to the selected track and its thumbnail',async({page},info)=>{
    test.setTimeout(300000)
    const variant=touch?'landscape':'desktop'
    const {readFileSync}=await import('node:fs')
    const tracks:{id:string;title:string;src:string;cover:string}[]=JSON.parse(
      readFileSync(new URL('../../public/music/playlist.json',import.meta.url),'utf8'))
    expect(tracks).toHaveLength(14)
    const fetched=new Map<string,string>()
    const media=new Set<string>()
    page.on('response',res=>{
      const {pathname}=new URL(res.url())
      if(pathname.startsWith('/music/covers/'))fetched.set(pathname,res.status()+' '+res.headers()['content-type'])
    })
    page.on('request',req=>{
      const {pathname}=new URL(req.url())
      if(pathname.endsWith('.mp3')) media.add(pathname)
    })
    const errors=await windowSeat(page,'V5')
    await page.setViewportSize(touch?{width:844,height:390}:{width:1366,height:768})
    await frames(page,4)
    await aim(page,radioPosition.x,radioPosition.z,radioPosition.base+.21)
    await expect(page.locator('.feedback')).toContainText('Mở · Radio ven hồ')
    expect(fetched.size).toBe(0)
    if(touch)await page.locator('.actions .action').tap()
    else await page.keyboard.press('e')
    const panel=page.locator('dialog.radio')
    const rows=panel.locator('.tracks button')
    await expect(rows.locator('b')).toHaveText(tracks.map(t=>t.title))
    await expect(rows.locator('img')).toHaveCount(14)
    const art=panel.locator('.radio-track img')
    const seen=new Set<string>()
    for(const [i,t] of tracks.entries()){
      const row=rows.nth(i)
      expect(t.cover).toBe('/music/covers/'+t.id+'.webp')
      if(i!==0){
        if(touch)await row.tap()
        else await row.click()
        seen.add(t.src)
        await expect.poll(()=>[...media]).toEqual([...seen])
      }else expect(media.size).toBe(0)
      await expect(row).toHaveAttribute('aria-current','true')
      await expect(panel.locator('.radio-track strong')).toHaveText(t.title)
      const sizes=[]
      for(const img of [art,row.locator('img')]){
        await expect(img).toHaveAttribute('src',t.cover)
        await expect(img).toBeVisible()
        const shape=await img.evaluate(async(el:HTMLImageElement)=>{
          await el.decode()
          const rect=el.getBoundingClientRect()
          return [new URL(el.currentSrc).pathname,el.naturalWidth,el.naturalHeight,
            Math.round(rect.width),Math.round(rect.height),getComputedStyle(el).objectFit]
        })
        expect(shape[0]).toBe(t.cover)
        expect(shape[1]).toBe(shape[2])
        expect(shape[1]).toBeGreaterThanOrEqual(400)
        expect(shape[5]).toBe('cover')
        sizes.push(shape.slice(3,5))
      }
      console.log(variant,t.id,sizes,fetched.get(t.cover))
      if((!touch && ['fma-001','fma-010'].includes(t.id)) || (touch && ['fma-005','fma-013'].includes(t.id))){
        await frames(page,2)
        await page.screenshot({path:info.outputPath(variant+'-'+t.id+'.png')})
      }
    }
    expect(fetched.size).toBe(14)
    for(const t of tracks)expect(fetched.get(t.cover)).toMatch(/^200 image\/webp\b/)
    expect(errors).toEqual([])
  })
})
```

</details>

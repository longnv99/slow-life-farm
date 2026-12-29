# 11.7D · Phát nhạc từ bản dựng

29/12/2026 · `feat/11-7d-radio-music` · Phiên `music117d` sau bước [xoay radio](README.md) tại `8d5b81c`

**Lần nhập đầu** · 14 bài, 100.062.657 byte MP3 (95,43 MiB), 44 phút 04,224 giây. [Dung lượng và QA sau khi nén](compression.md). [Nguồn và quyền từng bài](../../ASSET_MANIFEST.md) · [Playlist](../../../public/music/playlist.json). Bỏ qua `fma-006` vì thiếu bằng chứng CC0 1.0 cho tác phẩm gốc. Không thay bài.

![Peace đang phát sau khi tua, bìa mặc định của game](playlist.webp)

## Tệp nguồn và bản dựng

- Đối chiếu từng ID, tên gốc và thứ tự với danh sách được giao. Mỗi mục trỏ đến đúng một tệp `/music/<id>.mp3`. Có 14 ID, 14 URL nội bộ và 14 tệp. Không ghi nghệ sĩ trong tiêu đề và không đặt `cover`.
- Kiểm `fma-001` trước, giải mã hết rồi mới tiếp tục tải tuần tự. FFprobe xác nhận mỗi tệp cuối có đúng một luồng MP3. Thời lượng tính từ giây đo được và làm tròn đến mili giây. Sai lệch với thời lượng hiển thị trên FMA dưới 1 giây mỗi bài.
- Dùng `ffmpeg -v error -nostdin -xerror -i <tệp> -map 0:a:0 -f hash -hash sha256 -` để giải mã toàn bộ. Không lỗi. 14 SHA-256 tệp và 14 SHA-256 PCM riêng biệt. Sau khi bỏ ảnh ID3 ở 5 tệp, mã PCM của từng bài khớp bản tải tương ứng. JSON và cả 14 mã tệp trong `dist/music` khớp `public/music`.

## T1/P0 · Chromium 156, Mesa llvmpipe, WebGL 2

Ca tạm dùng các hàm đi tới ghế, ngắm và đọc luồng âm thanh trong [lakeside.spec.ts](../../../tests/browser/lakeside.spec.ts). Mở game V5 Low trên Vite preview. Không chặn hoặc thay phản hồi mạng. Các ca playlist rỗng giả lập và WAV ở bước trước không được tính vào kết quả này.

```sh
npm run test:targeted -- --session music117d --workers 1 --suite tests/browser/lakeside.spec.ts --name "11.7D local playlist" --reason "Resolve fixture paths from the test module because the targeted runner changes its working directory (mVpB7C)"
```

| Lượt | Kết quả | Thời gian CLI |
|---|---|---|
| `mVpB7C` | Static và build đạt. Ca tạm FAIL trước khi phát do đọc JSON theo thư mục làm việc của runner. | 8,73 s |
| `rgqBXZ` | Dùng đường dẫn tính từ tệp kiểm thử. Tái dùng bản dựng cùng đầu vào. 1/1 ca Chromium PASS trong 66,00 s. | 73,22 s |

- Mở radio từ lối đi. Giao diện hiển thị đủ 14 tên theo đúng thứ tự. Trước khi nhấn Phát có 0 yêu cầu MP3 và 0 luồng nhạc.
- Phát Peace, tua đến 17,2 giây, chọn Bài sau sang Lovebug rồi Bài trước về Peace. Có lần lượt 1, 2 và 2 URL MP3 riêng biệt. Chọn từng mục còn lại, xác nhận đúng tên, đúng nguồn, trạng thái phát, thời gian tăng và không có lỗi phát. Không có yêu cầu đến bài chưa chọn. Dùng chung một luồng. Tạm dừng thành công.
- Sau khi kiểm tải theo nhu cầu, gửi `Range: bytes=0-127` độc lập tới từng đường dẫn. Cả 14 trả HTTP 206, `audio/mpeg`, `Content-Range` đúng kích thước và 128 byte đầu khớp tệp nguồn.

**Development Acceptance** · Đạt trong phạm vi 14 MP3 hiện có trên Cloud. Sau lượt này, chủ dự án chốt danh sách 14 bài. Chỉ chạy targeted theo yêu cầu, bỏ qua full suite, changed, final, delta và benchmark.

**Release Acceptance** · PARTIAL. Chưa xác minh đầu ra loa trên thiết bị thật hoặc HTTP trên Vercel. Không đo hiệu năng phần cứng.

<details>
<summary>Kịch bản QA cho bản 14 bài</summary>

Để tái hiện, thêm tạm đoạn sau vào cuối `tests/browser/lakeside.spec.ts` rồi chạy lệnh trên. Đã gỡ đoạn tạm sau khi chụp ảnh để giữ nguyên bộ kiểm thử của 11.7C.

```ts
test('11.7D local playlist plays the shipped MP3s on demand',async({page,request},info)=>{
  test.setTimeout(300000)
  const root=fileURLToPath(new URL('../../',import.meta.url))
  const {readFileSync,statSync}=await import('node:fs')
  const tracks:{id:string;title:string;src:string;duration:number}[]=JSON.parse(readFileSync(root+'public/music/playlist.json','utf8'))
  expect(tracks).toHaveLength(14)
  const requested=new Set<string>()
  page.on('request',r=>{
    const {pathname}=new URL(r.url())
    if(pathname.endsWith('.mp3')) requested.add(pathname)
  })
  const errors=await windowSeat(page,'V5')
  await aim(page,radioPosition.x,radioPosition.z,radioPosition.base+.21)
  await expect(page.locator('.feedback')).toContainText('Mở · Radio ven hồ')
  await page.keyboard.press('e')
  const panel=page.locator('dialog.radio')
  const list=panel.locator('.tracks button')
  await expect(list.locator('b')).toHaveText(tracks.map(t=>t.title))
  const read=()=>page.evaluate(()=>{
    const streams=(window as unknown as Probe).streams
    const el=streams[0]?.mediaElement
    return {count:streams.length,src:el?.getAttribute('src'),at:el?.currentTime,paused:el?.paused,duration:el?.duration,error:el?.error?.code}
  })
  expect(requested.size).toBe(0)
  expect((await read()).count).toBe(0)
  console.log('Before play',requested.size)
  const played=new Set<string>()
  const playing=async(i:number)=>{
    const track=tracks[i]!
    await expect(panel.locator('[aria-current=true]')).toContainText(track.title)
    await expect(panel.locator('.radio-track strong')).toHaveText(track.title)
    await expect.poll(async()=>{
      const m=await read()
      return m.src===track.src && !m.paused && m.at!==undefined && m.at>.1
    },{timeout:20000}).toBe(true)
    const m=await read()
    expect(m.count).toBe(1)
    expect(m.error).toBeUndefined()
    expect(Math.abs(m.duration!-track.duration)).toBeLessThan(1.5)
    played.add(track.src)
    expect([...requested]).toEqual([...played])
    console.log(track.id,'playing at',m.at,'of',m.duration,'unique requests',requested.size)
  }
  await hitButton(page,'Phát')
  await playing(0)
  const seek=page.getByRole('slider',{name:'Tua'})
  await expect(seek).toBeEnabled()
  await seek.press('Home')
  await seek.press('PageUp')
  await expect.poll(async()=>(await read()).at).toBeGreaterThan(16)
  console.log('After seek',await read())
  await page.setViewportSize({width:1366,height:768})
  await frames(page,3)
  await page.screenshot({path:info.outputPath('playlist.png')})
  await hitButton(page,'Bài sau')
  await playing(1)
  await hitButton(page,'Bài trước')
  await playing(0)
  for(let i=2;i<tracks.length;i++){
    await list.nth(i).click()
    await playing(i)
  }
  await hitButton(page,'Tạm dừng')
  expect((await read()).paused).toBe(true)
  expect(errors).toEqual([])
  for(const t of tracks){
    const response=await request.get(t.src,{headers:{Range:'bytes=0-127'}})
    expect(response.status()).toBe(206)
    const headers=response.headers()
    console.log(t.id,response.status(),headers['content-type'],headers['content-range'])
    expect(headers['content-type']).toMatch(/^audio\/mpeg\b/)
    expect(headers['content-range']).toBe('bytes 0-127/'+statSync(root+'public'+t.src).size)
    expect((await response.body()).equals(readFileSync(root+'public'+t.src).subarray(0,128))).toBe(true)
  }
})
```

</details>

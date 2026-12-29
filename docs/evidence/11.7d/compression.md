# 11.7D · Dung lượng và phát nhạc sau khi nén

29/12/2026 · PR #41 · So với `6225c62` · [Playlist 14 bài](../../../public/music/playlist.json) · [Nguồn và giấy phép](../../ASSET_MANIFEST.md)

Chủ dự án chốt 14 bài, loại `fma-006`. Giữ nguyên ID, tên, thứ tự, thời lượng trong JSON, ảnh bìa và logic radio.

## Dung lượng tệp

| Phạm vi | Trước (byte) | Sau (byte) | Giảm (byte) |
|---|---:|---:|---:|
| 12 MP3 chuyển từ 320 xuống 192 kbps | 91.984.760 | 55.202.087 | 36.782.673 |
| 2 MP3 giữ nguyên | 8.077.897 | 8.077.897 | 0 |
| Tổng 14 MP3 | 100.062.657 | 63.279.984 | 36.782.673 |
| Phần khác trong bản dựng, gồm ảnh bìa | 5.435.413 | 5.435.413 | 0 |
| **Toàn bộ `dist`** | **105.498.070** | **68.715.397** | **36.782.673** |

Dùng `npm run build` trước khi nén và bản dựng production của lượt kiểm tra sau khi nén. Cộng số byte của từng tệp trong `dist`, gồm cả nhạc tải theo yêu cầu. Cả hai lần có 121 tệp. Đối chiếu SHA-256 cho thấy chỉ 12 MP3 thay đổi. Tổng giảm **34,87%**, còn dư **31.284.603 byte** so với [100 MB thập phân](../../PERFORMANCE_BUDGET.md). Dung lượng tải lúc khởi động chưa được đo.

## Chọn tệp và giữ metadata

Dùng FFprobe 7.1.5 đọc `stream.bit_rate` của luồng âm thanh. Chỉ xử lý giá trị 320.000 bit/s. Giữ nguyên từng byte của `fma-009` (139.252 bit/s) và `fma-015` (221.668 bit/s).

```sh
ffprobe -v error -show_format -show_streams -of json "$src"
ffmpeg -nostdin -v error -xerror -i "$src" -map 0:a:0 -map_metadata -1 \
  -c:a libmp3lame -b:a 192k -compression_level 0 -write_xing 1 \
  -id3v2_version 0 -write_id3v1 0 "$audio_only"
```

Lệnh FFmpeg tạo tệp âm thanh trung gian. Với mỗi bài, sao chép nguyên khối ID3v2 gốc nếu có vào đầu tệp mới và giữ cả khối APEv2 256 byte cuối `fma-013`. So sánh từng byte các khối này và toàn bộ `format.tags` của FFprobe trước khi thay tệp. Thông tin kỹ thuật về bộ mã hóa và bảng chỉ mục tua trong khung đầu do FFmpeg tạo lại.

## Giải mã, thời lượng và phát trong game

Cả 12 tệp có một luồng MP3 stereo 192.000 bit/s. Giữ tần số lấy mẫu 48 kHz của `fma-008` và 44,1 kHz của 11 bài còn lại. Giải mã toàn bộ từng cặp tệp trước và sau bằng `ffmpeg -nostdin -v error -xerror -i "$file" -map 0:a:0 -f s16le -`. Chia số byte PCM cho 4 để đếm mẫu trên mỗi kênh. **12/12 cặp có cùng số mẫu**, không có lỗi giải mã. Nén MP3 có hao hụt chất lượng.

FFprobe tính cả phần đệm của khung MP3 nên độ dài báo cáo thay đổi tối đa 0,026145 giây. Chromium trả thời lượng sau khi bỏ đệm, lệch tối đa 0,045417 giây so với giá trị đã làm tròn trong playlist gốc. Cột cuối ghi thời điểm đầu phát sau khi tua và lần đọc tiếp theo.

| ID | Byte trước | Byte sau | Mẫu/kênh trước và sau | Chromium (giây) | Sau khi tua (giây) |
|---|---:|---:|---:|---:|---:|
| `fma-001` | 6.883.787 | 4.131.525 | 7.589.376 | 172,095 | 17,319 → 17,688 |
| `fma-002` | 6.913.151 | 4.149.186 | 7.621.632 | 172,826 | 17,361 → 17,737 |
| `fma-003` | 5.040.586 | 3.024.351 | 5.554.527 | 125,953 | 12,669 → 13,018 |
| `fma-004` | 5.442.980 | 3.267.084 | 6.000.768 | 136,072 | 13,670 → 14,032 |
| `fma-005` | 12.018.416 | 7.212.302 | 13.250.304 | 300,460 | 30,102 → 30,460 |
| `fma-007` | 6.433.543 | 3.861.422 | 7.092.864 | 160,836 | 16,161 → 16,530 |
| `fma-008` | 11.210.880 | 6.727.680 | 13.453.056 | 280,272 | 28,082 → 28,421 |
| `fma-010` | 9.566.040 | 5.740.877 | 10.546.560 | 239,151 | 23,970 → 24,338 |
| `fma-011` | 8.750.082 | 5.251.345 | 9.646.848 | 218,749 | 21,952 → 22,332 |
| `fma-012` | 4.394.717 | 2.637.198 | 4.841.015 | 109,774 | 11,052 → 11,412 |
| `fma-013` | 8.013.765 | 4.808.854 | 8.830.821 | 200,245 | 20,070 → 20,417 |
| `fma-014` | 7.316.813 | 4.390.263 | 8.064.000 | 182,857 | 18,361 → 18,730 |

## QA giới hạn trong 12 tệp đã nén

Phiên `mp3117d`, lượt `9MtXFx` · T1/P0 · Chromium 156 trên Cloud, Mesa llvmpipe. Kiểm tra tĩnh và build đạt. Một ca Playwright đạt trong 58,95 giây, tổng thời gian lệnh 65,72 giây. Mở radio trên bản dựng với playlist thật. Phát và tua mỗi bài bằng thanh Tua, xác nhận thời gian tiếp tục tăng, đúng tệp và không có lỗi phát. Từ *Peace*, chuyển sang *Lovebug* bằng Bài sau rồi quay lại bằng Bài trước. Chọn các bài còn lại trực tiếp trong danh sách. Trình duyệt chỉ yêu cầu đúng 12 MP3 đã nén.

Chỉ chạy targeted theo yêu cầu. Không chạy full suite, full E2E, changed, final, delta hay benchmark. Đủ điều kiện review trong phạm vi đã giao. Release vẫn PARTIAL. Chưa kiểm âm thanh qua loa thiết bị thật hoặc Vercel.

<details>
<summary>Tái hiện ca phát nhạc trên bản dựng</summary>

Nối tạm đoạn TypeScript sau vào [lakeside.spec.ts](../../../tests/browser/lakeside.spec.ts) để dùng lại các hàm mở radio. Đã gỡ đoạn này sau lượt kiểm.

```sh
npm run test:targeted -- --session mp3117d --workers 1 --suite tests/browser/lakeside.spec.ts --name "11.7D compressed MP3" --reason "Play, seek, check duration and switch only the twelve MP3s converted from 320 to 192 kbps"
```

```ts
test('11.7D compressed MP3 playback, duration, seeking and switching',async({page})=>{
  test.setTimeout(270000)
  const {readFileSync}=await import('node:fs')
  const tracks:{id:string;title:string;src:string;duration:number}[]=JSON.parse(
    readFileSync(fileURLToPath(new URL('../../public/music/playlist.json',import.meta.url)),'utf8'))
  const changed=tracks.filter(t=>[1,2,3,4,5,7,8,10,11,12,13,14].includes(Number(t.id.slice(-3))))
  expect(changed).toHaveLength(12)
  const requests=new Set<string>()
  page.on('request',r=>{
    const url=new URL(r.url())
    if(url.pathname.endsWith('.mp3')) requests.add(url.pathname)
  })
  const errors=await windowSeat(page,'V5')
  await aim(page,radioPosition.x,radioPosition.z,radioPosition.base+.21)
  await expect(page.locator('.feedback')).toContainText('Mở · Radio ven hồ')
  await page.keyboard.press('e')
  const panel=page.locator('dialog.radio')
  const seek=panel.getByRole('slider',{name:'Tua'})
  const read=()=>page.evaluate(()=>{
    const el=(window as unknown as Probe).streams[0]?.mediaElement
    return {src:el?.getAttribute('src'),at:el?.currentTime,paused:el?.paused,seeking:el?.seeking,
      duration:el?.duration,error:el?.error?.code}
  })
  const playing=async(t:typeof tracks[number])=>{
    await expect(panel.locator('[aria-current=true]')).toContainText(t.title)
    await expect.poll(async()=>{
      const m=await read()
      return m.src===t.src && !m.paused && !m.seeking && m.at!==undefined && m.at>.1
    },{timeout:20000}).toBe(true)
    const m=await read()
    expect(m.error).toBeUndefined()
    expect(Math.abs(m.duration!-t.duration)).toBeLessThan(.06)
    return m.duration!
  }
  await hitButton(page,'Phát')
  for(const [idx,t] of changed.entries()){
    if(idx===1) await hitButton(page,'Bài sau')
    if(idx>1) await panel.locator('.tracks button').nth(tracks.indexOf(t)).click()
    const duration=await playing(t)
    await expect(seek).toBeEnabled()
    await seek.press('Home')
    await seek.press('PageUp')
    await expect.poll(async()=>{
      const m=await read()
      return m.src===t.src && !m.seeking && !m.paused && m.at!>duration*.09 && m.at!<duration*.2
    },{timeout:12000}).toBe(true)
    const target=(await read()).at!
    await expect.poll(async()=>(await read()).at).toBeGreaterThan(target+.12)
    const after=await read()
    expect(after.error).toBeUndefined()
    console.log('PLAY/SEEK',t.id,duration,'s',target,'->',after.at)
    if(idx===1){
      await hitButton(page,'Bài trước')
      await playing(changed[0]!)
      console.log('Next/previous OK')
    }
  }
  await hitButton(page,'Tạm dừng')
  expect((await read()).paused).toBe(true)
  expect([...requests]).toEqual(changed.map(t=>t.src))
  expect(errors).toEqual([])
})
```

</details>

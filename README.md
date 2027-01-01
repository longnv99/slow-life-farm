# Slow Life — Lakeside Farm Retreat

**[Play in your browser](https://slow-life-farm-brown.vercel.app/)** · [First release · v1.0.0](docs/releases/v1.0.0.md) · [Controls](#controls) · [Back up your farm](#back-up-your-farm) · [Run locally](#run-locally)

[![Slow Life’s opening menu, looking across the fishing pier toward the lakeside cabin](docs/images/slow-life.webp)](https://slow-life-farm-brown.vercel.app/)

A little farm. A quiet lake. A slower life.

Slow Life is a first-person farming game inspired by Đà Lạt, Vietnam. Spend a morning tending your garden, cast a line from the pier, or sit by the cabin window with tea and the radio. **Farm time stops when you leave.** Your crops and animals will be as you left them.

## Your first morning

Choose **New game** to wake up in the cabin. On a phone, turn the screen sideways. The game pauses in portrait and keeps your place until you turn it back.

1. **Step onto the porch.** Face the door and press **E** or tap the hand. Turn right for the vegetable garden. You start with 24 plots, three hens and 100 coins.
2. **Plant a row.** Till a plot with the hoe (**2**), select and plant a seed (**3**), then water the soil (**4**). Come back with the basket (**5**) when the crop is ripe.
3. **Follow the path past the garden.** Top up the hens’ grain and water, pet them and look for eggs in the straw. Later you can raise ducks, goats, sheep and cows.
4. **Take your harvest to the striped stall.** It’s on the left as you walk from the porch toward the lake. Sell from your bag, try a new crop or save up for the greenhouse.

Press **F1** to reopen the guide. **Pause → Settings → General** lets you change farm speed, turn on tool hints or enable fishing assistance.

## By the lake

- **Go fishing.** Take the rod (**6**) to the pier. Hold the action button to aim, release to cast and press again when the float dips. Reel in while the line is slack and ease off when the fish pulls. Keep your catch or release it. The journal records both.
- **Make yourself at home.** Cook with what you grow, decorate the cabin and follow your discoveries in the journal. Sit on the window bench to open the 14-track Lakeside radio (**1**), sip tea (**2**) or stand up (**E**).
- **Watch the weather.** The sky follows Đà Lạt by default. Choose local weather in **Settings → General → Weather & time** to share coordinates rounded to 0.1° with [Open-Meteo](https://open-meteo.com/). If the service is unavailable, the game can use cached weather or a simulation.

On the title screen, tap the music note to hear *The Last Tram*. Open the handwritten signature to read a letter to Zuly. The globe switches the game and the letter between 11 languages.

<details>
<summary>Supported languages</summary>

Vietnamese, English, Thai, Japanese, Korean, Simplified Chinese, Indonesian, Spanish, Brazilian Portuguese, French and German.

</details>

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk, run, jump | **WASD**, **Shift**, **Space** | Left stick, run and jump buttons |
| Look around | Drag the mouse | Swipe on open space |
| Interact or use a tool | **E** or left click | Tap the hand or action button |
| Choose a tool | **1–6** | Tap a toolbar slot |
| Cancel | **X** | Tap **×** |
| Bag and journal | **I** and **Tab** | Bag and book icons |
| Hide or show the interface | **H** | Eye icon |
| Pause | **Esc** | Pause button |

To look around without holding a mouse button, select **Settings → Controls → Mouse look → Free look** and click the scene. Press **Esc** to release the pointer. You can also remap keys, adjust sensitivity and swap the touch controls for left-handed play.

## Back up your farm

**Optional Cloud Save on the live site.** On the device with your farm, open **Game mode → Link farm → Create link code**. In the Home Screen app choose **Enter link code** in the same menu. Use the code once within ten minutes and keep it private. On desktop, use the General settings tab. Only farm progress syncs. Photos and settings stay local.

Wait for **Synced** before switching devices. Return to the main menu to receive updates. If you played offline on both devices, compare the farms before confirming which one to keep. The other copy is available under **Save & restore → Sync backup** on that device. Keep an independent backup in case you lose all linked devices.

No account is required. Your browser saves the farm in IndexedDB for the current site and browser profile. Open one game tab at a time. **Export a backup before clearing site data, switching devices or moving between the live game and a local copy.**

1. Open **Pause → Save & restore → Save now** and wait for **Farm saved.**
2. Choose **Export save**. Keep the JSON file somewhere outside the browser.
3. On the destination, open **Save & restore → Import save**. Check the time and coin balance before choosing **Confirm replacement**. Reload and select **Continue**.

Importing replaces the destination farm. Export that farm first if you want to keep it. Device settings stay on the device. For recovery, the game keeps a previous save and a separate backup from before the last replacement.

## Run locally

Use Node.js 22.13+ and npm 11. The browser needs WebGL 2 and permission to use local storage.

```sh
git clone https://github.com/longnv99/slow-life-farm.git
cd slow-life-farm
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production build, run the following from the project directory.

```sh
npm run typecheck
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/). Serve the entire `dist/` directory over HTTP. Switching between localhost and 127.0.0.1, changing ports or switching protocols gives you a separate save.

## Release and project notes

**v1.0.0** is the first web release. Testing focused on the changed inventory display and launching the game in Chromium. Physical Android and iOS devices, hardware performance and long sessions still need verification. See [known issues](docs/KNOWN_ISSUES.md) for details.

Built with TypeScript, React, Three.js, React Three Fiber and Vite. The game runs in the browser without a game server.

- [Detailed player guide in Vietnamese](docs/PLAYING.vi.md) · [Game design](docs/GAME_DESIGN.md) · [Technical notes](docs/TECHNICAL.md)
- [Roadmap](docs/ROADMAP.md) · [Progress](docs/PROGRESS.md) · [Project handover](PROJECT_HANDOVER.md) · [Development instructions](AGENTS.md)
- [Testing strategy](docs/TEST_STRATEGY.md) · [Quality assurance](docs/QUALITY_ASSURANCE.md) · [Performance budget](docs/PERFORMANCE_BUDGET.md)
- [GitHub releases](https://github.com/longnv99/slow-life-farm/releases) · [Credits](public/credits.txt) · [Asset sources](docs/ASSET_MANIFEST.md) · [Radio track credits](docs/evidence/11.7d/music.md)

## License

Created by **Long Nguyen (Snoopy)**. You can study, fork, modify and share the original code for non-commercial purposes. You can also release a free, non-commercial game without publishing the source of your independent contributions.

**If your game or interactive app reuses protected code from Slow Life, include this acknowledgment in its in-game Credits before sharing or hosting it.**

```text
Based on Slow Life – Lakeside Farm Retreat
Original project by Long Nguyen (Snoopy)
https://github.com/longnv99/slow-life-farm
```

Make the credit easy to find and read. A README or store listing alone is insufficient. Keep the copyright notice and license with distributed copies and identify modifications. Sales, ads, paid features and other commercial uses require prior written permission from the project owner.

| Material | Terms |
|---|---|
| Original project code | [Slow Life Non-Commercial License v1.0](LICENSE) |
| [Listed original assets](docs/ASSET_MANIFEST.md#cc-by-nc-40) | [CC BY-NC 4.0 and attribution guidance](ASSET_LICENSE.md) |
| Libraries, fonts, Radio tracks and other third-party materials | [Third-party notices](THIRD_PARTY_NOTICES.md) and [credits](public/credits.txt) |
| Branding and project identity | Rights reserved. Truthful attribution is permitted. |

© 2026 Long Nguyen (Snoopy). All rights reserved except as expressly licensed.

*A little world for Zuly — Snoopy*

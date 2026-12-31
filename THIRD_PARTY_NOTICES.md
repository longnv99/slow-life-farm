# Third-party notices

The [Slow Life Non-Commercial License](LICENSE) applies to original project code. Each third-party component retains its own terms, including any permission for commercial use. The project claims no ownership of third-party materials.

## Software

The [distributed credits](public/credits.txt) contain the full notices for all 18 non-development entries in the [lockfile](package-lock.json), including type packages, and for Earcut embedded in Three.js. Retain the applicable notices with copies of the software.

| Components | License |
|---|---|
| React, React DOM, Scheduler, use-sync-external-store | MIT |
| Three.js, [React Three Fiber 9.8.2](https://github.com/pmndrs/react-three-fiber/blob/v9.8.2/LICENSE), react-use-measure, its-fine, suspend-react, Zustand | MIT |
| @babel/runtime, @types/react, @types/react-reconciler, @types/webxr, base64-js, buffer, csstype | MIT |
| ieee754 | BSD-3-Clause |
| [Mapbox Earcut 3.0.2](https://github.com/mapbox/earcut/blob/v3.0.2/LICENSE) included in Three.js 0.187.0 | ISC |

React Three Fiber includes React reconciler code covered by the React MIT notice. Development dependencies have their own terms listed in the lockfile. Check the corresponding package licenses if distributing those tools.

## Fonts

The game includes [Mali](public/mali.txt), [Lobster Two](public/Lobster-Two.txt), [Caveat](public/caveat.txt), [Jua](public/jua.txt), [Zen Maru Gothic](public/zen-maru-gothic.txt) and [ZCOOL KuaiLe](public/zcool-kuaile.txt) under the SIL Open Font License 1.1. The project subsets the last three families for the game. Keep the linked copyright and license files with the fonts.

Design prototypes also use Nunito, Fraunces, Lora and Be Vietnam Pro. Their notices accompany the [concept fonts](docs/evidence/10.1/concepts/shared/fonts/) and [Soft Glass fonts](docs/evidence/10.1/soft-glass/assets/fonts/).

## Radio

HoliznaCC0, Zane Little, oji, Bob A. Feldman and Soft and Furious published the 14 [playlist recordings](public/music/playlist.json) on Free Music Archive under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The [asset manifest](docs/ASSET_MANIFEST.md#radio-sources) links each track to its source and documents the audio conversions. The game uses separate cover illustrations. The recordings' CC0 designation does not cover those illustrations.

## The Last Tram

The menu composition and the recorded instrument samples have separate rights. The arrangement uses the following sources.

- Piano samples from [Salamander Grand Piano v3](https://rytmenpinne.wordpress.com/sounds-and-such/salamander-grandpiano/) by Alexander Holm. The project retains the [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) credit and adjusted timbre, level and reverb in the mix.
- Vibraphone from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL) by Versilian Studios, CC0.
- Upright bass from [SneakyBass](https://github.com/sfzinstruments/karoryfer.sneakybass/blob/master/LICENSE) by Karoryfer, CC0.

The sample licenses do not grant permission to reuse the complete menu track.

## Weather

The game selects and transforms [Open-Meteo forecast data](https://open-meteo.com/en/docs) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [API service terms](https://open-meteo.com/en/terms) separately restrict use of the free endpoint to non-commercial purposes and impose usage limits.

## Reference materials and supplied assets

The [Astra source record](.agents/skills/gpt-6-3-astra-cases/SOURCE.md) identifies the upstream list text and scripts as CC0. Linked works, posts, images and videos remain subject to their authors' rights.

The [asset manifest](docs/ASSET_MANIFEST.md) documents supplied materials such as the camera, album and Mobile V3.3 A icons. Their inclusion in this repository does not grant independent redistribution rights. Consult the [asset license](ASSET_LICENSE.md) before reusing any artwork.

## Maintaining the credits

The game serves [public/credits.txt](public/credits.txt) through its Credits link. Keep its copy of [LICENSE](LICENSE) in sync with the root file. The old `docs/evidence/12A/package.mjs --notices` command reproduces an earlier release and would overwrite the current credits.

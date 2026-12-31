# Squirrel Golf — Acorn Air 3D

Three holes. Six golfers. One acorn air classic, rebuilt for the browser and native Android in 3D.

- **Website:** <https://games.white-rabbit.com.au/squirrel-golf/>
- **Play in your browser:** <https://games.white-rabbit.com.au/squirrel-golf/play/>
- **Google Play package:** `whiterabbit.squirrelgolf` (Play title: Squirrel Golf — internal testing 0.2.3 (5); production 0.2.2 (4))
- **Version:** 0.2.3 (version code 5) · Android 8.0+ · targetSdk 36 · OpenGL ES 3 · portrait
- **Games privacy & terms:** <https://games.white-rabbit.com.au/privacy/> · <https://games.white-rabbit.com.au/terms/>

## Illustrated golfers

All six players now use painted sprites over the 3D course. The three drawings per player cover address, wind-up and finish. A putt uses a short movement of the address drawing. Drag the preview to see the poses. The club and player are painted together, so changes between drawings are discrete.

The two 1254 × 1254 transparent PNGs in app/src/main/assets are shared by the Android renderer and the standalone web build. Each cell is 410 × 418 with a little unused space on the right. Rows in crew0 are Rusty, Ace and Nutworth. Rows in crew1 are Tank, Pip and Willow. Keep the bin files for course geometry. The web build embeds the art directly. Run bash web/source/build.sh from the project root to regenerate the HTML.

## What is in this repository

| Path | What it is |
|---|---|
| `app/` | Native Android 0.2.3 game in portrait (Java, GLSurfaceView, OpenGL ES 3, Canvas controls, MediaPlayer, SoundPool). Application ID `whiterabbit.squirrelgolf`, namespace `au.com.whiterabbit.acornair`. |
| `web/Acorn-Air-3D.html` | Standalone browser edition — one self-contained HTML file, no server needed. |
| `web/source/` | Source for the browser edition (`course.js`, `main.js`, `page.html`, `build.sh`, `check.mjs`, `play.py`, Nunito + OFL). |
| `voice/` | Voice scripts and casting metadata. Recordings are separate. |
| `tests/` | Pure-Java tests (`Checks`: voice allowlist/import, penalties, spin; `Play`: all 18 golfer/hole combinations; `PortraitCheck`: framing/mesh-fit across 11 portrait aspect ratios). |
| `tools/` | Optional desktop authoring helpers (`mesh-source/`, `rebuild-meshes.cjs`) and the voice metadata copies used by the Android module. |
| `assets/` | Play icon, feature graphic and 7 × 1920×1080 screenshots. |

This release includes the 0.2.3 illustrated golfer sprite sheets (`crew0.png`, `crew1.png`) and keeps the application ID and environment-based signing setup. No signing keys are bundled. Recorded WAVs in `app/src/main/assets/voices/` are gitignored and kept locally for Android builds (the existing 245-clip pack); the browser edition embeds the same existing 245 recorded clips via `web/source/voice-data.js`.

## The game

- **Holes:** Barron Bend (par 4), Croc Creek (par 3), Cane Train (par 5).
- **Golfers and voices:**

| Golfer | Role | Perk | Base voice |
|---|---|---|---|
| ACE | Big Hitter | 20% more drive. Time it carefully. | male |
| NUTWORTH | The Professor | Precise shots and slower timing. | male |
| TANK | Powerhouse | Power out of sand and rough. | male |
| PIP | Trickster | Extra curl for shaping shots. | female |
| WILLOW | Putting Ace | Gentle drives and longer putts. | female |
| RUSTY | Bush Explorer | 45% less wind. Stronger recoveries. | male |

- **Play:** pick a golfer and drag to preview the three poses; press Play, slide to aim, change club with −/+, cycle Spin through nine options, drag down for power, release and tap with the marker centred. Putts launch on release.
- The Sound menu controls effects, voices and banter. The selected golfer, preferences and best round are stored locally. The current round lives in memory.
- **Offline:** the Android manifest requests no network permission. `usesCleartextTraffic=false`, backup disabled.

## Browser edition

Open `web/Acorn-Air-3D.html` in a WebGL 2 browser, or play it at <https://games.white-rabbit.com.au/squirrel-golf/play/>. This edition uses the six-golfer browser source with the same 18 illustrated poses as the Android game and embeds the existing recorded voice pack for all six golfers — RUSTY, ACE and NUTWORTH in ElevenLabs voices; TANK, PIP and WILLOW in Kokoro voices (245 clips). In-game commentary and selection intros use those recorded clips; browser speech is only a fallback for a guide line without a clip. Run `bash web/source/build.sh` to rebuild it (the generated `web/source/voice-data.js` holds the embedded clips); see `web/source/README.md` for the smoke tests.

## Voices

The original voice pack is a recording/casting list (245 suggested lines, 1,440 all-voices option); it contains no recordings by default. The Android app supports:

- importing a WAV ZIP via **Sound → Import WAV ZIP** (folders such as `rusty/intro_rusty.wav`, `pip/game_018.wav`; up to 8 MB per file), or
- putting WAVs in `app/src/main/assets/voices/` before building — they are bundled in the APK and played via `AssetFileDescriptor` (WAVs are stored uncompressed).

Imported files take precedence; bundled assets are used when no imported file exists; partial packs work; missing clips fall back to captions. The app never substitutes a system voice.





**Downloadable packs:**

- 245-clip suggested pack with RUSTY, ACE and NUTWORTH in ElevenLabs voices and the other three golfers from Kokoro (27 MB): <https://games.white-rabbit.com.au/squirrel-golf/voices/Acorn-Air-Voice-Pack-0.2.0-Suggested-RUSTY-ACE-NUTWORTH-ElevenLabs.zip>
- RUSTY-only ElevenLabs partial pack — 44 clips (4.5 MB): <https://games.white-rabbit.com.au/squirrel-golf/voices/Acorn-Air-Voice-Pack-RUSTY-ElevenLabs-0.2.0.zip>
- ACE-only ElevenLabs partial pack — 34 clips (3.9 MB): <https://games.white-rabbit.com.au/squirrel-golf/voices/Acorn-Air-Voice-Pack-ACE-ElevenLabs-0.2.0.zip>
- NUTWORTH-only ElevenLabs partial pack — 39 clips (4.8 MB): <https://games.white-rabbit.com.au/squirrel-golf/voices/Acorn-Air-Voice-Pack-NUTWORTH-ElevenLabs-0.2.0.zip>
- Audition ZIP (3.3 MB): <https://games.white-rabbit.com.au/squirrel-golf/voices/Acorn-Air-Voice-Audition-0.2.0.zip>
- All-Kokoro 245-clip suggested WAV pack (27 MB): <https://games.white-rabbit.com.au/squirrel-golf/voices/Acorn-Air-Voice-Pack-0.2.0-Kokoro-Suggested.zip>
- Casting notes: <https://games.white-rabbit.com.au/squirrel-golf/voices/casting-notes.txt>

The 245-clip pack follows the suggested list (each line assigned to one golfer). For every golfer to be able to say every shared line, use the 1,440-clip `all-voices.jsonl` list; the casting map makes that a larger export.

## Build

Requirements: JDK 17+ (JDK 21 works), Android SDK Platform 36, Build Tools 36.0.0. Gradle wrapper 8.13 is included.

```bash
export ANDROID_HOME=/path/to/android-sdk
./gradlew :app:assembleDebug :app:lintDebug
bash tests/run.sh
```

The debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

Release signing reads environment variables so no key material is stored in the repo:

```bash
SQ_KEYSTORE=/path/to/upload.jks \
SQ_KS_ALIAS=key0 \
SQ_KS_PASS="$(cat /path/to/keystore-password)" \
./gradlew :app:bundleRelease
```

The AAB is written under `app/build/outputs/bundle/release/`.

### GitHub Actions

`.github/workflows/debug.yml` is a manual workflow that runs `bash tests/run.sh`, builds and lints the debug APK, and uploads `Squirrel-Golf-debug` as an artifact.

## Play listing assets

- **App icon (512×512):** `assets/play-icon-512.png`
- **Feature graphic (1024×500):** `assets/play-feature-graphic-1024x500.png`
- **Screenshots (7 × 1920×1080):** `assets/screenshots/`

## Credits and asset notes

- Mesh/browser code is derived from the project's three.js-based authoring sources; see `app/src/main/assets/three-license.txt` and `web/source/`.
- **Nunito** is used under the SIL Open Font License; see `app/src/main/assets/OFL.txt`.
- Only the two golf effects ship as Android audio resources. Music/clubhouse support was removed in 0.2.2; the build rejects any old private clubhouse resource. The existing 245-clip voice pack is kept in `app/src/main/assets/voices/` for Android builds and embedded in the web edition for all six golfers; no new synthetic voices from the 0.2.3 update archive are used.
- Voice lines are the project's own script content. Synthetic demo audio uses the open-source Kokoro-82M voice model; verify the model/voice pack licence before commercial redistribution, or replace with human recordings.


## Test status

- `bash tests/run.sh`: PASS — voice allowlist/ZIP import, penalties, spin, all 18 golfer/hole simulations and `PortraitCheck` framing/mesh-fit checks across 11 portrait sizes.
- `node web/source/smoke.cjs 360 800` and `node web/source/smoke.cjs`: PASS — illustrated poses, selector, portrait projections, physics/spin, 54 guide lines, audience filters, recorded-voice preference, 245 embedded clips and intro lookups.
- `./gradlew :app:assembleRelease :app:bundleRelease :app:lintRelease` with the White Rabbit upload key: BUILD SUCCESSFUL for 0.2.3 (versionCode 5): portrait, targetSdk 36, 2 crew sprite sheets, 245 bundled voice WAVs, no `clubhouse`/MP3 resource in APK or AAB; signed with upload cert `b46d37be7376d7d9d4cfbfaf70839be5cb353ab248d612f0bfca60050d4a6f94`.
- **Public release artifacts (v0.2.3, existing voices only):** APK SHA-256 `6e1a779a1d767beebc79e7fc33cff581f841f48e77070af1b80d02648181e882`; AAB SHA-256 `446e48dac442c58ac61b60ab81244a49935ffa16b960aa443ed7dfc1e6b80ce7`; web HTML SHA-256 `31ae388effc841bfec83edb385fa64743facfc85ee632d092da43d4aa3952381` (15.7 MB, 245 recorded clips embedded for all six golfers).
- **Google Play:** 0.2.3 (5) uploaded and `completed` on the `internal` track; production currently has 0.2.2 (4) completed.
- **S24 install:** 0.2.3 (5) sideload pending — S24 ADB endpoint was closed at build time; 0.2.2 (4) was installed and verified earlier. Android 0.2.3 keeps the existing bundled 245 voices and adds illustrated golfers.

## Portrait verification

Run `bash tests/run.sh` with JDK 17 or newer. The tests cover the water penalty, ZIP import, spin, 18 simulated golfer and hole combinations, plus legacy mesh bounds at 11 portrait sizes on level ground. The browser checks use a simulated renderer. The 0.2.3 build has been compiled and signed; its phone install is pending the S24 ADB port being reopened.

On a device, check cutouts and gesture navigation, preview swing poses, use Overview, start a pull near the lower controls, putt, inspect the scorecard, import voices and background the game. Check a fresh build for shot effects and silence between voice clips.

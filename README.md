# Squirrel Golf — Acorn Air 3D

Three holes. Six golfers. One acorn air classic, rebuilt for the browser and native Android in 3D.

- **Website:** <https://games.white-rabbit.com.au/squirrel-golf/>
- **Play in your browser:** <https://games.white-rabbit.com.au/squirrel-golf/play/>
- **Google Play package:** `whiterabbit.squirrelgolf` (Play title: Squirrel Golf — internal testing currently has 0.2.0 (2); public store listing in preparation)
- **Version:** 0.2.1 (version code 3) source / local S24 test build · Android 8.0+ · targetSdk 36 · OpenGL ES 3 · portrait
- **Games privacy & terms:** <https://games.white-rabbit.com.au/privacy/> · <https://games.white-rabbit.com.au/terms/>

## What is in this repository

| Path | What it is |
|---|---|
| `app/` | Native Android 0.2.1 game in portrait (Java, GLSurfaceView, OpenGL ES 3, Canvas controls, MediaPlayer, SoundPool). Application ID `whiterabbit.squirrelgolf`, namespace `au.com.whiterabbit.acornair`. |
| `web/Acorn-Air-3D.html` | Standalone browser edition — one self-contained HTML file, no server needed. |
| `web/source/` | Source for the browser edition (`course.js`, `main.js`, `page.html`, `build.sh`, `check.mjs`, `play.py`, Nunito + OFL). |
| `voice/` | Voice recording list, casting map, trigger/source indexes and synthetic demo audio (`voice/audition/`). See `voice/README-KOKORO.txt`. |
| `tests/` | Pure-Java logic tests (`Checks` covers voice allowlist/import, penalties and spin; `Play` simulates all 18 golfer/hole combinations). |
| `tools/` | Optional desktop authoring helpers (`mesh-source/`, `rebuild-meshes.cjs`) and the voice metadata copies used by the Android module. |
| `assets/` | App icon / promotional art (`Acorn-Air.png`). |

The previous 0.1.0 WebView prototype remains in git history; this tree is the 0.2.1 native rewrite (portrait, bundled-voice support).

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

- **Play:** pick a golfer and drag to turn the model; press Play, slide to aim, change club with −/+, cycle Spin through nine options, drag down for power, release and tap with the marker centred. Putts launch on release.
- **Persistent locally:** golfer selection, music/effects/voice settings, banter audience mode and best round. Music/effects/voice toggles and the voice-pack importer are in **Sound & voices**. An unfinished round is memory-only.
- **Offline:** the Android manifest requests no network permission. `usesCleartextTraffic=false`, backup disabled.

## Browser edition

Open `web/Acorn-Air-3D.html` directly in a modern browser, or play it at <https://games.white-rabbit.com.au/squirrel-golf/play/>. It needs no internet and stores the best round in browser local storage. RUSTY, ACE and NUTWORTH’s ElevenLabs voice clips are embedded for their intros and in-game lines; the other golfers use browser speech. To edit it, see `web/source/README.md` (`npm install`, edit `course.js`/`main.js`, then `bash build.sh`; `node check.mjs` simulates rounds; `play.py` uses Python Playwright).

## Voices

The original voice pack is a recording/casting list (245 suggested lines, 1,440 all-voices option); it contains no recordings by default. The Android app supports:

- importing a WAV ZIP via **Sound & voices → Import WAV ZIP** (folders such as `rusty/intro_rusty.wav`, `pip/game_018.wav`; up to 8 MB per file), or
- putting WAVs in `app/src/main/assets/voices/` before building — they are bundled in the APK and played via `AssetFileDescriptor` (WAVs are stored uncompressed).

Imported files take precedence; bundled assets are used when no imported file exists; partial packs work; missing clips fall back to captions. The app never substitutes a system voice. The local 0.2.1 (3) S24 test build bundles the 245-clip mixed suggested pack (RUSTY, ACE and NUTWORTH in ElevenLabs voices; TANK, PIP and WILLOW from Kokoro). Voice assets are gitignored and not committed to this public repository.

**Synthetic demo voices in this repo:** `voice/audition/` contains 14 WAV clips — generic male/female squirrel announcers plus one intro and one live line for each of the six golfers, in raw and +8% pitch-shifted "squirrel-tinted" variants. They were generated locally with the open-source **Kokoro-82M** model (no cloud TTS). Casting and speeds are in `voice/voice-map-kokoro.csv` and `voice/README-KOKORO.txt`.

**RUSTY — ElevenLabs voice:** `voice/rusty-elevenlabs/rusty/` contains all 44 RUSTY lines voiced with the ElevenLabs “Jarnathan — Confident and Versatile” voice, split from the supplied MP3 recording to 24 kHz 16-bit mono WAV. Details: `voice/RUSTY-ELEVENLABS.txt`, `voice/voice-map-rusty-elevenlabs.csv`.

**ACE — ElevenLabs voice:** `voice/ace-elevenlabs/ace/` contains all 34 ACE lines voiced with the ElevenLabs “Adam — American, Dark and Tough” voice, split from the supplied MP3 recording to 24 kHz 16-bit mono WAV. Details: `voice/ACE-ELEVENLABS.txt`, `voice/voice-map-ace-elevenlabs.csv`.

**NUTWORTH — ElevenLabs voice:** `voice/nutworth-elevenlabs/nutworth/` contains all 39 NUTWORTH lines voiced with the ElevenLabs “Spuds Oxley — Grandpa” voice, split from the supplied MP3 recording to 24 kHz 16-bit mono WAV. Details: `voice/NUTWORTH-ELEVENLABS.txt`, `voice/voice-map-nutworth-elevenlabs.csv`.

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
- **Screenshots (7 × 1920×1080):** `assets/screenshots/` — crew select (Rusty and Ace), Barron Bend, Croc Creek, Cane Train, voices/banter panel and course overview.

## Credits and asset notes

- Mesh/browser code is derived from the project's three.js-based authoring sources; see `app/src/main/assets/three-license.txt` and `web/source/`.
- **Nunito** is used under the SIL Open Font License; see `app/src/main/assets/OFL.txt`.
- **Music:** the original 0.2.0 archive included `res/raw/clubhouse.mp3`, tagged in its metadata as “You Sexy Thing (Acorn Air Clubhouse Edit)” by Hot Chocolate. That commercial track is **not** included in this repository or in the public/Play build. A private local S24 sideload build (0.2.1 (3), archived outside the repo) included the user-supplied track at the user's request for personal testing only; do not publish or distribute that APK until a licence is confirmed. The app handles a missing clubhouse track gracefully (sound effects and voices still work). To add music in a local build, supply an original, royalty-free or properly licensed track as `app/src/main/res/raw/clubhouse.mp3` locally; that path is gitignored.
- Voice lines are the project's own script content. Synthetic demo audio uses the open-source Kokoro-82M voice model; verify the model/voice pack licence before commercial redistribution, or replace with human recordings.

## Test status

- `bash tests/run.sh`: PASS — voice allowlist/ZIP import, penalties, spin, and all 18 golfer/hole simulations.
- `./gradlew :app:assembleRelease :app:bundleRelease :app:lintRelease` with the White Rabbit upload key: BUILD SUCCESSFUL for 0.2.1 (versionCode 3) public portrait build with 245 bundled voice WAVs; manifest `screenOrientation=portrait`, targetSdk 36, 245 voice assets, no `clubhouse`/MP3 resource in APK or AAB; signed with upload cert `b46d37be7376d7d9d4cfbfaf70839be5cb353ab248d612f0bfca60050d4a6f94`.
- **Public release artifacts (v0.2.1, voices, no music):** APK SHA-256 `aba709b769d6fbe404b33a5a2b425a5a009ba14b9f789a45af0bd233a5225e09`; AAB SHA-256 `aad0fed7b57a393bb6595c81ad04dc8b73bc0c89f1e1f0130d58406094bc5488`. Private S24 testing APK (with locally supplied music) is archived separately at `/root/squirrel-golf-releases/0.2.1-private-s24/` and is not published.
- **S24 (SM-S928B, Android 17) on-device check (2026-12-31):** installed 0.2.1 (3); portrait menu and gameplay captured; `dumpsys audio` showed music MediaPlayer started at 44.1 kHz and bundled voice MediaPlayer started at 24 kHz; no MediaPlayer/openFd errors. Private S24 build includes locally supplied music (not public/Play).
- **Google Play internal testing:** 0.2.0 (versionCode 2) uploaded and `completed` on the `internal` track (2026-12-31); bundle SHA-256 `18eb0edd6c65e8f743a69981841968b9928ae74dbd74a2b376fca9a90f04dcc7`. 0.2.1 has not been uploaded to Play; public production release is pending store listing assets, content declarations and review.
- Still to check: tutorial/card/settings overlays in portrait on more screen sizes, full round and resume-after-background, water penalty, and voice import.

SQUIRREL GOLF 3D — VOICE CASTING AND DEMO PACK

This folder contains the original recording list / casting metadata plus synthetic demo audio for the
six Squirrel Golf golfers and two generic squirrel announcer voices.

CHARACTER CASTING (Kokoro-82M local TTS)
  Voice key  Character   Base    Kokoro voice   Speed   Delivery
  squirrel_male   Generic announcer  male    bm_lewis   1.00    Generic male squirrel announcer (audition)
  squirrel_female Generic announcer  female  bf_alice   1.00    Generic female squirrel announcer (audition)
  rusty      RUSTY       male    bm_george  0.95    Laid-back bush humour; let the last word land.
  ace        ACE         male    am_liam    1.12    Confident, quick, competitive; a grin in the delivery.
  nutworth   NUTWORTH    male    bm_daniel  0.93    Measured, precise, dry; pause before the punchline.
  tank       TANK        male    am_onyx    0.90    Low, unhurried and blunt; keep it warm.
  pip        PIP         female  bf_lily    1.13    Bright and mischievous; quick bursts and a cheeky pause.
  willow     WILLOW      female  bf_emma    0.98    Warm and clear; relaxed pace with a wry smile.

Files here in the repository:
  voice/Acorn-Air-Voice-List.csv       original 245-line suggested recording list
  voice/all-voices.jsonl               original 1,440-clip option (239 shared lines + own intro per golfer)
  voice/all-triggers.csv               trigger index for the recordings
  voice/source-map.csv                 source line mapping
  voice/voice-map.csv                  original casting map (base_voice male/female, delivery)
  voice/voice-map-kokoro.csv           the voices and speeds used for this demo pack
  voice/audition/                      WAV audition clips (raw + +8% pitched squirrel-tinted variants)
  voice/audition/generic/              squirrel_male.wav, squirrel_female.wav
  voice/audition/characters/           one intro + one live line for each of the six golfers
  voice/audition/pitched/              the same 14 clips with +8% pitch / formant shift (duration preserved)

Downloadable packs (also linked from https://games.white-rabbit.com.au/squirrel-golf/):
  Acorn-Air-Voice-Audition-0.2.0.zip            3.3 MB — the 14 audition clips (raw + pitched)
  Acorn-Air-Voice-Pack-0.2.0-Kokoro-Suggested.zip   27 MB — 245 WAV clips, one per line in the suggested list
                                                    (each line assigned to one golfer as in Acorn-Air-Voice-List.csv)

AUDIO FORMAT
  RIFF WAV, 24 kHz, 16-bit PCM, mono. Generated locally with Kokoro-82M (no cloud TTS, no third-party
  recording used). The pack contains synthetic demo voices. Human or custom studio recordings can
  replace any clip by keeping the same relative filename.

HOW TO USE ON ANDROID
  Copy the ZIP to the phone, then in Squirrel Golf open Sound & voices → Import WAV ZIP. The importer
  accepts the character folders (rusty/, ace/, nutworth/, tank/, pip/, willow/), ignores unknown
  entries, replaces matching clips one at a time, and reports how many clips were installed.
  Partial packs work. Clips without a recording use captions. You can also place WAVs in
  app/src/main/assets/voices/ before building.

NOTE ON ALL-SPEAKING ROSTER
  The suggested list gives each character only their assigned lines. The native game also supports the
  all-voices list (1,440 clips: every character can say every shared line + own intro). That full pack is
  much larger; ask for it to be generated/exported if you want every golfer to voice every trigger.

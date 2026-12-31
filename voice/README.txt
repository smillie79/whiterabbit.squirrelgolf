ACORN AIR 3D   /   RECORDING LIST

Use only the text field as speech input. The file column suggests a relative WAV filename. No audio is included.

Choose one recording list
• suggested.jsonl and Acorn-Air-Voice-List.csv contain the same 245 lines, each assigned to one golfer. The six individual CSVs split this list by character.
• all-voices.jsonl gives each of the six golfers all 239 shared lines plus their own introduction. This produces 240 clips per golfer, 1,440 total. Use this option if the selected golfer should be able to say every shared line.
• all-triggers.csv indexes these recordings by trigger and character. Reuse a file when a line has several triggers.

Voice casting
Map voice_key to your own engine using voice-map.csv. PIP and WILLOW are provisionally cast with different female source voices. The base_voice field is a casting suggestion. Do not use pitch alone to select a speaker.

Trigger status
Live = existing game event. Fixed intro = existing character-specific introduction. Guide only = previously available for manual preview, with a proposed cue. New line • existing trigger = new wording for an existing game event. New trigger = suggested event that would require game logic. The ace event is a hole in one. ACE in the character column is the golfer.
Existing audience flags are retained. New material defaults to Mates pending review. This list does not change the game.

Coverage
source-map.csv maps 124 game sayings, six intros and all 135 supplied bullets to recording IDs. Typographic variants and repeated lines have been consolidated. The repeated handicap question in new_068 is a cue, so only the answer is spoken. The supplied full wording is in the source map.

# Acorn Air 3D • Clubhouse
Open Acorn-Air-3D.html in a WebGL 2 browser. The three holes, models, course, typeface and game scripts are embedded. No server or internet connection is required.

Each launch starts with Rusty highlighted. Use a portrait, quick swipe, or left and right arrows to change golfer. Drag slowly to preview swing poses. Confirm with Play, or press Escape to keep the current golfer. The name button on the course reopens the selector while aiming. Flight School follows selection on first use. Press ? to revisit it.

## Editing
Run bash build.sh with Python 3 to rebuild offline. The build uses the Three.js subset in three-core.js from the Crew build. The two PNG sheets are loaded from ../../app/src/main/assets during the build. The source files are clubhouse.html for selection, squirrels.js for character geometry and movement, main.js for the game, course.js for physics and page.html for the course interface. The bars are comparative ratings derived from the shot modifiers.

Run node smoke.cjs for selector and gameplay checks using a simulated DOM and renderer. This checks scene matrices and logic, without testing GPU output. The optional play.py round simulation requires Python Playwright and Chromium.

## Swing and spin edition
On the course each golfer faces the ball with feet along the aim line. Pull down to wind up. Release and tap to commit the timing. Ball flight begins when the club reaches the ball. Ace snaps through a high arc, Nutworth takes a measured stroke, Tank crouches into the drive, Pip flicks and hops, Willow sweeps smoothly and Rusty stays planted through a broad turn. Putt strokes stay short.

Choose spin above the club controls before pulling. Backspin adds lift and shortens rollout. Topspin lowers the flight and adds run. Draw curves left and fade curves right. Combine either with backspin or topspin. The dotted guide shows the predicted flight and the ring marks first landing. Wind is included in Nutworth's preview. Spin resets on each new lie and is disabled for putts. Replays store both spin components.

## Banter edition
Select Banter in the Clubhouse header to change captions or browse all 54 supplied lines. Return to the Clubhouse using the golfer's name when aiming. The mode is saved in local browser storage when available. Family is the default. The full reference guide includes all groups regardless of the caption setting.

The golfer reacts in text to selected course events, including water, lost balls, sand, tree contact, near misses and recoveries. Captions clear as you start aiming and avoid the last seven lines. The scorecard can include a closing line. Some additional short lines fill gaps for different audiences. The Off setting leaves shot feedback and tutorial prompts intact. Scenarios outside the three-hole game, including wagers and paid mulligans, are for reference only.

Edit banter.js to change the lines or event rules, then run bash build.sh and node smoke.cjs.

## Portrait checks

Run `node smoke.cjs 360 800` to check camera projections, the selector, stance, impact and voice requests with a simulated renderer. The build embeds the existing recorded voice pack via the generated `voice-data.js` (RUSTY, ACE and NUTWORTH ElevenLabs; TANK, PIP and WILLOW Kokoro; 245 clips), preferred for in-game commentary and intros; browser speech is only a fallback for text without a clip. Choose Off in Banter to disable automatic commentary.

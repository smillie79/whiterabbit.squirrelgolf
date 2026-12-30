# Acorn Air • Squirrel Golf 0.1.0

A standalone, offline arcade game with the Secret Squirrel crew. The package au.com.whiterabbit.acornair has its own local save. No messenger install or login needed.

## Play

Open Acorn-Air.html in a modern browser, or install the debug-signed Acorn-Air.apk on Android 8 or later with an up-to-date Android System WebView. With USB debugging authorised, run `adb -s SERIAL install -r Acorn-Air.apk` using the phone serial from `adb devices`. Launch Acorn Air and turn the phone sideways.

Pick your flyer under Crew. Drag anywhere towards the flag, aiming upwards. More distance means more power. Release to launch. Tap once in flight to slow down and drop. Wind bends the path and mushrooms bounce you. Water costs the stroke and returns you to the last safe spot. Try a short backwards shot if you overshoot.

Each acorn earns 40 points. Par earns 150, adjusted by 30 per stroke above or below par with a floor of 10 before acorns. Pause to save and exit. Leaving midair costs the shot. Browser storage depends on your browser settings.

## Build

Open Air in Android Studio with JDK 17 and Android SDK 36. Run ./gradlew :app:assembleDebug :app:lintDebug (gradlew.bat on Windows). The first build needs network access for Gradle and dependencies. Keep the same signing key for upgrades. This build uses a development key and is for testing. Use your own signing configuration for release.

The Android WebView loads app/src/main/assets/index.html locally. Edit physics.js for course layouts and game.js for controls and visuals. Run node verify.cjs to check reachability and braking, and python3 browser.py to regenerate the standalone HTML. Nunito includes its OFL notice in assets.

## Test notes

All nine holes reached the scorecard in Chromium via scripted pointer input with accelerated physics stepping. Debug APK built and signature verified. Lint had zero errors and four warnings covering target SDK, landscape preference, JavaScript and backup rules. Physical Android testing is pending. Check drag and brake on a phone, background and resume mid-flight, then reopen after a completed hole and verify saved progress.

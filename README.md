# Vibe Time

A production countdown timer with two windows: **Control** for the operator and **Display** for the confidence monitor.

## Features
- Countdown with hours/minutes/seconds input and 1–60 minute presets
- Live time changes while running or paused: −5, −1, +1, +5 minutes
- Toggle to the current time of day (the countdown keeps running underneath)
- Send a message to the display, with an optional flash
- Green → yellow in the last minute → red with a `+` when over time
- OSC control over UDP for Bitfocus Companion or any OSC sender (see below)
- Keyboard: `Space` start/pause · `R` reset · `C` clock · `←`/`→` ±1 min (`Shift` for ±5) · `⌘/Ctrl+Enter` send message

## Using it
Open Vibe Time and the display window opens with it. Drag the display to the confidence monitor and click it to go fullscreen. Closing the control window quits the app.

The apps aren't code-signed, so the first launch shows a warning:
- **Mac:** right-click the app → Open → Open.
- **Windows:** SmartScreen → More info → Run anyway.

Downloads are on the [Releases](../../releases) page.

## OSC control (Companion)
Vibe Time listens for OSC on UDP port **8000** by default. Turn it on/off or change the port in the **OSC Control** panel of the control window, which also shows this computer's IP and the last command received. Settings are saved between launches.

In Companion, add a **Generic OSC** connection pointing at the timer computer's IP and port, then make buttons that send:

| Address | Arguments | Does |
|---|---|---|
| `/vibetime/start` | | Start |
| `/vibetime/pause` | | Pause |
| `/vibetime/toggle` | | Start / pause |
| `/vibetime/reset` | | Reset to the set duration |
| `/vibetime/set` | seconds, or `h m s` | Set the duration |
| `/vibetime/preset` | minutes | Set the duration in minutes |
| `/vibetime/add` | minutes (e.g. `1`, `-1`, `5`) | Add or subtract time |
| `/vibetime/addseconds` | seconds | Add or subtract seconds |
| `/vibetime/clock` | optional `0`/`1` | Show the current time (no argument toggles) |
| `/vibetime/message` | text, optional flash `0`/`1` | Send a message to the display |
| `/vibetime/message/clear` | | Clear the message |
| `/vibetime/flash` | optional `0`/`1` | Message flash on/off (no argument toggles) |
| `/vibetime/display/open` | | Open the display window |

## Building
Requires Node.js 20+.

```sh
npm install
npm start            # run it
npm run dist:mac     # dist/Vibe-Time-<version>-mac.dmg (Apple Silicon + Intel)
npm run dist:win     # dist/Vibe-Time-Setup-<version>.exe and a portable .exe
```

To release a new version, bump `version` in `package.json` and the footer in `display.html`.

## Files
- `control.html`, `display.html`: the app itself; they also work opened directly in a browser
- `main.js`: the Electron wrapper that opens the windows and runs the OSC listener
- `osc.js`: OSC packet decoder; `preload.js`: passes OSC commands to the control window
- `build/icon.png`: the app icon

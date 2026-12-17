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

## Support
Vibe Time is free. If it helps your shows, you can buy me a coffee:

<a href="https://buymeacoffee.com/m2kb87"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="40"></a>

## OSC control (Companion)
Vibe Time listens for OSC on UDP port **8000** by default. Turn it on/off or change the port in the **OSC Control** panel of the control window, which also shows this computer's IP and the last command received. Settings are saved between launches.

In Companion, add a **Generic OSC** connection pointing at the timer computer's IP and port. On a button, add a press action from that connection, pick the **Action** type below, then fill in the **OSC Path** and **Value**. In the control window, **Last:** means a command worked and **Ignored:** means the path is misspelled.

### Transport
| Button | Action | OSC Path | Value |
|---|---|---|---|
| Start / Pause | Send message without arguments | `/vibetime/toggle` | — |
| Start only | Send message without arguments | `/vibetime/start` | — |
| Pause only | Send message without arguments | `/vibetime/pause` | — |
| Reset | Send message without arguments | `/vibetime/reset` | — |

### Set the time
Sets the countdown and leaves it paused, like the Set button.

| To set | Action | OSC Path | Value |
|---|---|---|---|
| **Minutes** | Send integer | `/vibetime/preset` | `10` → 10:00 |
| Minutes + half | Send float | `/vibetime/preset` | `2.5` → 2:30 |
| Seconds | Send integer | `/vibetime/set` | `90` → 1:30 |
| Hours, min, sec | Send message with multiple arguments | `/vibetime/set` | `0 12 30` → 12:30, `1 15 0` → 1:15:00 |

### Add or remove time
Works while running or paused. Use a minus sign to remove time.

| Button | Action | OSC Path | Value |
|---|---|---|---|
| +1 / −1 min | Send integer | `/vibetime/add` | `1` or `-1` |
| +5 / −5 min | Send integer | `/vibetime/add` | `5` or `-5` |
| +30 / −30 sec | Send integer | `/vibetime/addseconds` | `30` or `-30` |

### Display
| Button | Action | OSC Path | Value |
|---|---|---|---|
| Clock on/off | Send message without arguments | `/vibetime/clock` | — |
| Clock on | Send integer | `/vibetime/clock` | `1` (`0` = countdown) |
| Message | Send string | `/vibetime/message` | `WRAP IT UP` |
| Message + flash | Send message with multiple arguments | `/vibetime/message` | `"WRAP IT UP" 1` |
| Clear message | Send message without arguments | `/vibetime/message/clear` | — |
| Flash on/off | Send message without arguments | `/vibetime/flash` | — |
| Open display | Send message without arguments | `/vibetime/display/open` | — |

### Companion module (recommended)
The **Vibe Time Companion module** has every command above as named actions, plus live feedback from the timer: button colours for running, paused, last minute, over time, clock and message, and variables like `$(vibetime:remaining)` to show the time left on a button. It also comes with ready-made preset buttons.

Feedback needs Vibe Time 2.1 or newer. The module pings `/vibetime/subscribe` every 2 seconds and Vibe Time replies to it with `/vibetime/state` (a JSON string), so there is nothing extra to set up.

**Install it** (no Bitfocus approval needed, Companion 5.0 or newer):
1. Download `vibe-time-companion-module-<version>.tgz` from the [Releases](../../releases) page.
2. In Companion, go to **Modules**, choose **Import module package**, and pick the file.
3. Under **Connections**, add **Vibe Time**, and enter the timer computer's IP and OSC port.
4. Drag buttons from the **Presets** tab.

To build the module yourself: `cd companion/module && npm install && npm run package` (makes `vibe-time-<version>.tgz`).

### Ready-made Companion page (older)
`companion/page/Vibe-Time-Companion-Page.companionconfig` is a full Stream Deck XL page (8 × 4) with every command above and button art. Made with Companion 5.1.3.

![Companion page](companion/page/art/preview.png)

1. In Companion, open **Import / Export** → **Import** and choose the file.
2. Import it onto an empty page. It brings its own Generic OSC connection named `vibetime`.
3. Under **Connections**, set that connection's host to the timer computer's IP (it defaults to `127.0.0.1`, for Companion running on the same computer).

Each button has its art as an image layer and a plain-text label layer that's turned off; switch the text layer on in Companion if you'd rather edit the label.

To change the page: edit `companion/page/buttons.js` (and `companion/page/art.html` for the look), then run
`npx electron companion/page/render-art.js` and `node companion/page/build-page.js`.

## Building
Requires Node.js 20+.

```sh
npm install
npm start            # run it
npm run dist:mac     # dist/Vibe-Time-<version>-mac.dmg (Apple Silicon + Intel)
npm run dist:win     # dist/Vibe-Time-Setup-<version>.exe and a portable .exe
```

To release a new version, bump `version` in `package.json` and the footer in `src/display.html`.
Then push a tag like `v2.1.0` (or run **Build release** from the Actions tab). GitHub builds the Windows app and the
Companion module and puts them in a draft release. Build the Mac app here with `npm run dist:mac` and add the `.dmg`
to that release by hand: GitHub's Macs are often too busy and the Mac job was being cancelled.

## Files
- `src/control.html`, `src/display.html`: the app itself; they also work opened directly in a browser
- `src/main.js`: the Electron wrapper that opens the windows and runs the OSC listener
- `src/osc.js`: OSC packet decoder; `src/preload.js`: passes OSC commands to the control window
- `companion/module/`: the Companion module (actions, feedbacks, variables, presets)
- `companion/page/`: the older ready-made Companion page and the scripts that build it
- `build/icon.png`: the app icon

## Vibe Time

Controls the Vibe Time countdown timer over OSC and shows its live state on your buttons.

**Setup**
1. In Vibe Time, check the **OSC Control** panel: OSC on, and note the port (8000 by default) and the IP it shows.
2. Add this connection and enter that IP and port. Use `127.0.0.1` if Companion runs on the same computer.
3. The connection turns green once Vibe Time answers. Feedback needs Vibe Time 2.1 or newer; older versions still take the commands.

**Presets** — drag ready-made buttons from the Presets tab: live time left, start/pause, set times, add/remove time, clock, messages.

**Variables** (replace `vibetime` with your connection's label)
- `$(vibetime:remaining)` time left as on the display (09:59, +00:12 when over)
- `$(vibetime:state)` Running / Paused / Over Time / Offline
- `$(vibetime:message)`, `$(vibetime:duration)`, `$(vibetime:remaining_seconds)` and more

**Feedbacks** — running, paused, last minute (yellow), over time (red), time left below a set amount, clock showing, message showing, message flashing, countdown set to a length, connected, and time colours like the display.

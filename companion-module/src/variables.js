// Variables: use them in button text as $(vibetime:remaining) etc.
// ("vibetime" is the connection's label in Companion; yours may differ.)

const pad = (n) => String(n).padStart(2, '0')

// Same format as the Vibe Time display: 09:59, 1:15:00, +00:12 when over.
export function fmtCountdown(ms) {
	const over = ms < 0
	const total = over ? Math.floor(-ms / 1000) : Math.ceil(ms / 1000)
	const h = Math.floor(total / 3600)
	const m = Math.floor((total % 3600) / 60)
	const s = total % 60
	return (over ? '+' : '') + (h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`)
}

export function UpdateVariableDefinitions(self) {
	self.setVariableDefinitions({
		remaining: { name: 'Time left, as on the display (09:59, +00:12 when over)' },
		remaining_hms: { name: 'Time left as h:mm:ss' },
		remaining_seconds: { name: 'Time left in whole seconds (negative when over)' },
		remaining_minutes: { name: 'Minutes part of the time left' },
		remaining_secs_part: { name: 'Seconds part of the time left' },
		duration: { name: 'Countdown length it was set to' },
		state: { name: 'Running / Paused / Over Time / Offline' },
		mode: { name: 'Display mode: countdown or clock' },
		message: { name: 'Message on the display' },
		flash: { name: 'Message flashing: on or off' },
		connected: { name: 'Connected to Vibe Time: yes or no' },
		app_version: { name: 'Vibe Time version' },
	})
}

export function UpdateVariableValues(self) {
	const s = self.timer
	let v
	if (!s) {
		v = {
			remaining: '--:--',
			remaining_hms: '-:--:--',
			remaining_seconds: '',
			remaining_minutes: '',
			remaining_secs_part: '',
			duration: '',
			state: 'Offline',
			mode: '',
			message: '',
			flash: 'off',
			connected: 'no',
			app_version: '',
		}
	} else {
		const ms = self.remainingMs()
		const total = ms < 0 ? -Math.floor(-ms / 1000) : Math.ceil(ms / 1000)
		const abs = Math.abs(total)
		v = {
			remaining: fmtCountdown(ms),
			remaining_hms: `${total < 0 ? '+' : ''}${Math.floor(abs / 3600)}:${pad(Math.floor((abs % 3600) / 60))}:${pad(abs % 60)}`,
			remaining_seconds: total,
			remaining_minutes: Math.floor(abs / 60),
			remaining_secs_part: pad(abs % 60),
			duration: fmtCountdown(s.duration),
			state: ms < 0 ? 'Over Time' : s.running ? 'Running' : 'Paused',
			mode: s.mode === 'clock' ? 'clock' : 'countdown',
			message: String(s.message || ''),
			flash: s.flash ? 'on' : 'off',
			connected: 'yes',
			app_version: String(s.version || ''),
		}
	}
	// Only send what changed, to keep Companion quiet.
	const last = self.lastVars || {}
	const changed = {}
	for (const [k, val] of Object.entries(v)) if (last[k] !== val) changed[k] = val
	if (Object.keys(changed).length) {
		self.setVariableValues(changed)
		self.lastVars = v
	}
}

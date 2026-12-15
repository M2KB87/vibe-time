// Feedbacks read the state Vibe Time sends back (see main.js).

export const COLORS = {
	black: 0x000000,
	white: 0xffffff,
	dark: 0x14161a,
	green: 0x3ddc84,
	red: 0xff4b4b,
	yellow: 0xffc93c,
	grey: 0xaab3c2,
	blue: 0x4c8dff,
	sky: 0x7fc8ff,
	orange: 0xffb347,
	teal: 0x2fd6c4,
	purple: 0xb48cff,
	flash: 0xff7a45,
}

export function UpdateFeedbacks(self) {
	const t = () => self.timer
	const bool = (name, description, defaultStyle, check, options = []) => ({
		type: 'boolean',
		name,
		description,
		defaultStyle,
		options,
		callback: (fb) => (t() ? Boolean(check(t(), fb.options)) : false),
	})

	self.setFeedbackDefinitions({
		connected: {
			type: 'boolean',
			name: 'Connected to Vibe Time',
			description: 'True while Vibe Time is answering. Invert it to warn when it is not.',
			defaultStyle: { bgcolor: COLORS.green, color: COLORS.black },
			options: [],
			callback: () => self.connected,
		},
		running: bool('Countdown running', '', { bgcolor: COLORS.green, color: COLORS.black }, (s) => s.running),
		paused: bool('Countdown paused', '', { bgcolor: COLORS.yellow, color: COLORS.black }, (s) => !s.running),
		warning: bool(
			'Warning (last minute, yellow on the display)',
			'Same as the display turning yellow.',
			{ color: COLORS.yellow },
			(s) => {
				const ms = self.remainingMs()
				return ms >= 0 && ms <= (s.warnMs ?? 60000)
			},
		),
		over_time: bool('Over time (red on the display)', '', { bgcolor: COLORS.red, color: COLORS.white }, () => self.remainingMs() < 0),
		remaining_below: bool(
			'Time left at or below…',
			'True when the time left is at or below the amount you set (and not over time, unless ticked).',
			{ bgcolor: COLORS.orange, color: COLORS.black },
			(_s, o) => {
				const ms = self.remainingMs()
				const limit = (Number(o.minutes) || 0) * 60000 + (Number(o.seconds) || 0) * 1000
				return ms <= limit && (o.includeOver || ms >= 0)
			},
			[
				{ type: 'number', id: 'minutes', label: 'Minutes', default: 5, min: 0, max: 600, width: 4 },
				{ type: 'number', id: 'seconds', label: 'Seconds', default: 0, min: 0, max: 59, width: 4 },
				{ type: 'checkbox', id: 'includeOver', label: 'Stay on when over time', default: false, width: 4 },
			],
		),
		clock_mode: bool('Display showing the clock', '', { bgcolor: COLORS.sky, color: COLORS.black }, (s) => s.mode === 'clock'),
		message_showing: bool(
			'Message on the display',
			'Leave the text empty to match any message.',
			{ bgcolor: COLORS.yellow, color: COLORS.black },
			(s, o) => {
				const msg = String(s.message || '').trim()
				const want = String(o.text || '').trim()
				return want ? msg.toLowerCase() === want.toLowerCase() : msg !== ''
			},
			[{ type: 'textinput', id: 'text', label: 'Message (optional)', default: '' }],
		),
		flash_on: bool('Message flashing', '', { bgcolor: COLORS.flash, color: COLORS.black }, (s) => s.flash && String(s.message || '').trim() !== ''),
		duration_is: bool(
			'Countdown set to…',
			'True when the timer was last set to this length (e.g. to light up the 10 MIN button).',
			{ bgcolor: COLORS.blue, color: COLORS.white },
			(s, o) => Math.abs(s.duration - (Number(o.minutes) || 0) * 60000) < 500,
			[{ type: 'number', id: 'minutes', label: 'Minutes', default: 10, min: 0, max: 1440, step: 0.5 }],
		),
		timer_color: {
			type: 'advanced',
			name: 'Time colours (like the display)',
			description: 'Green while counting, yellow in the last minute, red when over, grey when paused.',
			options: [{ type: 'checkbox', id: 'dimPaused', label: 'Grey when paused', default: true }],
			affectedProperties: ['color'],
			callback: (fb) => {
				const s = t()
				if (!s) return { color: COLORS.grey }
				const ms = self.remainingMs()
				if (ms < 0) return { color: COLORS.red }
				if (ms <= (s.warnMs ?? 60000)) return { color: COLORS.yellow }
				if (!s.running && fb.options.dimPaused) return { color: COLORS.grey }
				return { color: COLORS.green }
			},
		},
	})
}

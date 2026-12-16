// Every action sends one OSC command to Vibe Time (paths match the README).

const P = '/vibetime'
const num = (v, fallback = 0) => {
	const n = Number(v)
	return Number.isFinite(n) ? n : fallback
}
// Integers go as OSC ints, anything with a decimal as a float.
const asNumber = (n) => (Number.isInteger(n) ? n : Math.round(n * 1000) / 1000)

const ON_OFF_TOGGLE = [
	{ id: 'toggle', label: 'Toggle' },
	{ id: 'on', label: 'On' },
	{ id: 'off', label: 'Off' },
]

export function UpdateActions(self) {
	const simple = (name, path) => ({ name, options: [], callback: () => self.send(`${P}${path}`) })

	self.setActionDefinitions({
		// Transport
		toggle: simple('Transport: Start / Pause', '/toggle'),
		start: simple('Transport: Start', '/start'),
		pause: simple('Transport: Pause', '/pause'),
		reset: simple('Transport: Reset', '/reset'),

		// Set the time (leaves it paused)
		set_minutes: {
			name: 'Set time: minutes',
			description: 'Sets the countdown and leaves it paused. Decimals work: 2.5 = 2:30.',
			options: [{ type: 'number', id: 'minutes', label: 'Minutes', default: 10, min: 0, max: 1440, step: 0.5 }],
			callback: ({ options }) => self.send(`${P}/preset`, [asNumber(Math.max(0, num(options.minutes)))]),
		},
		set_hms: {
			name: 'Set time: hours, minutes, seconds',
			description: 'Sets the countdown and leaves it paused.',
			options: [
				{ type: 'number', id: 'h', label: 'Hours', default: 0, min: 0, max: 99, width: 4 },
				{ type: 'number', id: 'm', label: 'Minutes', default: 10, min: 0, max: 59, width: 4 },
				{ type: 'number', id: 's', label: 'Seconds', default: 0, min: 0, max: 59, width: 4 },
			],
			callback: ({ options }) =>
				self.send(`${P}/set`, [
					Math.max(0, Math.round(num(options.h))),
					Math.max(0, Math.round(num(options.m))),
					Math.max(0, Math.round(num(options.s))),
				]),
		},

		// Add or remove time
		add_minutes: {
			name: 'Add / remove minutes',
			description: 'Works while running or paused. Use a minus number to remove time.',
			options: [{ type: 'number', id: 'minutes', label: 'Minutes (+/−)', default: 1, min: -600, max: 600 }],
			callback: ({ options }) => self.send(`${P}/add`, [asNumber(num(options.minutes))]),
		},
		add_seconds: {
			name: 'Add / remove seconds',
			description: 'Works while running or paused. Use a minus number to remove time.',
			options: [{ type: 'number', id: 'seconds', label: 'Seconds (+/−)', default: 30, min: -3600, max: 3600 }],
			callback: ({ options }) => self.send(`${P}/addseconds`, [Math.round(num(options.seconds))]),
		},

		// Display
		clock: {
			name: 'Display: time of day (clock)',
			description: 'Shows the current time on the display. The countdown keeps running underneath.',
			options: [{ type: 'dropdown', id: 'mode', label: 'Clock', default: 'toggle', choices: ON_OFF_TOGGLE }],
			callback: ({ options }) => {
				if (options.mode === 'on') self.send(`${P}/clock`, [1])
				else if (options.mode === 'off') self.send(`${P}/clock`, [0])
				else self.send(`${P}/clock`)
			},
		},
		message: {
			name: 'Message: send',
			options: [
				{ type: 'textinput', id: 'text', label: 'Message', default: 'WRAP IT UP', useVariables: true },
				{ type: 'checkbox', id: 'flash', label: 'Flash it', default: false },
			],
			callback: ({ options }) => {
				const text = String(options.text ?? '')
				if (!text.trim()) return
				self.send(`${P}/message`, [text, options.flash ? 1 : 0])
			},
		},
		message_clear: simple('Message: clear', '/message/clear'),
		flash: {
			name: 'Message: flash',
			options: [{ type: 'dropdown', id: 'mode', label: 'Flash', default: 'toggle', choices: ON_OFF_TOGGLE }],
			callback: ({ options }) => {
				if (options.mode === 'on') self.send(`${P}/flash`, [1])
				else if (options.mode === 'off') self.send(`${P}/flash`, [0])
				else self.send(`${P}/flash`)
			},
		},
		display_open: simple('Display: open display window', '/display/open'),

		// Anything else
		custom: {
			name: 'Custom OSC command',
			description: 'Sends any /vibetime path, for commands added to the app later.',
			options: [
				{ type: 'textinput', id: 'path', label: 'OSC path', default: '/vibetime/toggle', useVariables: true },
				{
					type: 'textinput',
					id: 'args',
					label: 'Arguments (space separated, quote text with spaces)',
					default: '',
					useVariables: true,
				},
			],
			callback: ({ options }) => {
				const path = String(options.path || '').trim()
				if (!path.startsWith('/')) return
				const args = (String(options.args || '').match(/"[^"]*"|\S+/g) || []).map((a) =>
					a.startsWith('"') ? a.slice(1, -1) : Number.isFinite(Number(a)) ? asNumber(Number(a)) : a,
				)
				self.send(path, args)
			},
		},
	})
}

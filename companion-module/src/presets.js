// Ready-made buttons (Companion's Presets tab). Same layout as the old
// Companion page, plus live time/status buttons that use the feedbacks.

import { COLORS as C } from './feedbacks.js'

export function UpdatePresets(self) {
	const L = self.label
	const presets = {}
	const sections = []

	// One button: text in the theme colour on a dark key; feedbacks fill it in.
	const btn = (id, name, text, color, actions, feedbacks = [], size = '14') => {
		presets[id] = {
			type: 'simple',
			name,
			style: { text, size, color, bgcolor: C.dark },
			steps: [{ down: actions.map(([actionId, options = {}]) => ({ actionId, options })), up: [] }],
			feedbacks,
		}
		return id
	}
	const fb = (feedbackId, style, options = {}) => ({ feedbackId, options, style })
	const section = (id, name, ids, description) => sections.push({ id, name, description, definitions: ids })

	// ---- Status ----
	section('status', 'Time & status', [
		btn('time', 'Time left (live)', `$(${L}:remaining)`, C.green, [['toggle']], [
			{ feedbackId: 'timer_color', options: { dimPaused: true } },
			fb('over_time', { bgcolor: 0x3a0d0d }),
		], 'auto'),
		btn('time_state', 'Time left + state (live)', `$(${L}:state)\\n$(${L}:remaining)`, C.green, [['toggle']], [
			{ feedbackId: 'timer_color', options: { dimPaused: true } },
			fb('over_time', { bgcolor: 0x3a0d0d }),
		], '18'),
		btn('message_preview', 'Message on display (live)', `MSG\\n$(${L}:message)`, C.yellow, [['message_clear']], [
			fb('message_showing', { bgcolor: C.yellow, color: C.black }),
			fb('flash_on', { bgcolor: C.flash, color: C.black }),
		], '7'),
		btn('connection', 'Connection status', 'VIBE\\nTIME', C.grey, [], [
			fb('connected', { bgcolor: C.red, color: C.white, text: 'VIBE TIME\\nOFFLINE' }, {}),
		]),
	], 'Live buttons. Pressing the time starts/pauses it; pressing the message clears it.')
	presets.connection.feedbacks[0].isInverted = true

	// ---- Transport ----
	section('transport', 'Transport', [
		btn('go', 'GO: start / pause', 'GO\\nSTART/PAUSE', C.green, [['toggle']], [
			fb('running', { bgcolor: C.red, color: C.white, text: 'PAUSE' }),
		]),
		btn('start', 'Start', 'START', C.green, [['start']], [fb('running', { bgcolor: C.green, color: C.black })]),
		btn('pause', 'Pause', 'PAUSE', C.red, [['pause']], [fb('paused', { bgcolor: C.yellow, color: C.black })]),
		btn('reset', 'Reset', 'RESET', C.grey, [['reset']]),
	])

	// ---- Set time ----
	const setIds = [5, 10, 15, 20, 30, 45, 60].map((m) =>
		btn(`set_${m}`, `Set ${m} min`, `SET\\n${m} MIN`, C.blue, [['set_minutes', { minutes: m }]], [
			fb('duration_is', { bgcolor: C.blue, color: C.white }, { minutes: m }),
		]),
	)
	setIds.push(
		btn('set_2_30', 'Set 2:30', 'SET\\n2:30', C.purple, [['set_minutes', { minutes: 2.5 }]], [
			fb('duration_is', { bgcolor: C.purple, color: C.black }, { minutes: 2.5 }),
		]),
		btn('set_1_30_00', 'Set 1:30:00', 'SET\\n1:30:00', C.purple, [['set_hms', { h: 1, m: 30, s: 0 }]], [
			fb('duration_is', { bgcolor: C.purple, color: C.black }, { minutes: 90 }),
		]),
	)
	section('set', 'Set the time', setIds, 'Sets the countdown and leaves it paused. Lights up when it is the current length.')

	// ---- Add / remove ----
	section('nudge', 'Add or remove time', [
		btn('minus_5', '−5 min', '−5\\nMIN', C.orange, [['add_minutes', { minutes: -5 }]]),
		btn('minus_1', '−1 min', '−1\\nMIN', C.orange, [['add_minutes', { minutes: -1 }]]),
		btn('minus_30s', '−30 sec', '−30\\nSEC', C.orange, [['add_seconds', { seconds: -30 }]]),
		btn('plus_30s', '+30 sec', '+30\\nSEC', C.teal, [['add_seconds', { seconds: 30 }]]),
		btn('plus_1', '+1 min', '+1\\nMIN', C.teal, [['add_minutes', { minutes: 1 }]]),
		btn('plus_5', '+5 min', '+5\\nMIN', C.teal, [['add_minutes', { minutes: 5 }]]),
	])

	// ---- Display ----
	section('display', 'Display', [
		btn('clock_toggle', 'Clock on/off', 'CLOCK\\nON/OFF', C.sky, [['clock', { mode: 'toggle' }]], [
			fb('clock_mode', { bgcolor: C.sky, color: C.black }),
		]),
		btn('clock_on', 'Show clock', 'SHOW\\nCLOCK', C.sky, [['clock', { mode: 'on' }]], [
			fb('clock_mode', { bgcolor: C.sky, color: C.black }),
		]),
		btn('clock_off', 'Show countdown', 'SHOW\\nCOUNT\\nDOWN', C.sky, [['clock', { mode: 'off' }]]),
		btn('display_open', 'Open display window', 'OPEN\\nDISPLAY', C.grey, [['display_open']]),
	])
	presets.clock_off.feedbacks = [
		{ feedbackId: 'clock_mode', options: {}, isInverted: true, style: { bgcolor: C.sky, color: C.black } },
	]

	// ---- Messages ----
	const msg = (id, name, label, text, flash = false) =>
		btn(id, name, label, flash ? C.flash : C.yellow, [['message', { text, flash }]], [
			fb('message_showing', { bgcolor: flash ? C.flash : C.yellow, color: C.black }, { text }),
		])
	section('messages', 'Messages', [
		msg('msg_wrap', 'Message: WRAP IT UP', 'WRAP\\nIT UP', 'WRAP IT UP'),
		msg('msg_5', 'Message: 5 MINUTES LEFT', '5 MIN\\nLEFT', '5 MINUTES LEFT'),
		msg('msg_2', 'Message: 2 MINUTES LEFT', '2 MIN\\nLEFT', '2 MINUTES LEFT'),
		msg('msg_wrap_flash', 'Message: WRAP IT UP + flash', 'WRAP UP\\n+ FLASH', 'WRAP IT UP', true),
		btn('flash_toggle', 'Flash on/off', 'FLASH\\nON/OFF', C.flash, [['flash', { mode: 'toggle' }]], [
			fb('flash_on', { bgcolor: C.flash, color: C.black }),
		]),
		btn('msg_clear', 'Clear message', 'CLEAR\\nMSG', C.grey, [['message_clear']]),
	])

	self.setPresetDefinitions(sections, presets)
}

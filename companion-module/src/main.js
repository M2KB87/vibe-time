// Vibe Time — Companion module
//
// Sends OSC commands to Vibe Time (same paths as the README), and pings
// /vibetime/subscribe every 2 seconds. Vibe Time answers each ping with
// /vibetime/state (a JSON string), which drives the feedbacks and variables.

import dgram from 'node:dgram'
import { InstanceBase, InstanceStatus, Regex } from '@companion-module/base'
import { encode, decode } from './osc.js'
import { UpdateActions } from './actions.js'
import { UpdateFeedbacks } from './feedbacks.js'
import { UpdateVariableDefinitions, UpdateVariableValues } from './variables.js'
import { UpdatePresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

const PING_MS = 2000 // how often to ask Vibe Time for its state
const STALE_MS = 6000 // no reply for this long = not connected
const TICK_MS = 200 // how often to update the countdown between replies

export default class VibeTimeInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
		this.socket = null
		this.timer = null // latest state from Vibe Time, or null
		this.receivedAt = 0 // when that state arrived (local clock)
		this.connected = false
		this.pingTimer = null
		this.tickTimer = null
	}

	async init(config) {
		this.config = config
		this.updateActions()
		this.updateFeedbacks()
		this.updateVariableDefinitions()
		this.updatePresets()
		this.startNetwork()
	}

	async destroy() {
		this.stopNetwork()
	}

	async configUpdated(config) {
		this.config = config
		this.updatePresets()
		this.startNetwork()
	}

	getConfigFields() {
		return [
			{
				type: 'static-text',
				id: 'info',
				width: 12,
				label: 'Vibe Time',
				value:
					'Enter the IP of the computer running Vibe Time and its OSC port (shown in the OSC Control panel of the control window). Use 127.0.0.1 if Companion runs on the same computer.',
			},
			{
				type: 'textinput',
				id: 'host',
				label: 'Vibe Time IP',
				width: 8,
				default: '127.0.0.1',
				regex: Regex.IP,
			},
			{
				type: 'number',
				id: 'port',
				label: 'OSC port',
				width: 4,
				default: 8000,
				min: 1,
				max: 65535,
			},
		]
	}

	// ---- network ----

	startNetwork() {
		this.stopNetwork()
		this.setConnected(false, true)

		const host = String(this.config.host || '').trim()
		const port = Number(this.config.port)
		if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
			this.updateStatus(InstanceStatus.BadConfig, 'Enter the Vibe Time IP and port')
			return
		}

		const sock = dgram.createSocket('udp4')
		this.socket = sock
		sock.on('error', (err) => {
			this.log('error', `UDP error: ${err.message}`)
			this.updateStatus(InstanceStatus.ConnectionFailure, err.message)
		})
		sock.on('message', (buf) => this.onPacket(buf))
		// Port 0 = any free port. Vibe Time replies to whatever port the ping came from.
		sock.bind(0, () => {
			this.ping()
			this.pingTimer = setInterval(() => this.ping(), PING_MS)
			this.tickTimer = setInterval(() => this.tick(), TICK_MS)
		})
	}

	stopNetwork() {
		clearInterval(this.pingTimer)
		clearInterval(this.tickTimer)
		this.pingTimer = this.tickTimer = null
		if (this.socket) {
			try {
				this.socket.close()
			} catch {}
			this.socket = null
		}
	}

	send(path, args = []) {
		if (!this.socket) return
		const pkt = encode(path, args)
		this.socket.send(pkt, Number(this.config.port), String(this.config.host).trim(), (err) => {
			if (err) this.log('warn', `Send failed: ${err.message}`)
		})
	}

	ping() {
		this.send('/vibetime/subscribe')
	}

	onPacket(buf) {
		let msgs
		try {
			msgs = decode(buf)
		} catch {
			return
		}
		for (const m of msgs) {
			if (m.address !== '/vibetime/state' || typeof m.args[0] !== 'string') continue
			try {
				this.timer = JSON.parse(m.args[0])
			} catch {
				continue
			}
			this.receivedAt = Date.now()
			this.setConnected(true)
			this.refresh()
		}
	}

	setConnected(on, force = false) {
		if (on === this.connected && !force) return
		this.connected = on
		if (on) this.updateStatus(InstanceStatus.Ok)
		else {
			this.timer = null
			this.updateStatus(
				InstanceStatus.Connecting,
				'Waiting for Vibe Time (is it open with OSC on, and version 2.1 or newer?)',
			)
		}
		this.refresh()
	}

	tick() {
		if (this.connected && Date.now() - this.receivedAt > STALE_MS) this.setConnected(false)
		else if (this.timer && this.timer.running) this.refresh()
	}

	// ---- derived state ----

	// Milliseconds left (negative when over time). Counts down locally between replies.
	remainingMs() {
		const t = this.timer
		if (!t) return null
		return t.running ? t.remaining - (Date.now() - this.receivedAt) : t.remaining
	}

	refresh() {
		UpdateVariableValues(this)
		this.checkAllFeedbacks()
	}

	checkAllFeedbacks() {
		this.checkFeedbacks(
			'connected',
			'running',
			'paused',
			'warning',
			'over_time',
			'remaining_below',
			'clock_mode',
			'message_showing',
			'flash_on',
			'duration_is',
			'timer_color',
		)
	}

	updateActions() {
		UpdateActions(this)
	}
	updateFeedbacks() {
		UpdateFeedbacks(this)
	}
	updateVariableDefinitions() {
		UpdateVariableDefinitions(this)
	}
	updatePresets() {
		UpdatePresets(this)
	}
}

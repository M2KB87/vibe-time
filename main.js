const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const dgram = require('dgram');
const osc = require('./osc');

app.setName('Vibe Time');

let controlWin = null;

function createControl() {
  controlWin = new BrowserWindow({
    width: 820,
    height: 900,
    minWidth: 420,
    minHeight: 500,
    title: 'Vibe Time — Control',
    backgroundColor: '#111317',
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });

  // control.html opens display.html with window.open(); style that window here.
  controlWin.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('file:') && url.endsWith('display.html')) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 1280,
          height: 720,
          title: 'Vibe Time — Display',
          backgroundColor: '#000000',
          autoHideMenuBar: true,
          webPreferences: { preload: undefined },
        },
      };
    }
    // Anything else (e.g. a web link) goes to the system browser.
    shell.openExternal(url);
    return { action: 'deny' };
  });

  controlWin.loadFile(path.join(__dirname, 'control.html'));

  // Closing the control window ends the show: close the display too.
  controlWin.on('closed', () => {
    controlWin = null;
    app.quit();
  });
}

const isMac = process.platform === 'darwin';
Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(isMac ? [{ role: 'appMenu' }] : []),
  { role: 'editMenu' },
  {
    label: 'View',
    submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }],
  },
  { role: 'windowMenu' },
]));

// ---- OSC control (e.g. Bitfocus Companion "Generic OSC" module) ----
const OSC_DEFAULTS = { enabled: true, port: 8000 };
let oscConfig = { ...OSC_DEFAULTS };
let oscSocket = null;
let oscState = { listening: false, error: null };

const oscConfigPath = () => path.join(app.getPath('userData'), 'osc.json');

function loadOscConfig() {
  try {
    oscConfig = { ...OSC_DEFAULTS, ...JSON.parse(fs.readFileSync(oscConfigPath(), 'utf8')) };
  } catch {}
}
function saveOscConfig() {
  try { fs.writeFileSync(oscConfigPath(), JSON.stringify(oscConfig, null, 2)); } catch {}
}

function localAddresses() {
  return Object.values(os.networkInterfaces()).flat()
    .filter(a => a && a.family === 'IPv4' && !a.internal)
    .map(a => a.address);
}

function oscStatus() {
  return { ...oscConfig, ...oscState, addresses: localAddresses() };
}
function pushOscStatus() {
  if (controlWin) controlWin.webContents.send('osc-status', oscStatus());
}

function stopOsc() {
  return new Promise(resolve => {
    oscState = { listening: false, error: null };
    if (!oscSocket) return resolve();
    const s = oscSocket;
    oscSocket = null;
    try { s.close(resolve); } catch { resolve(); }
  });
}

async function startOsc() {
  await stopOsc();
  if (!oscConfig.enabled) return pushOscStatus();

  const sock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
  oscSocket = sock;
  sock.on('message', (buf, rinfo) => {
    let msgs;
    try { msgs = osc.decode(buf); } catch (err) { return console.warn('Bad OSC packet:', err.message); }
    for (const m of msgs) {
      // The Companion module pings /vibetime/subscribe every couple of seconds
      // so it gets the timer state back (for button feedback and variables).
      if (/^\/vibetime\/subscribe\/?$/i.test(m.address)) { addSubscriber(rinfo); continue; }
      if (controlWin) controlWin.webContents.send('osc-command', m);
    }
  });
  sock.on('listening', () => { oscState = { listening: true, error: null }; pushOscStatus(); });
  sock.on('error', err => {
    oscState = { listening: false, error: err.code === 'EADDRINUSE' ? `Port ${oscConfig.port} is already in use` : err.message };
    if (oscSocket === sock) oscSocket = null;
    try { sock.close(); } catch {}
    pushOscStatus();
  });
  sock.bind(oscConfig.port, '0.0.0.0');
}

// ---- State feedback to the Companion module ----
// Each subscriber is the address/port a /vibetime/subscribe ping came from.
// Subscribers that stop pinging are dropped after SUBSCRIBER_TTL_MS.
const SUBSCRIBER_TTL_MS = 10 * 1000;
const subscribers = new Map(); // "ip:port" -> { address, port, lastSeen }
let lastStateJson = null;

function addSubscriber({ address, port }) {
  subscribers.set(`${address}:${port}`, { address, port, lastSeen: Date.now() });
  if (lastStateJson) sendStateTo({ address, port });
}

function sendStateTo({ address, port }) {
  if (!oscSocket || !lastStateJson) return;
  const pkt = osc.encode('/vibetime/state', [lastStateJson]);
  oscSocket.send(pkt, port, address, () => {});
}

// control.html sends its state on every change and once a second.
ipcMain.on('timer-state', (_e, st) => {
  lastStateJson = JSON.stringify({ ...st, version: app.getVersion() });
  const now = Date.now();
  for (const [key, sub] of subscribers) {
    if (now - sub.lastSeen > SUBSCRIBER_TTL_MS) subscribers.delete(key);
    else sendStateTo(sub);
  }
});

ipcMain.handle('osc-get-status', () => oscStatus());
ipcMain.handle('osc-set-config', async (_e, cfg) => {
  const port = parseInt(cfg.port, 10);
  if (Number.isInteger(port) && port >= 1 && port <= 65535) oscConfig.port = port;
  if (typeof cfg.enabled === 'boolean') oscConfig.enabled = cfg.enabled;
  saveOscConfig();
  await startOsc();
  return oscStatus();
});

app.whenReady().then(() => {
  loadOscConfig();
  createControl();
  startOsc();
});
app.on('window-all-closed', () => app.quit());

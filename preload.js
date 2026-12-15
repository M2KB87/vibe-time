const { contextBridge, ipcRenderer } = require('electron');

// Bridge between main.js (OSC listener) and control.html.
contextBridge.exposeInMainWorld('vibeOsc', {
  onCommand: cb => ipcRenderer.on('osc-command', (_e, cmd) => cb(cmd)),
  onStatus: cb => ipcRenderer.on('osc-status', (_e, status) => cb(status)),
  getStatus: () => ipcRenderer.invoke('osc-get-status'),
  setConfig: cfg => ipcRenderer.invoke('osc-set-config', cfg),
  pushState: st => ipcRenderer.send('timer-state', st),
});

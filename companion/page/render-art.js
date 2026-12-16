// Renders the button art in art.html to PNGs (art/<row>-<col>.png) plus a
// preview of the whole page (art/preview.png).
// Run: npx electron companion/page/render-art.js

const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
const buttons = require('./buttons');

const CELL = 144;
const OUT = path.join(__dirname, 'art');

app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false, width: CELL * 8, height: CELL * 4, useContentSize: true,
    webPreferences: { offscreen: true },
  });
  await win.loadFile(path.join(__dirname, 'art.html'));
  await win.webContents.executeJavaScript(`render(${JSON.stringify(buttons)}); document.fonts.ready.then(() => true)`);
  await new Promise(r => setTimeout(r, 300));

  fs.mkdirSync(OUT, { recursive: true });
  const sheet = await win.webContents.capturePage();
  const scale = sheet.getSize().width / (CELL * 8);
  fs.writeFileSync(path.join(OUT, 'preview.png'), sheet.resize({ width: CELL * 8 * 0.75, quality: 'best' }).toPNG());

  for (const b of buttons) {
    const img = sheet
      .crop({ x: Math.round(b.col * CELL * scale), y: Math.round(b.row * CELL * scale), width: Math.round(CELL * scale), height: Math.round(CELL * scale) })
      .resize({ width: CELL, height: CELL, quality: 'best' });
    fs.writeFileSync(path.join(OUT, `${b.row}-${b.col}.png`), img.toPNG());
  }
  console.log(`Rendered ${buttons.length} buttons to ${OUT}`);
  app.quit();
});

// Generates Vibe-Time-Companion-Page.companionconfig: a ready-made Companion page
// with every Vibe Time OSC command and button art.
//
//   npx electron companion/page/render-art.js   # 1. draw button art (art/*.png)
//   node companion/page/build-page.js           # 2. build the page file
//
// Format matches a page export from Companion 5.1.3 with the Generic OSC module 3.0.0
// (gzipped JSON, export version 12). Each button has: background box, the art as an
// image layer, and a plain-text label layer that is turned off (switch it on in
// Companion to use an editable text label instead of the art).

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const buttons = require('./buttons');

const OUT = path.join(__dirname, 'Vibe-Time-Companion-Page.companionconfig');
const ART = path.join(__dirname, 'art');
const CONNECTION_ID = 'VibeTimeOscConnection';

const v = value => ({ value, isExpression: false });
const id = () => crypto.randomBytes(16).toString('base64url').slice(0, 21);

// Fallback background colors when art is off (0xRRGGBB)
const BG = {
  go: 0x1f7a4a, stop: 0x8a2a2a, neutral: 0x3a404b, clock: 0x1f5f8b, preset: 0x24345c,
  minus: 0x8a5a14, plus: 0x14706a, set: 0x4a2f7a, msg: 0x7a6a14, flash: 0x8a3a14,
};

// Generic OSC 3.0.0 option ids per action type
const VALUE_OPTION = { send_int: 'int', send_float: 'float', send_string: 'string', send_multiple: 'arguments' };

function action([definitionId, oscPath, value]) {
  const options = { path: v(oscPath) };
  if (VALUE_OPTION[definitionId]) options[VALUE_OPTION[definitionId]] = v(value);
  return { id: id(), definitionId, connectionId: CONNECTION_ID, options, upgradeIndex: 3, type: 'action' };
}

const bounds = { opacity: v(100), x: v(0), y: v(0), width: v(100), height: v(100), rotation: v(0) };

function button(b) {
  const artFile = path.join(ART, `${b.row}-${b.col}.png`);
  const art = fs.existsSync(artFile) ? 'data:image/png;base64,' + fs.readFileSync(artFile).toString('base64') : null;

  return {
    type: 'button-layered',
    style: {
      layers: [
        { id: 'canvas', name: 'Canvas', usage: 'auto', type: 'canvas', decoration: v('default'), showStatusIcons: v('default') },
        {
          id: 'box0', name: 'Background', usage: 'auto', type: 'box', enabled: v(true), ...bounds,
          color: v(BG[b.theme] ?? BG.neutral), borderWidth: v(0), borderColor: v(0), borderPosition: v('inside'),
          pinnedProperties: ['color'], cornerRadius: v(0),
        },
        ...(art ? [{
          id: 'image0', name: 'Art', usage: 'auto', type: 'image', enabled: v(true), ...bounds,
          base64Image: v(art), halign: v('center'), valign: v('center'), fillMode: v('fit'),
          pinnedProperties: ['base64Image', 'halign', 'valign'],
        }] : []),
        {
          id: 'text0', name: 'Text', usage: 'auto', type: 'text', enabled: v(!art), ...bounds,
          text: v(b.text), color: v(0xffffff), halign: v('center'), valign: v('center'),
          fontsize: v(100), fontsizeAllowShrink: v(true), font: v('companion-sans'),
          outlineColor: v(4278190080),
          pinnedProperties: ['text', 'fontsize', 'fontsizeAllowShrink', 'color', 'halign', 'valign'],
          weight: v('normal'), styles: v([]),
        },
      ],
    },
    options: { stepProgression: 'auto', stepExpression: '', rotaryActions: false, canModifyStyleInApis: false, notes: '' },
    feedbacks: [],
    steps: { 0: { action_sets: { down: [action(b.action)], up: [] }, options: { runWhileHeld: [] } } },
    localVariables: [],
  };
}

const controls = { 0: { 0: { type: 'pageup' } }, 1: { 0: { type: 'pagenum' } }, 2: { 0: { type: 'pagedown' } }, 3: {} };
for (const b of buttons) controls[b.row][b.col] = button(b);

const config = {
  version: 12,
  type: 'page',
  companionBuild: '5.1.3+10036-stable-93ea3fa61c',
  page: {
    id: id(),
    name: 'VIBE TIME',
    controls,
    gridSize: { minColumn: 0, maxColumn: 7, minRow: 0, maxRow: 3 },
    pageVariables: [],
  },
  instances: {
    [CONNECTION_ID]: {
      moduleInstanceType: 'connection',
      moduleId: 'generic-osc',
      moduleVersionId: '3.0.0',
      updatePolicy: 'stable',
      sortOrder: 0,
      label: 'vibetime',
      isFirstInit: false,
      config: { targetPort: 8000, protocol: 'udp', listen: false, host: '127.0.0.1' },
      secrets: {},
      lastUpgradeIndex: 3,
      enabled: true,
    },
  },
  connectionCollections: [],
  oldPageNumber: 1,
  imageLibrary: [],
  imageLibraryCollections: [],
};

fs.writeFileSync(OUT, zlib.gzipSync(JSON.stringify(config)));
const withArt = buttons.filter(b => fs.existsSync(path.join(ART, `${b.row}-${b.col}.png`))).length;
console.log(`Wrote ${OUT} (${buttons.length} buttons, ${withArt} with art)`);

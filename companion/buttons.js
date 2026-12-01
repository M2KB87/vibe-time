// The Vibe Time Companion page: one entry per button.
// Used by render-art.js (button images) and build-page.js (the .companionconfig).
//
// row/col: position on an 8 x 4 grid (Stream Deck XL). Column 0 of rows 0-2 is
//          Companion's page up / page number / page down.
// label:   big text on the art.   sub: small text under it.
// text:    plain-text fallback label (a hidden text layer in Companion).
// icon:    key into ICONS in art.html.   theme: key into THEMES in art.html.
// action:  [Generic OSC action, OSC path, value]

const P = '/vibetime';

module.exports = [
  // Row 0: transport & display
  { row: 0, col: 1, icon: 'playpause', label: 'GO', sub: 'START / PAUSE', theme: 'go', text: 'START\nPAUSE', action: ['send_blank', `${P}/toggle`] },
  { row: 0, col: 2, icon: 'play', label: 'START', theme: 'go', text: 'START', action: ['send_blank', `${P}/start`] },
  { row: 0, col: 3, icon: 'pause', label: 'PAUSE', theme: 'stop', text: 'PAUSE', action: ['send_blank', `${P}/pause`] },
  { row: 0, col: 4, icon: 'reset', label: 'RESET', theme: 'neutral', text: 'RESET', action: ['send_blank', `${P}/reset`] },
  { row: 0, col: 5, icon: 'clock', label: 'CLOCK', sub: 'ON / OFF', theme: 'clock', text: 'CLOCK\nON/OFF', action: ['send_blank', `${P}/clock`] },
  { row: 0, col: 6, icon: 'clock', label: 'CLOCK', sub: 'SHOW', theme: 'clock', text: 'SHOW\nCLOCK', action: ['send_int', `${P}/clock`, 1] },
  { row: 0, col: 7, icon: 'display', label: 'DISPLAY', sub: 'OPEN', theme: 'neutral', text: 'OPEN\nDISPLAY', action: ['send_blank', `${P}/display/open`] },

  // Row 1: set the countdown (minutes)
  ...[5, 10, 15, 20, 30, 45, 60].map((m, i) => ({
    row: 1, col: i + 1, big: String(m), label: 'MIN', sub: 'SET', theme: 'preset',
    text: `SET\n${m} MIN`, action: ['send_int', `${P}/preset`, m],
  })),

  // Row 2: add / remove time, and an h:m:s example
  { row: 2, col: 1, big: '−5', label: 'MIN', theme: 'minus', text: '-5 MIN', action: ['send_int', `${P}/add`, -5] },
  { row: 2, col: 2, big: '−1', label: 'MIN', theme: 'minus', text: '-1 MIN', action: ['send_int', `${P}/add`, -1] },
  { row: 2, col: 3, big: '−30', label: 'SEC', theme: 'minus', text: '-30 SEC', action: ['send_int', `${P}/addseconds`, -30] },
  { row: 2, col: 4, big: '+30', label: 'SEC', theme: 'plus', text: '+30 SEC', action: ['send_int', `${P}/addseconds`, 30] },
  { row: 2, col: 5, big: '+1', label: 'MIN', theme: 'plus', text: '+1 MIN', action: ['send_int', `${P}/add`, 1] },
  { row: 2, col: 6, big: '+5', label: 'MIN', theme: 'plus', text: '+5 MIN', action: ['send_int', `${P}/add`, 5] },
  { row: 2, col: 7, icon: 'timer', label: '1:30:00', sub: 'SET', theme: 'set', text: 'SET\n1:30:00', action: ['send_multiple', `${P}/set`, '1 30 0'] },

  // Row 3: messages
  { row: 3, col: 0, icon: 'timer', label: '2:30', sub: 'SET', theme: 'set', text: 'SET\n2:30', action: ['send_float', `${P}/preset`, 2.5] },
  { row: 3, col: 1, icon: 'message', label: 'WRAP', sub: 'IT UP', theme: 'msg', text: 'WRAP\nIT UP', action: ['send_string', `${P}/message`, 'WRAP IT UP'] },
  { row: 3, col: 2, icon: 'message', label: '5 MIN', sub: 'LEFT', theme: 'msg', text: '5 MIN\nLEFT', action: ['send_string', `${P}/message`, '5 MINUTES LEFT'] },
  { row: 3, col: 3, icon: 'message', label: '2 MIN', sub: 'LEFT', theme: 'msg', text: '2 MIN\nLEFT', action: ['send_string', `${P}/message`, '2 MINUTES LEFT'] },
  { row: 3, col: 4, icon: 'flashmsg', label: 'WRAP', sub: '+ FLASH', theme: 'flash', text: 'WRAP UP\n+ FLASH', action: ['send_multiple', `${P}/message`, '"WRAP IT UP" 1'] },
  { row: 3, col: 5, icon: 'flash', label: 'FLASH', sub: 'ON / OFF', theme: 'flash', text: 'FLASH\nON/OFF', action: ['send_blank', `${P}/flash`] },
  { row: 3, col: 6, icon: 'clear', label: 'CLEAR', sub: 'MESSAGE', theme: 'neutral', text: 'CLEAR\nMSG', action: ['send_blank', `${P}/message/clear`] },
];

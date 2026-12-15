// OSC 1.0 encode/decode (copy of the app's osc.js, as an ES module). No dependencies.
import { Buffer } from "node:buffer"
// Returns a flat list of { address, args } messages.

function readString(buf, offset) {
  let end = offset;
  while (end < buf.length && buf[end] !== 0) end++;
  if (end >= buf.length) throw new Error('Unterminated OSC string');
  const str = buf.toString('utf8', offset, end);
  // Strings are null-terminated and padded to a multiple of 4 bytes.
  const next = offset + Math.ceil((end - offset + 1) / 4) * 4;
  return { value: str, next };
}

function decodeMessage(buf) {
  const addr = readString(buf, 0);
  let offset = addr.next;
  const args = [];
  if (offset >= buf.length) return { address: addr.value, args };

  const tags = readString(buf, offset);
  offset = tags.next;
  if (!tags.value.startsWith(',')) return { address: addr.value, args };

  for (const t of tags.value.slice(1)) {
    switch (t) {
      case 'i': args.push(buf.readInt32BE(offset)); offset += 4; break;
      case 'f': args.push(buf.readFloatBE(offset)); offset += 4; break;
      case 'h': args.push(Number(buf.readBigInt64BE(offset))); offset += 8; break;
      case 'd': args.push(buf.readDoubleBE(offset)); offset += 8; break;
      case 's': case 'S': {
        const s = readString(buf, offset);
        args.push(s.value); offset = s.next; break;
      }
      case 'b': {
        const len = buf.readInt32BE(offset);
        offset += 4 + Math.ceil(len / 4) * 4;
        args.push(null); break;
      }
      case 'T': args.push(true); break;
      case 'F': args.push(false); break;
      case 'N': case 'I': args.push(null); break;
      default: throw new Error(`Unsupported OSC type tag "${t}"`);
    }
  }
  return { address: addr.value, args };
}

function decode(buf) {
  if (buf.length >= 8 && buf.toString('ascii', 0, 8) === '#bundle\0') {
    const out = [];
    let offset = 16; // "#bundle\0" + 8-byte timetag
    while (offset + 4 <= buf.length) {
      const size = buf.readInt32BE(offset);
      offset += 4;
      out.push(...decode(buf.subarray(offset, offset + size)));
      offset += size;
    }
    return out;
  }
  return [decodeMessage(buf)];
}

// ---- Encoder (used to send state back to Companion) ----
function padString(str) {
  const raw = Buffer.from(str + '\0', 'utf8');
  const out = Buffer.alloc(Math.ceil(raw.length / 4) * 4);
  raw.copy(out);
  return out;
}

// encode('/path', [1, 2.5, 'text']) -> Buffer. Integers go as 'i', other numbers as 'f'.
function encode(address, args = []) {
  let tags = ',';
  const parts = [];
  for (const v of args) {
    if (typeof v === 'string') { tags += 's'; parts.push(padString(v)); }
    else if (Number.isInteger(v)) { tags += 'i'; const b = Buffer.alloc(4); b.writeInt32BE(v); parts.push(b); }
    else if (typeof v === 'number') { tags += 'f'; const b = Buffer.alloc(4); b.writeFloatBE(v); parts.push(b); }
    else if (v === true) tags += 'T';
    else if (v === false) tags += 'F';
  }
  return Buffer.concat([padString(address), padString(tags), ...parts]);
}

export { decode, encode }

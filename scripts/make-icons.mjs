import { mkdir, writeFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';

const background = [0x12, 0x14, 0x18, 255];
const cards = [
  { color: [0x25, 0x57, 0xc9, 255], cx: 212, cy: 238, angle: -0.28 },
  { color: [0xe9, 0xb4, 0x00, 255], cx: 300, cy: 238, angle: 0.28 },
  { color: [0xea, 0x6a, 0x12, 255], cx: 256, cy: 266, angle: 0 },
];

function insideCard(x, y, card, size) {
  const scale = size / 512;
  const dx = x - card.cx * scale;
  const dy = y - card.cy * scale;
  const cos = Math.cos(card.angle);
  const sin = Math.sin(card.angle);
  const localX = dx * cos + dy * sin;
  const localY = -dx * sin + dy * cos;
  const halfW = 92 * scale;
  const halfH = 126 * scale;
  const radius = 19 * scale;
  const qx = Math.abs(localX) - (halfW - radius);
  const qy = Math.abs(localY) - (halfH - radius);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) <= radius;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function makePng(size, maskable = false) {
  const rowLength = size * 4 + 1;
  const pixels = Buffer.alloc(rowLength * size);
  const scale = size / 512;
  const safeScale = maskable ? 0.8 : 1;
  for (let y = 0; y < size; y++) {
    const row = y * rowLength;
    pixels[row] = 0;
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let color = background;
      // Draw a slightly smaller composition for maskable icon safe-zone compliance.
      for (const card of cards) {
        const scaledCard = { ...card, cx: 256 + (card.cx - 256) * safeScale, cy: 256 + (card.cy - 256) * safeScale, angle: card.angle };
        if (insideCard(px, py, scaledCard, size)) color = card.color;
      }
      const offset = row + 1 + x * 4;
      pixels[offset] = color[0];
      pixels[offset + 1] = color[1];
      pixels[offset + 2] = color[2];
      pixels[offset + 3] = 255;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

await mkdir('public/icons', { recursive: true });
await mkdir('public', { recursive: true });
await writeFile('public/icons/icon-192.png', makePng(192));
await writeFile('public/icons/icon-512.png', makePng(512));
await writeFile('public/icons/icon-maskable-512.png', makePng(512, true));
await writeFile('public/icons/apple-touch-icon.png', makePng(180));
await writeFile('public/favicon.png', makePng(64));

// Genera public/og-image.png (1200 × 630): la imagen que se ve al compartir la app en WhatsApp,
// redes y buscadores. Icono a la izquierda; nombre y descripción de src/app/brand.ts a la derecha.
// Sin dependencias: PNG a mano (como make-icons.mjs) y una fuente de trazos propia para el texto.
// Uso: node scripts/make-og-image.mjs   (hay que repetirlo si cambia el nombre en brand.ts)
import { mkdir, writeFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';
import { BRAND } from '../src/app/brand.ts';

const W = 1200;
const H = 630;
const BG = [0x12, 0x14, 0x18];
const INK = [0xef, 0xed, 0xea];
const MUTE = [0xad, 0xb0, 0xb8];

// Las tres tarjetas del icono (mismas medidas y colores que make-icons.mjs, en un lienzo de 512).
const CARDS = [
  { color: [0x25, 0x57, 0xc9], cx: 212, cy: 238, angle: -0.28 },
  { color: [0xe9, 0xb4, 0x00], cx: 300, cy: 238, angle: 0.28 },
  { color: [0xea, 0x6a, 0x12], cx: 256, cy: 266, angle: 0 },
];
const ART = { x: 60, y: 75, size: 480 }; // caja del dibujo dentro de la imagen

// Fuente de trazos: cada letra son líneas sobre una rejilla de 4 de ancho × 6 de alto (y hacia abajo).
const GLYPHS = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.8, 4], [3.2, 4]]],
  B: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
  C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
  D: [[[0, 0], [0, 6], [2.5, 6], [4, 4.5], [4, 1.5], [2.5, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2.5, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[1, 0], [3, 0]], [[2, 0], [2, 6]], [[1, 6], [3, 6]]],
  J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.5]], [[1.5, 2.7], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3.5], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
  P: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]]],
  Q: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]], [[2.5, 4.5], [4, 6.5]]],
  R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]],
  S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 2.5], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3]], [[4, 0], [2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
  0: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
  1: [[[1, 1.2], [2.2, 0], [2.2, 6]], [[1, 6], [3.4, 6]]],
  2: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]]],
  3: [[[0, 0], [4, 0], [2, 2.5], [3, 2.5], [4, 3.5], [4, 5], [3, 6], [1, 6], [0, 5]]],
  4: [[[3, 6], [3, 0], [0, 4], [4, 4]]],
  5: [[[4, 0], [0, 0], [0, 2.7], [3, 2.7], [4, 3.7], [4, 5], [3, 6], [1, 6], [0, 5]]],
  6: [[[3.5, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]],
  7: [[[0, 0], [4, 0], [1.5, 6]]],
  8: [[[1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3]]],
  9: [[[0.5, 6], [3, 6], [4, 5], [4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [4, 3]]],
  '.': [[[2, 5.7], [2, 6]]],
  '-': [[[1, 3], [3, 3]]],
  ',': [[[2, 5.7], [1.4, 7]]],
};
const PITCH = 6.4; // ancho de cada letra con su espacio, en unidades de la rejilla

/** Convierte un texto en segmentos de recta en píxeles. Mayúsculas siempre; lo que la fuente no tiene, se deja en blanco. */
function layoutText(text, unit, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.toUpperCase().split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length * PITCH * unit > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function strokesFor(line, left, top, unit) {
  const segments = [];
  [...line].forEach((ch, i) => {
    for (const path of GLYPHS[ch] ?? []) {
      for (let k = 0; k + 1 < path.length; k++) {
        const [x1, y1] = path[k];
        const [x2, y2] = path[k + 1];
        segments.push([left + (i * PITCH + x1) * unit, top + y1 * unit, left + (i * PITCH + x2) * unit, top + y2 * unit]);
      }
    }
  });
  return segments;
}

function distanceToSegment(px, py, [x1, y1, x2, y2]) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/** Distancia con signo a una tarjeta redondeada (negativa dentro), en el lienzo de 512. */
function cardDistance(x, y, card) {
  const dx = x - card.cx;
  const dy = y - card.cy;
  const cos = Math.cos(card.angle);
  const sin = Math.sin(card.angle);
  const localX = dx * cos + dy * sin;
  const localY = -dx * sin + dy * cos;
  const radius = 19;
  const qx = Math.abs(localX) - (92 - radius);
  const qy = Math.abs(localY) - (126 - radius);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}

// Bloques de texto: [segmentos, grosor, color]. Se centran en vertical a la derecha del dibujo.
const TEXT_LEFT = 590;
const TEXT_WIDTH = W - TEXT_LEFT - 60;
const TITLE_UNIT = 9;
const DESC_UNIT = 3.6;
const titleLines = layoutText(BRAND.name, TITLE_UNIT, TEXT_WIDTH);
const descLines = layoutText(BRAND.description, DESC_UNIT, TEXT_WIDTH);
// Mejor fallar con un mensaje claro que dibujar una imagen cortada o con letras que faltan.
for (const [lines, unit] of [[titleLines, TITLE_UNIT], [descLines, DESC_UNIT]]) {
  for (const line of lines) {
    const missing = [...line].filter((ch) => ch !== ' ' && !GLYPHS[ch]);
    if (missing.length) throw new Error(`La fuente de trazos no tiene: ${[...new Set(missing)].join(' ')}. Añade el glifo en GLYPHS.`);
    // El último glifo no necesita su espacio final: PITCH * unit de margen.
    if (line.length * PITCH * unit > TEXT_WIDTH + PITCH * unit) throw new Error(`«${line}» no cabe en la imagen: acorta el texto o baja TITLE_UNIT / DESC_UNIT.`);
  }
}
const titleLineHeight = 6 * TITLE_UNIT + 30;
const blockHeight = titleLines.length * titleLineHeight - 30 + 44 + descLines.length * (6 * DESC_UNIT + 12) - 12;
let cursor = (H - blockHeight) / 2;
const blocks = [];
for (const line of titleLines) {
  blocks.push({ segments: strokesFor(line, TEXT_LEFT, cursor, TITLE_UNIT), half: TITLE_UNIT * 0.55, color: INK });
  cursor += titleLineHeight;
}
cursor += 14; // 30 de interlineado ya sumado tras la última línea + 14 = 44 de separación
for (const line of descLines) {
  blocks.push({ segments: strokesFor(line, TEXT_LEFT, cursor, DESC_UNIT), half: DESC_UNIT * 0.5, color: MUTE });
  cursor += 6 * DESC_UNIT + 12;
}
for (const b of blocks) {
  b.box = b.segments.reduce(
    (m, [x1, y1, x2, y2]) => [Math.min(m[0], x1, x2), Math.min(m[1], y1, y2), Math.max(m[2], x1, x2), Math.max(m[3], y1, y2)],
    [Infinity, Infinity, -Infinity, -Infinity],
  );
}

function blend(base, color, coverage) {
  return base.map((v, i) => v + (color[i] - v) * coverage);
}

const scale = ART.size / 512;
const rowLength = W * 4 + 1;
const pixels = Buffer.alloc(rowLength * H);
for (let y = 0; y < H; y++) {
  pixels[y * rowLength] = 0; // filtro «ninguno»
  for (let x = 0; x < W; x++) {
    const px = x + 0.5;
    const py = y + 0.5;
    let color = BG;
    // Tarjetas: la distancia en el lienzo de 512 se pasa a píxeles para suavizar el borde.
    const ax = (px - ART.x) / scale;
    const ay = (py - ART.y) / scale;
    if (ax > 60 && ax < 450 && ay > 60 && ay < 450) {
      for (const card of CARDS) {
        const coverage = Math.max(0, Math.min(1, 0.5 - cardDistance(ax, ay, card) * scale));
        if (coverage > 0) color = blend(color, card.color, coverage);
      }
    }
    for (const b of blocks) {
      const reach = b.half + 1;
      if (px < b.box[0] - reach || px > b.box[2] + reach || py < b.box[1] - reach || py > b.box[3] + reach) continue;
      let nearest = Infinity;
      for (const segment of b.segments) nearest = Math.min(nearest, distanceToSegment(px, py, segment));
      const coverage = Math.max(0, Math.min(1, b.half - nearest + 0.5));
      if (coverage > 0) color = blend(color, b.color, coverage);
    }
    const offset = y * rowLength + 1 + x * 4;
    pixels[offset] = Math.round(color[0]);
    pixels[offset + 1] = Math.round(color[1]);
    pixels[offset + 2] = Math.round(color[2]);
    pixels[offset + 3] = 255;
  }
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

const header = Buffer.alloc(13);
header.writeUInt32BE(W, 0);
header.writeUInt32BE(H, 4);
header[8] = 8; // bits por canal
header[9] = 6; // RGBA
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', header),
  chunk('IDAT', deflateSync(pixels, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

await mkdir('public', { recursive: true });
await writeFile('public/og-image.png', png);
console.log(`public/og-image.png ${W}×${H}, ${(png.length / 1024).toFixed(1)} kB`);

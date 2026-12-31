// Opens a picture the learner picked and reads the words in it, all inside the
// browser. The reader is Tesseract, a free text-recognition program. Its files
// come from PDL itself (see vite.config.js), so nothing about the picture goes
// to another company, and nothing gets saved in the browser.

import { maybePersonal } from "./detect.js";

const TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_FILE = 25 * 1024 * 1024;
const MAX_PIXELS = 2_600_000; // about a full phone screen, and still easy to read
const MIN_CONFIDENCE = 55; // Tesseract scores each word from 0 to 100

export const looksLikePicture = (file) => TYPES.includes(file?.type);

// Draws the picture onto a fresh canvas. That leaves behind anything hidden in the
// file, like where and when a photo was taken.
export async function openPicture(file) {
  if (!looksLikePicture(file)) throw new Error("I can only open PNG, JPEG or WebP pictures. A regular screenshot is usually one of those.");
  if (file.size > MAX_FILE) throw new Error("That picture is too big to open. Try a screenshot instead of a photo.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("I couldn’t open that picture. Try taking the screenshot again.");
  }
  const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (bitmap.width * bitmap.height)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

// Turns Tesseract's answer into the word list detect.js works with.
export function toWords(blocks, width, height, zoom = 1) {
  const words = [];
  let line = 0;
  for (const block of blocks ?? [])
    for (const paragraph of block.paragraphs)
      for (const row of paragraph.lines) {
        for (const { text, confidence, bbox, symbols } of row.words) {
          const x = Math.max(0, Math.floor(bbox.x0 / zoom));
          const y = Math.max(0, Math.floor(bbox.y0 / zoom));
          const w = Math.min(width, Math.ceil(bbox.x1 / zoom)) - x;
          const h = Math.min(height, Math.ceil(bbox.y1 / zoom)) - y;
          if (!text.trim() || w <= 0 || h <= 0) continue;
          const at = symbols?.find((s) => s.text === "@")?.bbox.x0 / zoom; // where the @ is, for an email address
          words.push({ text: text.trim(), line, x, y, w, h, at, unreadable: confidence < MIN_CONFIDENCE });
        }
        line += 1;
      }
  return words;
}

const touches = (a, b, gap = 0) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

// The reader misses white writing on a colored bubble or button, so the picture gets
// read a second time with its colors flipped. Where both found something in the
// same spot, the first one wins unless only the second one is clear.
export function combineReadings(first, second) {
  const kept = first.filter((a) => !(a.unreadable && second.some((b) => !b.unreadable && touches(a, b))));
  const extra = second.filter((b) => !kept.some((a) => touches(a, b)));
  const offset = Math.max(0, ...first.map((w) => w.line + 1));
  return [...kept, ...extra.map((w) => ({ ...w, line: w.line + offset }))];
}

// Finds spots with a lot of fine detail where no words were read: a photo, a logo,
// or writing the reader missed. It looks at how much the brightness changes inside small squares.
export function findUnread({ width, height, data }, words) {
  const size = Math.max(8, Math.round(Math.sqrt(width * height) / 90));
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  const light = (x, y) => {
    const i = (y * width + x) * 4;
    return data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
  };
  const busy = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const box = { x: c * size, y: r * size, w: Math.min(size, width - c * size), h: Math.min(size, height - r * size) };
      if (words.some((w) => touches(box, w, size * 0.5))) continue;
      let [across, down, grain, grainAcross, grainDown] = [0, 0, 0, 0, 0];
      for (let y = box.y + 1; y < box.y + box.h; y++)
        for (let x = box.x + 1; x < box.x + box.w; x++) {
          const dx = Math.abs(light(x, y) - light(x - 1, y));
          const dy = Math.abs(light(x, y) - light(x, y - 1));
          if (dx > 14) across++;
          if (dy > 14) down++;
          if (dx > 2 || dy > 2) grain++;
          if (dx > 2) grainAcross++;
          if (dy > 2) grainDown++;
        }
      const area = box.w * box.h;
      // Letters have edges going both ways, while the side of a button only goes one way.
      // Photos have a little change almost everywhere, while a plain background has none.
      if ((across > area * 0.04 && down > area * 0.02) || (grain > area * 0.3 && Math.min(grainAcross, grainDown) > area * 0.08)) busy[r * cols + c] = 1;
    }
  // Join neighboring squares (up to two apart) into one box.
  const boxes = [];
  for (let start = 0; start < busy.length; start++) {
    if (!busy[start]) continue;
    const queue = [start];
    busy[start] = 0;
    let [c0, r0, c1, r1, count] = [cols, rows, 0, 0, 0];
    while (queue.length) {
      const at = queue.pop();
      const [c, r] = [at % cols, Math.floor(at / cols)];
      [c0, r0, c1, r1, count] = [Math.min(c0, c), Math.min(r0, r), Math.max(c1, c), Math.max(r1, r), count + 1];
      for (let nr = Math.max(0, r - 1); nr <= Math.min(rows - 1, r + 1); nr++)
        for (let nc = Math.max(0, c - 2); nc <= Math.min(cols - 1, c + 2); nc++)
          if (busy[nr * cols + nc]) {
            busy[nr * cols + nc] = 0;
            queue.push(nr * cols + nc);
          }
    }
    // Something this tiny is usually the round corner of a chat bubble. Even a short word is wider.
    if (count < 3 || (c1 - c0 < 3 && r1 - r0 < 3)) continue;
    const [x, y] = [c0 * size, r0 * size];
    boxes.push({ x, y, w: Math.min(width, (c1 + 1) * size) - x, h: Math.min(height, (r1 + 1) * size) - y });
  }
  // One photo can come out as several boxes. Any that touch become one cover.
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, b] = [boxes[i], boxes[j]];
      if (!touches(a, b, size)) continue;
      const [x, y] = [Math.min(a.x, b.x), Math.min(a.y, b.y)];
      boxes[i] = { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
      boxes.splice(j, 1);
      j = i; // it grew, so check it against the others again
    }
  return boxes;
}

// Tells a photo from the icons, lines and blurry writing that also have no words. A photo
// is a good size both ways and full of different colors.
export function isPhoto({ width, height, data }, box) {
  const small = Math.min(width, height) * 0.07;
  if (box.w < small || box.h < small) return false;
  const colors = new Set();
  let colorful = 0;
  let seen = 0;
  const step = Math.max(1, Math.floor(Math.min(box.w, box.h) / 60));
  for (let y = box.y; y < box.y + box.h; y += step)
    for (let x = box.x; x < box.x + box.w; x += step) {
      const i = (y * width + x) * 4;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      seen++;
      if (Math.max(r, g, b) - Math.min(r, g, b) < 24) continue;
      colorful++;
      colors.add(((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4));
    }
  return colorful > seen * 0.25 && colors.size >= 30;
}

// Reads the picture. Returns the words, plus the spots it couldn't read.
export async function readPicture(canvas) {
  const { createWorker, OEM, PSM } = await import("tesseract.js");
  const home = new URL(`${import.meta.env.BASE_URL}reader`, window.location.href).href;
  const { width, height } = canvas;
  const image = canvas.getContext("2d").getImageData(0, 0, width, height);
  const flipped = document.createElement("canvas");
  // Copies one part of the picture, enlarged, with its colors changed to make it easier to read.
  const copyPart = ({ x, y, w, h }, zoom, recolor) => {
    flipped.width = Math.round(w * zoom);
    flipped.height = Math.round(h * zoom);
    const ctx = flipped.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, x, y, w, h, 0, 0, flipped.width, flipped.height);
    const copy = ctx.getImageData(0, 0, flipped.width, flipped.height);
    ctx.putImageData(new ImageData(recolor(copy.data), flipped.width, flipped.height), 0, 0);
  };
  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: `${home}/worker.min.js`,
    corePath: home,
    langPath: home,
    workerBlobURL: false,
    cacheMethod: "none",
  });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    const read = async (source, w = width, h = height, zoom = 1) =>
      toWords((await worker.recognize(source, {}, { blocks: true, text: false })).data.blocks, w, h, zoom);
    const first = await read(canvas);
    copyPart({ x: 0, y: 0, w: width, h: height }, 1, flipColors);
    let words = combineReadings(first, await read(flipped));
    // Pale writing, and small writing on a button, gets one more try up close with stronger
    // contrast. It only counts if every bit comes out clear. If it doesn't, but it looks
    // like an email address or a long number, the whole spot gets covered to be safe.
    const personal = [];
    const lines = findUnread(image, words).filter((box) => box.w > box.h * 2 && box.h < height * 0.1).slice(0, 12);
    for (const box of lines) {
      copyPart(box, 3, boostContrast);
      const close = (await read(flipped, box.w, box.h, 3)).map((word) => ({ ...word, x: word.x + box.x, y: word.y + box.y, at: word.at + box.x }));
      const more = combineReadings(words, close);
      const clear = close.length > 0 && !close.some((word) => word.unreadable) && !findUnread(image, more).some((left) => touches(left, box));
      if (clear) words = more;
      else if (maybePersonal(close.map((word) => word.text).join(" "))) personal.push(box);
    }
    // The reader sometimes "sees" a blurry letter or two inside a photo, so those don't count here.
    const photos = findUnread(image, words.filter((word) => !word.unreadable)).filter((box) => isPhoto(image, box));
    const others = findUnread(image, words).filter((box) => !photos.some((photo) => touches(box, photo)));
    return { words, unread: [...photos.map((box) => ({ ...box, photo: true })), ...others.map((box) => ({ ...box, personal: personal.some((p) => touches(box, p)) }))] };
  } finally {
    await worker.terminate();
    flipped.width = 0;
  }
}

export function flipColors(data) {
  const out = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    // Plain gray, stretched so pale writing on a mid-tone color stands out.
    const light = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
    out[i] = out[i + 1] = out[i + 2] = light > 200 ? 0 : 255;
    out[i + 3] = 255;
  }
  return out;
}

// Stretches faint writing to dark on white, whichever way around it started.
export function boostContrast(data) {
  const light = [];
  for (let i = 0; i < data.length; i += 4) light.push(data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11);
  const sorted = Float64Array.from(light).sort();
  const at = (part) => sorted[Math.round(part * (sorted.length - 1))];
  const [low, middle, high] = [at(0.01), at(0.5), at(0.99)];
  const flip = middle - low < high - middle; // the background is the darker side
  const out = new Uint8ClampedArray(data.length);
  light.forEach((value, i) => {
    const stretched = ((value - low) / Math.max(1, high - low)) * 255;
    out.set([0, 0, 0].fill(flip ? 255 - stretched : stretched), i * 4);
    out[i * 4 + 3] = 255;
  });
  return out;
}

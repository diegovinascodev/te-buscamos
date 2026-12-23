import { FRAME, PhotoEdit, Size, angle, scale, toneTable } from './crop';

/** The photo as pixels in memory. Redrawing it drops the file's metadata, GPS position included. */
export interface Photo extends Size { canvas: HTMLCanvasElement; blurred: HTMLCanvasElement; }
const MAX_SIDE = 2400;

export function newCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}

export async function openPhoto(file: Blob): Promise<Photo> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = newCanvas(bitmap.width * k, bitmap.height * k), ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return { canvas, blurred: blur(canvas), w: canvas.width, h: canvas.height };
}

/** Shrinks the photo to a few pixels, so what is covered cannot be recovered from the flyer. */
function blur(source: HTMLCanvasElement): HTMLCanvasElement {
  const tiny = newCanvas(source.width / Math.max(source.width / 28, 1), source.height / Math.max(source.width / 28, 1));
  const t = tiny.getContext('2d')!;
  t.imageSmoothingQuality = 'high';
  // Halving step by step averages every pixel instead of picking a few.
  let from = source;
  while (from.width / 2 > tiny.width) {
    const half = newCanvas(from.width / 2, from.height / 2);
    half.getContext('2d')!.drawImage(from, 0, 0, half.width, half.height);
    from = half;
  }
  t.drawImage(from, 0, 0, tiny.width, tiny.height);
  return tiny;
}

/** Draws the edited photo into a 4:5 canvas `width` pixels wide. */
export function renderPhoto(photo: Photo, e: PhotoEdit, width: number, into = newCanvas(width, 1)): HTMLCanvasElement {
  const w = Math.round(width), h = Math.round((width * FRAME.h) / FRAME.w), ctx = into.getContext('2d', { willReadFrequently: true })!;
  if (into.width !== w || into.height !== h) { into.width = w; into.height = h; }
  const s = scale(e, photo, w);
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(w / 2, h / 2); ctx.rotate(angle(e)); ctx.scale(s, s); ctx.translate(-e.center.x * photo.w, -e.center.y * photo.h);
  ctx.drawImage(photo.canvas, 0, 0);
  if (e.smudges.length) {
    ctx.beginPath();
    for (const m of e.smudges) { ctx.moveTo((m.x + m.r) * photo.w, m.y * photo.h); ctx.arc(m.x * photo.w, m.y * photo.h, m.r * photo.w, 0, 2 * Math.PI); }
    ctx.clip();
    ctx.drawImage(photo.blurred, 0, 0, photo.w, photo.h);
  }
  ctx.restore();
  if (e.light || e.contrast) {
    const image = ctx.getImageData(0, 0, w, h), d = image.data, table = toneTable(e.light, e.contrast);
    for (let i = 0; i < d.length; i += 4) { d[i] = table[d[i]]; d[i + 1] = table[d[i + 1]]; d[i + 2] = table[d[i + 2]]; }
    ctx.putImageData(image, 0, 0);
  }
  return into;
}

/** Brightness histogram of what is inside the frame. */
export function histogram(photo: Photo, e: PhotoEdit): number[] {
  const c = renderPhoto(photo, { ...e, light: 0, contrast: 0 }, 160), d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  const h = Array<number>(256).fill(0);
  for (let i = 0; i < d.length; i += 4) h[Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114)]++;
  return h;
}

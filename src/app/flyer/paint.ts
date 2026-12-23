import { FIGURE, figureUrl } from '../core/figure';
import { Person } from '../core/person';
import { newCanvas } from '../photo/photo';
import { mapPicture, mapReady } from './map-picture';
import { FONT, FormatId, Measure, Plan, planFlyer, planFound, wrap } from './plan';

/** Everything needed to draw one flyer. The preview and the download use the same one. */
export interface Art { plan: Plan; photo: HTMLCanvasElement | null; figure: string; }

let pen: CanvasRenderingContext2D | null | undefined;
export const measure: Measure = (text, size, weight) => {
  pen ??= newCanvas(1, 1).getContext('2d');
  if (!pen) return text.length * size * 0.52;
  pen.font = `${weight} ${size}px ${FONT}`;
  return pen.measureText(text).width;
};
export const loadFonts = async (): Promise<unknown> => Promise.all([400, 600, 800].map((w) => document.fonts.load(`${w} 40px 'Atkinson Hyperlegible Next'`, '¿Viste a ñ?')));

export function flyerArt(p: Person, photo: HTMLCanvasElement | null, format: FormatId): Art {
  const plan = planFlyer(p, !!photo, format, measure);
  return { plan, photo, figure: plan.figure ? figureUrl(p) : '' };
}
export const foundArt = (name: string, format: FormatId): Art => ({ plan: planFound(name, format, measure), photo: null, figure: '' });

const loaded = new Map<string, Promise<HTMLImageElement>>();
function loadImage(url: string): Promise<HTMLImageElement> {
  let image = loaded.get(url);
  if (!image) {
    const img = new Image();
    img.src = url;
    image = img.decode().then(() => img);
    if (loaded.size > 8) loaded.clear();
    loaded.set(url, image);
  }
  return image;
}

/** The figure cut out with a white edge, to stand it in front of a photo. */
function outlined(img: HTMLImageElement, w: number, h: number): { canvas: HTMLCanvasElement; pad: number } {
  const pad = Math.ceil(h * 0.016), canvas = newCanvas(w + pad * 2, h + pad * 2), c = canvas.getContext('2d')!;
  for (let i = 0; i < 24; i++) c.drawImage(img, pad + pad * Math.cos((i * Math.PI) / 12), pad + pad * Math.sin((i * Math.PI) / 12), w, h);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.globalCompositeOperation = 'source-over';
  c.drawImage(img, pad, pad, w, h);
  return { canvas, pad };
}

function label(c: CanvasRenderingContext2D, text: string, x: number, y: number, w: number): void {
  const size = w * 0.055, pad = size * 0.55;
  c.font = `600 ${size}px ${FONT}`; c.textBaseline = 'alphabetic';
  c.fillStyle = '#1a1f3d'; c.fillRect(x, y, c.measureText(text).width + pad * 2, size * 1.6);
  c.fillStyle = '#ffffff'; c.fillText(text, x + pad, y + size * 1.13);
}
/** The license asks for this text, readable and next to the map. */
function credit(c: CanvasRenderingContext2D, text: string, x: number, bottom: number, w: number, size: number): void {
  const rows = wrap(text, size, 400, w - size, measure), h = rows.length * size * 1.2 + size * 0.6;
  c.fillStyle = 'rgba(20, 22, 42, .72)'; c.fillRect(x, bottom - h, w, h);
  c.font = `400 ${size}px ${FONT}`; c.fillStyle = '#ffffff';
  rows.forEach((r, i) => c.fillText(r, x + size * 0.5, bottom - h + size * (1.15 + i * 1.2)));
}

const circle = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fillStyle = color; c.fill(); };

/** On screen the flyer appears at once and the map joins when it arrives. Fails if the map does. */
export async function preview(target: HTMLCanvasElement, art: Art, stillWanted: () => boolean): Promise<void> {
  if (art.plan.map && !mapReady(art.plan.map)) await paint(target, art, stillWanted, false);
  if (stillWanted()) await paint(target, art, stillWanted);
}

export async function paint(target: HTMLCanvasElement, art: Art, stillWanted: () => boolean = () => true, withMap = true): Promise<void> {
  const { plan } = art, img = art.figure ? await loadImage(art.figure) : null, map = plan.map && withMap ? await mapPicture(plan.map) : null;
  const c = target.getContext('2d');
  if (!c || !stillWanted()) return;
  if (target.width !== plan.w || target.height !== plan.h) { target.width = plan.w; target.height = plan.h; }
  const sky = c.createLinearGradient(0, 0, 0, plan.floor);
  sky.addColorStop(0, plan.sky.top); sky.addColorStop(1, plan.sky.bottom);
  c.fillStyle = sky; c.fillRect(0, 0, plan.w, plan.h);
  c.fillStyle = '#ffffff'; c.fillRect(0, plan.floor, plan.w, plan.h - plan.floor);

  const edge = Math.round(plan.w * 0.008);
  if (plan.map) {
    const m = plan.map;
    c.fillStyle = '#ffffff'; c.fillRect(m.x - edge, m.y - edge, m.w + edge * 2, m.h + edge * 2);
    if (map) c.drawImage(map, m.x, m.y, m.w, m.h); else { c.fillStyle = '#3c4a40'; c.fillRect(m.x, m.y, m.w, m.h); }
    label(c, m.label, m.x + m.covered, m.y, m.w);
    credit(c, m.credit, m.x + m.covered, m.y + m.h, m.w - m.covered, m.w * 0.0275);
  }
  if (plan.photo && art.photo) {
    const { x, y, w, h } = plan.photo;
    c.fillStyle = '#ffffff'; c.fillRect(x - edge, y - edge, w + edge * 2, h + edge * 2);
    // Same 4:5 frame in every size; if a size is a little shorter, it trims the bottom.
    c.imageSmoothingQuality = 'high';
    c.drawImage(art.photo, 0, 0, art.photo.width, Math.min(art.photo.height, (art.photo.width * h) / w), x, y, w, h);
  }
  if (plan.figure && img) {
    const k = plan.figure.h / (FIGURE.floor + 6), w = FIGURE.w * k, h = FIGURE.h * k, x = plan.figure.x - w / 2, y = plan.figure.foot - (FIGURE.floor - FIGURE.top) * k;
    if (plan.figure.outlined) { const o = outlined(img, w, h); c.drawImage(o.canvas, x - o.pad, y - o.pad); }
    else {
      c.fillStyle = 'rgba(20, 22, 42, .25)'; c.beginPath(); c.ellipse(plan.figure.x, plan.figure.foot + 2, plan.figure.h * 0.13, plan.figure.h * 0.014, 0, 0, 2 * Math.PI); c.fill();
      c.drawImage(img, x, y, w, h);
    }
  }
  c.textBaseline = 'alphabetic';
  for (const t of plan.texts) { c.font = `${t.weight} ${t.size}px ${FONT}`; c.fillStyle = t.ink; c.fillText(t.text, t.x, t.y); }
  for (const m of plan.marks) {
    circle(c, m.x, m.y, m.r * 1.25, '#ffffff'); circle(c, m.x, m.y, m.r, '#1a1f3d');
    c.font = `800 ${m.r * 1.25}px ${FONT}`; c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.fillText(String(m.n), m.x, m.y + m.r * 0.44); c.textAlign = 'left';
  }
}

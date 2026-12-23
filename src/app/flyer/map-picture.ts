import { newCanvas } from '../photo/photo';

/** A piece of satellite map for the flyer. `cx`, `cy` and `r` are the search area, in pixels of the picture. */
export interface MapView { at: [number, number]; radius: number; w: number; h: number; cx: number; cy: number; r: number; }
export interface Tile { url: string; x: number; y: number; size: number; }

/** Free for non-commercial use, with this exact text next to the map: cloudless.eox.at/license-non-commercial */
export const MAP_CREDIT = 'EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025).';
export const SATELLITE = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg';
export const NAMES = 'https://tiles.maps.eox.at/wmts/1.0.0/overlay_base_bright_3857/default/g/{z}/{y}/{x}.png';
/** Both layers stop here: one pixel is about 10 meters. */
export const MAX_TILE_ZOOM = 14;

const TILE = 256, EARTH = 156543.03392;
function world([lat, lon]: [number, number], z: number): [number, number] {
  const n = TILE * 2 ** z, a = (lat * Math.PI) / 180;
  return [((lon + 180) / 360) * n, ((1 - Math.asinh(Math.tan(a)) / Math.PI) / 2) * n];
}

/** Which tiles cover the picture, and where each one goes. `stretch` above 1 makes the names bigger. */
export function tilesFor(v: MapView, template: string, stretch: number): Tile[] {
  const wanted = Math.log2((EARTH * Math.cos((v.at[0] * Math.PI) / 180)) / ((v.radius * 1000) / v.r));
  const z = Math.max(3, Math.min(MAX_TILE_ZOOM, Math.ceil(wanted - Math.log2(stretch)))), k = 2 ** (wanted - z), size = TILE * k;
  const [x, y] = world(v.at, z), left = v.cx - x * k, top = v.cy - y * k, n = 2 ** z, tiles: Tile[] = [];
  for (let i = Math.floor(-left / size); i * size + left < v.w; i++) for (let j = Math.floor(-top / size); j * size + top < v.h; j++) {
    if (j < 0 || j >= n) continue;
    tiles.push({ url: template.replace('{z}', `${z}`).replace('{x}', `${((i % n) + n) % n}`).replace('{y}', `${j}`), x: left + i * size, y: top + j * size, size });
  }
  return tiles;
}

async function draw(c: CanvasRenderingContext2D, tiles: Tile[]): Promise<void> {
  const images = await Promise.all(tiles.map(async (t) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = t.url; await i.decode(); return i; }));
  // Half a pixel of overlap hides the seams between tiles.
  images.forEach((i, n) => { const t = tiles[n]; c.drawImage(i, t.x, t.y, t.size + 0.6, t.size + 0.6); });
}

async function make(v: MapView): Promise<HTMLCanvasElement> {
  const canvas = newCanvas(v.w, v.h), c = canvas.getContext('2d')!, names = newCanvas(v.w, v.h);
  c.imageSmoothingQuality = 'high';
  await Promise.all([draw(c, tilesFor(v, SATELLITE, 1)), draw(names.getContext('2d')!, tilesFor(v, NAMES, 1.35)).catch(() => undefined)]);
  // Satellite pictures are dark on paper and on phones, so this one is lit a little.
  c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255, 255, 255, .55)'; c.fillRect(0, 0, v.w, v.h); c.globalCompositeOperation = 'source-over';
  // The area stays bright and the rest goes darker.
  c.beginPath(); c.rect(0, 0, v.w, v.h); c.arc(v.cx, v.cy, v.r, 0, 2 * Math.PI, true); c.fillStyle = 'rgba(20, 22, 42, .42)'; c.fill();
  c.drawImage(names, 0, 0);
  const ring = (r: number, width: number, color: string) => { c.beginPath(); c.arc(v.cx, v.cy, r, 0, 2 * Math.PI); c.lineWidth = width; c.strokeStyle = color; c.stroke(); };
  const dot = (r: number, color: string) => { c.beginPath(); c.arc(v.cx, v.cy, r, 0, 2 * Math.PI); c.fillStyle = color; c.fill(); };
  const u = v.w / 420;
  ring(v.r, 5 * u, '#ffc93c'); dot(15 * u, '#ffffff'); dot(11 * u, '#c4281c');
  return canvas;
}

const made = new Map<string, { picture: Promise<HTMLCanvasElement>; ready: boolean }>();
const key = (v: MapView) => [...v.at, v.radius, v.w, v.h, v.cx, v.cy, v.r].map((n) => n.toFixed(5)).join();
export const mapReady = (v: MapView): boolean => made.get(key(v))?.ready ?? false;
export function mapPicture(v: MapView): Promise<HTMLCanvasElement> {
  const k = key(v), old = made.get(k);
  if (old) return old.picture;
  if (made.size > 8) made.clear();
  const entry = { picture: make(v), ready: false };
  made.set(k, entry);
  entry.picture.then(() => (entry.ready = true), () => made.delete(k));
  return entry.picture;
}

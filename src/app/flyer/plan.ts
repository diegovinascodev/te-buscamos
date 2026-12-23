import { t as say } from '../core/lang';
import { PARTS, Person, clothesKnown } from '../core/person';
import { Sky, hourOf, skyAt } from '../core/time';
import { flyerText, nameLines } from '../core/words';
import { MAP_CREDIT, MapView } from './map-picture';

/**
 * Decides where everything goes on the flyer. It only needs a way to measure text,
 * so the tests can check every size without a real canvas.
 */
export const FONT = "'Atkinson Hyperlegible Next', 'Helvetica Neue', Arial, sans-serif";
export type FormatId = 'post' | 'story' | 'poster';
interface Format {
  w: number; h: number;
  /** Margin, height of the white strip with the phones, top of the headline. */
  m: number; base: number; top: number;
  fs: number; name: number; call: number;
  /** With a map: width of the column on the right and height of the photo in it. */
  side: number; tall: number;
  /** Without a map, the photo or the drawing has all the room. */
  photo: { x: number; w: number }; drawing: { x: number; h: number; text: number };
}
export const FORMATS: Record<FormatId, Format> = {
  post: { w: 1080, h: 1080, m: 56, base: 200, top: 56, fs: 36, name: 160, call: 68, side: 424, tall: 478, photo: { x: 582, w: 442 }, drawing: { x: 845, h: 750, text: 530 } },
  story: { w: 1080, h: 1920, m: 72, base: 380, top: 150, fs: 46, name: 200, call: 84, side: 456, tall: 570, photo: { x: 528, w: 480 }, drawing: { x: 805, h: 930, text: 440 } },
  poster: { w: 1275, h: 1650, m: 80, base: 290, top: 80, fs: 46, name: 210, call: 98, side: 500, tall: 610, photo: { x: 645, w: 550 }, drawing: { x: 965, h: 1050, text: 580 } },
};
export const FORMAT_IDS = Object.keys(FORMATS) as FormatId[];
const GAP = 22;

export type Measure = (text: string, size: number, weight: number) => number;
export interface TextItem { text: string; x: number; y: number; size: number; weight: 400 | 600 | 800; ink: string; width: number; }
export interface Box { x: number; y: number; w: number; h: number; }
export interface Plan {
  w: number; h: number; sky: Sky; floor: number;
  photo: Box | null;
  /** `covered`: how much of its left side is behind the drawing. */
  map: (MapView & { x: number; y: number; covered: number; label: string; credit: string }) | null;
  figure: { x: number; h: number; foot: number; outlined: boolean } | null;
  marks: { x: number; y: number; r: number; n: number }[];
  texts: TextItem[];
  /** All the words, for people who use a screen reader. */
  alt: string;
}
const INK = '#1a1f3d';

export function wrap(text: string, size: number, weight: number, max: number, measure: Measure): string[] {
  const rows: string[] = [];
  let row = '';
  for (const word of text.split(/ +/)) {
    const next = row ? `${row} ${word}` : word;
    if (row && measure(next, size, weight) > max) { rows.push(row); row = word; } else row = next;
  }
  if (row) rows.push(row);
  return rows;
}
const shrink = (size: number, text: string, weight: number, max: number, measure: Measure): number => { while (size > 20 && measure(text, size, weight) > max) size -= 1; return size; };

export function planFlyer(p: Person, withPhoto: boolean, id: FormatId, measure: Measure): Plan {
  const f = FORMATS[id], words = say().flyer, t = flyerText(p), sky = skyAt(hourOf(p.time)), floor = f.h - f.base, full = f.w - 2 * f.m;
  const story = id === 'story', withMap = p.showMap && !!p.point, sticker = withPhoto && p.showDrawing && clothesKnown(p);
  const texts: TextItem[] = [];
  const write = (text: string, x: number, y: number, size: number, weight: TextItem['weight'], ink = sky.ink) =>
    texts.push({ text, x, y, size, weight, ink, width: measure(text, size, weight) });

  // Headline
  const right = f.w - f.m - f.side;
  const headline = story ? full : id === 'post' && withMap ? right - f.m - 32 : withPhoto || withMap ? full : f.drawing.text;
  const name = t.name || '…', lines = nameLines(name);
  if (lines.length > 1 && measure(`${name}?`, f.name * 0.7, 800) <= headline) lines.splice(0, 2, name);
  lines[lines.length - 1] += '?';
  let size = f.name * (lines.length > 1 ? 0.7 : 1);
  while (size > 30 && lines.some((l) => measure(l, size, 800) > headline)) size -= 2;
  let y = f.top + f.fs * (p.invented ? 2.5 : 1.3);
  if (p.invented) { const note = words.invented; write(note, f.m, f.top + f.fs * 0.5, shrink(f.fs * 0.72, note, 600, headline, measure), 600); }
  write(words.ask, f.m, y, f.fs * 1.6, 600);
  y += f.fs * 0.35 + size * 0.86;
  lines.forEach((l, i) => { if (i) y += size * 0.98; write(l, f.m - size * 0.04, y, size, 800); });
  const headEnd = y + size * 0.22;

  // The person and the map of the area
  let person: Box, map: Box | null = null;
  if (!withMap) { const h = Math.min(f.photo.w * 1.25, floor - headEnd - 14); person = { x: story && !sticker ? f.m : f.photo.x, y: floor - h, w: f.photo.w, h }; }
  else if (story) { person = { x: f.m, y: floor - f.tall, w: f.side, h: f.tall }; map = { ...person, x: right }; }
  else {
    person = { x: right, y: id === 'post' ? f.top : headEnd + f.fs * 0.5, w: f.side, h: f.tall };
    const top = person.y + person.h + GAP;
    map = { x: right, y: top, w: f.side, h: floor - top };
  }
  let figure: Plan['figure'] = null;
  if (!withPhoto) figure = !map ? { x: f.drawing.x, h: f.drawing.h, foot: floor, outlined: false }
    : { x: person.x + person.w / 2, h: story ? person.h : map.y - person.y, foot: story ? floor : map.y, outlined: false };
  // Next to a photo, a small drawing shows the clothes. It stands where the photo and the map meet.
  else if (sticker) figure = !map ? (story ? { x: 290, h: 560, foot: floor, outlined: true } : { x: person.x + 4, h: person.h * 0.66, foot: floor, outlined: true })
    : { x: story ? right - 12 : right + 10, h: (story ? 0.7 : id === 'post' ? 0.76 : 0.8) * f.tall, foot: floor, outlined: true };

  let view: Plan['map'] = null;
  if (map) {
    const covered = figure?.outlined ? figure.x + figure.h * 0.18 - map.x : 0, w = map.w - covered;
    view = { ...map, covered, at: p.point!, radius: p.radius, cx: covered + w / 2, cy: map.h * 0.48, r: Math.min(w * 0.44, map.h * 0.35), label: words.zone, credit: `${MAP_CREDIT} ${words.credit}: © OpenStreetMap` };
  }

  // Details: they start big and shrink until they fit.
  const above = story && (withPhoto || !!map);
  const column = above ? full : !withPhoto && !map ? f.drawing.text : (figure?.outlined ? figure.x - figure.h * 0.18 - 12 : person.x - 32) - f.m;
  const numbered = !withPhoto && p.marks.some((m) => m.text.trim());
  const blocks = [t.traits, t.clothes, ...t.marks.map((m, i) => `${numbered ? `${i + 1}. ` : ''}${m}.`), t.extra, t.lastSeen].filter(Boolean);
  const top = headEnd + f.fs * (above || id === 'post' ? 1.35 : 1.6), limit = above ? person.y - f.fs * 1.1 : floor - f.m * 0.6;
  let body = Math.round(f.fs * 1.25), rows: string[][];
  const weight = (i: number) => (i === blocks.length - 1 ? 600 : 400);
  for (;;) {
    rows = blocks.map((b, i) => wrap(b, body, weight(i), column, measure));
    const height = rows.reduce((n, r) => n + r.length * body * 1.24 + body * 0.5, 0) - body * 0.74;
    if (body <= 18 || (top + height <= limit && rows.every((r, i) => r.every((l) => measure(l, body, weight(i)) <= column)))) break;
    body -= 1;
  }
  y = top;
  rows.forEach((r, i) => { r.forEach((l) => { write(l, f.m, y, body, weight(i)); y += body * 1.24; }); y += body * 0.5; });

  // Who to call. 123 is always there, and the family's own phone goes under it.
  const call = shrink(f.call, t.call, 800, full, measure), room = story ? f.base * 0.66 : f.base;
  const second = t.contacts ? `${t.contacts}.` : words.quiet(p.police.trim()), strong = t.contacts ? 600 : 400;
  let small = Math.round(call * (t.contacts ? 0.68 : 0.54)), under: string[];
  for (;;) {
    under = wrap(second, small, strong, full, measure);
    if (small <= 20 || (under.length <= 2 && call * 1.1 + under.length * small * 1.22 <= room * 0.86 && under.every((l) => measure(l, small, strong) <= full))) break;
    small -= 1;
  }
  let line = floor + (room - call * 0.74 - under.length * small * 1.22) / 2 + call * 0.74;
  write(t.call, f.m, line, call, 800, INK);
  line += small * 0.06;
  under.forEach((l) => { line += small * 1.22; write(l, f.m, line, small, strong, INK); });

  const k = figure ? figure.h / 520 : 0;
  const marks = !numbered || !figure ? [] : p.marks.filter((m) => m.text.trim()).map((m, i) => ({
    n: i + 1, r: Math.max(15, 12 * k), x: figure.x + (PARTS[m.part].x - 120) * k, y: figure.foot + (PARTS[m.part].y - 514) * k,
  }));
  return { w: f.w, h: f.h, sky, floor, photo: withPhoto ? person : null, map: view, figure, marks, texts, alt: `${words.alt}: ${words.ask} ${name}? ${blocks.join(' ')} ${t.call} ${t.contacts}`.trim() };
}

/** The flyer that closes the search: no place, no details. */
export function planFound(name: string, id: FormatId, measure: Measure): Plan {
  const f = FORMATS[id], words = say().found, sky = skyAt(6), floor = f.h - f.base, full = f.w - 2 * f.m, texts: TextItem[] = [];
  const write = (text: string, y: number, size: number, weight: TextItem['weight']) => texts.push({ text, x: f.m, y, size, weight, ink: INK, width: measure(text, size, weight) });
  const lines = nameLines(name.trim() || '…');
  let size = f.name * 1.15;
  while (size > 30 && lines.some((l) => measure(l, size, 800) > full)) size -= 2;
  const second = shrink(f.fs * 3.6, words.line, 800, full, measure), block = lines.length * size * 0.98 + second * 1.1;
  let y = f.top + (floor - f.top - block) / 2 + size * 0.75;
  lines.forEach((l, i) => { if (i) y += size * 0.98; write(l, y, size, 800); });
  write(words.line, y + second * 1.2, second, 800);
  const thanks = shrink(f.call, words.thanks, 800, full, measure), line = floor + (id === 'story' ? f.base * 0.3 : f.base * 0.47);
  write(words.thanks, line, thanks, 800);
  write(words.old, line + thanks * 0.8, f.fs, 400);
  return { w: f.w, h: f.h, sky, floor, photo: null, map: null, figure: null, marks: [], texts, alt: `${name.trim()} ${words.line} ${words.thanks}` };
}

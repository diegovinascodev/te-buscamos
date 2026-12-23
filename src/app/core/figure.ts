import { COLORS, HAIR_COLORS, ItemId, Person, SKINS, hexOf } from './person';

/**
 * Draws the person (240 x 520) wearing the clothes the family picked.
 * No face on purpose: that is what the photo is for. What nobody has said stays
 * in plain gray-blue, so the drawing never invents a garment or a color.
 * The string is built from the catalogs and checked hex colors, never from typed text.
 */
const UNKNOWN = '#98a2bb', UNKNOWN_SKIN = '#c3cadb';
interface Look { hair: string; hairHex: string; skinHex: string; top: string; topHex: string; bottom: string; bottomHex: string; shoes: string; shoesHex: string; items: ItemId[]; itemHex: (id: ItemId) => string; }
const lookOf = (p: Person): Look => ({
  hair: !p.hair.kind || p.hair.kind === 'other' ? 'short' : p.hair.kind, hairHex: hexOf(p.hair.tint, HAIR_COLORS, dark(UNKNOWN, 0.12)),
  skinHex: p.skin === null ? UNKNOWN_SKIN : SKINS[p.skin],
  top: p.top.kind ?? 'other', topHex: hexOf(p.top.tint, COLORS, UNKNOWN), bottom: p.bottom.kind ?? 'other', bottomHex: hexOf(p.bottom.tint, COLORS, dark(UNKNOWN, 0.1)),
  shoes: p.shoes.kind ?? 'other', shoesHex: hexOf(p.shoes.tint, COLORS, dark(UNKNOWN, 0.3)),
  items: p.items, itemHex: (id) => hexOf(p.itemTints[id], COLORS, dark(UNKNOWN, 0.2)),
});
function mix(hex: string, other: string, t: number): string {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex), b = n(other);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const dark = (h: string, t = 0.22) => mix(h, '#14162a', t);
const light = (h: string, t = 0.25) => mix(h, '#ffffff', t);
const line = (d: string, color: string, width: number, cap = 'round') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;

const ARM_R = 'M78 136C67 176 60 216 61 268', ARM_L = 'M162 136C174 174 182 214 178 266';
const SHORT_R = 'M78 136C73 153 69 168 67 184', SHORT_L = 'M162 136C168 153 172 168 175 184';
const LONG_R = 'M78 136C67 176 61 212 61 252', LONG_L = 'M162 136C174 174 181 210 178 250';
const TORSO = 'M103 110C90 114 77 118 69 131C75 172 80 212 81 264H159C160 212 165 172 171 131C163 118 150 114 137 110C132 121 108 121 103 110Z';

function hair(c: Look, back: boolean): string {
  if (c.hair === 'bald') return '';
  const h = c.hairHex, l = light(h, 0.14);
  if (back) {
    if (c.hair === 'long') return fill('M88 54C78 96 76 140 84 172C96 180 144 180 156 172C164 140 162 96 152 54Z', dark(h, 0.25));
    if (c.hair === 'curly') return `<g fill="${dark(h, 0.2)}"><circle cx="87" cy="52" r="21"/><circle cx="153" cy="52" r="21"/><circle cx="84" cy="80" r="18"/><circle cx="156" cy="80" r="18"/><circle cx="120" cy="28" r="34"/></g>`;
    if (c.hair === 'bun') return `<circle cx="120" cy="8" r="15" fill="${dark(h, 0.15)}"/>`;
    return '';
  }
  if (c.hair === 'shaved') return `<path d="M91 52C89 28 103 16 120 16C137 16 151 28 149 52C145 38 136 32 120 32C104 32 95 38 91 52Z" fill="${h}" opacity=".72"/>`;
  if (c.hair === 'short') return fill('M89 62C82 28 99 10 122 10C145 10 158 29 151 62C149 51 146 45 139 38C124 45 107 43 98 40C93 46 91 53 89 62Z', h) + line('M102 24C111 18 124 17 134 21', l, 3);
  if (c.hair === 'curly') return `<g fill="${h}"><circle cx="97" cy="32" r="15"/><circle cx="113" cy="21" r="17"/><circle cx="131" cy="21" r="17"/><circle cx="145" cy="34" r="14"/><circle cx="90" cy="47" r="10"/><circle cx="151" cy="48" r="10"/></g>`;
  if (c.hair === 'bun') return fill('M89 58C84 26 100 11 120 11C140 11 156 26 151 58C146 42 136 33 120 33C104 33 94 42 89 58Z', h) + line('M104 27C108 20 114 16 119 15M136 27C132 20 126 16 121 15', l, 2.5);
  return fill('M87 74C78 28 98 9 120 9C142 9 162 28 153 74C151 52 142 38 122 27C104 38 91 50 87 74Z', h) + line('M121 26C132 31 141 39 146 50', l, 2.5);
}

function shoes(c: Look): string {
  const h = c.shoesHex, sole = c.shoes === 'sneakers' ? '#ffffff' : dark(h, 0.45);
  const one = (e: number) => {
    const g = (x: string) => `<g transform="translate(${e < 0 ? 98 : 142} 0) scale(${e} 1)">${x}</g>`;
    if (c.shoes === 'sandals') return g(fill('M-13 486C-14 500 -4 509 10 509H22C25 503 18 496 13 487Z', c.skinHex) + fill('M-13 507H25V513H-13Z', dark(h, 0.2)) + line('M-10 494C0 499 8 500 17 500M-2 487L6 507', h, 5));
    const foot = 'M-14 483C-15 494 -15 503 -14 509H27C28 500 21 496 14 484Z';
    const shaft = c.shoes === 'boots' ? fill('M-15 440H15C15 460 15 476 16 492H-15Z', h) + line('M-15 446H15', light(h, 0.2), 4, 'butt') : '';
    const laces = c.shoes === 'sneakers' ? line('M4 490L11 486M8 495L16 491', dark(h, 0.3) === h ? '#fff' : light(h, 0.55), 2.5) : '';
    return g(shaft + fill(foot, h) + fill('M-15 506H28C28 511 26 514 23 514H-12C-15 514 -15 510 -15 506Z', sole) + laces);
  };
  return one(-1) + one(1);
}

function bottom(c: Look): string {
  if (c.top === 'dress') return '';
  const h = c.bottomHex, s = dark(h), l = light(h, 0.2);
  if (c.bottom === 'skirt') return fill('M82 244H158C165 300 174 352 179 394C150 405 90 405 61 394C66 352 75 300 82 244Z', h) + line('M100 262C96 312 92 356 88 398M140 262C144 312 148 356 152 398M120 262V401', s, 2);
  if (c.bottom === 'shorts') return fill('M81 246H159C165 284 166 322 165 354C152 358 138 358 126 354C126 336 123 318 120 304C117 318 114 336 114 354C102 358 88 358 75 354C74 322 75 284 81 246Z', h) + line('M120 262V303', s, 2);
  let x = fill('M81 246H159C166 310 165 410 160 492H126C127 420 125 352 120 306C115 352 113 420 114 492H80C75 410 74 310 81 246Z', h) + line('M120 262V306', s, 2);
  if (c.bottom === 'jeans') x += line('M88 262C92 272 98 275 105 275M152 262C148 272 142 275 135 275', l, 2) + line('M81 485H113M127 485H159', l, 3, 'butt');
  if (c.bottom === 'joggers') x += line('M87 266C83 340 84 420 88 486M153 266C157 340 156 420 152 486', light(h, 0.75), 4, 'butt') + line('M80 489H114M126 489H160', s, 8, 'butt');
  if (c.bottom === 'trousers') x += line('M98 280C96 350 96 420 97 488M142 280C144 350 144 420 143 488', s, 1.6);
  return x;
}

function top(c: Look): string {
  const h = c.topHex, s = dark(h, 0.2), l = light(h, 0.25), t = c.top;
  const short = line(SHORT_R, h, 31, 'butt') + line(SHORT_L, h, 31, 'butt') + `<circle cx="78" cy="134" r="15.5" fill="${h}"/><circle cx="162" cy="134" r="15.5" fill="${h}"/>`;
  const long = line(LONG_R, h, 29) + line(LONG_L, h, 29);
  const armpit = line('M84 168C86 200 88 220 88 236M156 168C154 200 152 220 152 236', s, 2);
  if (t === 'ruana') return fill('M103 110C78 116 58 136 50 172C46 208 42 246 40 282C90 298 150 298 200 282C198 246 194 208 190 172C182 136 162 116 137 110C130 124 110 124 103 110Z', h)
    + line('M43 250C92 265 148 265 197 250M42 263C91 278 149 278 198 263', l, 5, 'butt') + line('M46 214C94 228 146 228 194 214', s, 4, 'butt') + line('M103 111C110 126 114 138 120 150C126 138 130 126 137 111', s, 4);
  if (t === 'dress') return short + fill('M103 110C90 114 77 118 69 131C75 164 82 196 86 228C76 290 66 346 60 392C92 404 148 404 180 392C174 346 164 290 154 228C158 196 165 164 171 131C163 118 150 114 137 110C132 125 108 125 103 110Z', h) + line('M86 229C108 235 132 235 154 229', s, 5) + line('M104 246C99 300 95 350 92 396M136 246C141 300 145 350 148 396', s, 2);
  if (t === 'tshirt') return short + fill(TORSO, h) + line('M103 111C109 123 131 123 137 111', s, 4) + armpit;
  if (t === 'shirt') return long + fill(TORSO, h) + fill('M103 107L96 118L111 132L120 119L129 132L144 118L137 107C132 118 108 118 103 107Z', l) + line('M120 122V262', s, 2) + [146, 174, 202, 230].map((y) => `<circle cx="120" cy="${y}" r="2.6" fill="${s}"/>`).join('') + armpit + line('M50 249H73M166 247H190', s, 3, 'butt');
  if (t === 'hoodie') return long + fill(TORSO, h) + fill('M99 104C88 112 86 124 95 134C106 140 134 140 145 134C154 124 152 112 141 104C136 120 104 120 99 104Z', s) + fill('M95 214H145L153 250H87Z', s) + line('M112 137V160M128 137V160', l, 2.5) + line('M81 262H159', s, 8, 'butt') + line('M48 254H75M165 252H191', s, 7, 'butt');
  if (t === 'other') return long + fill(TORSO, h) + line('M103 111C109 123 131 123 137 111', s, 4) + armpit;
  // jacket
  return long + fill(TORSO, h) + fill('M106 111L112 264H132L134 111C129 121 111 121 106 111Z', '#f3f1ea') + fill('M103 107L92 122L111 158L112 122ZM137 107L148 122L132 158L129 122Z', s) + line('M112 150L112 263M132 150L132 263', s, 2.5) + line('M88 224L100 220M152 224L140 220', s, 3) + armpit;
}

function item(c: Look, layer: 'back' | 'torso' | 'hand' | 'head'): string {
  const has = (a: ItemId) => c.items.includes(a), shades = (a: ItemId) => { const h = c.itemHex(a); return [h, dark(h, 0.25), light(h, 0.22)]; };
  let x = '';
  if (layer === 'back' && has('backpack')) x += `<rect x="60" y="116" width="120" height="136" rx="34" fill="${shades('backpack')[1]}"/>`;
  if (layer === 'torso') {
    let [h, s, l] = shades('backpack');
    if (has('backpack')) x += line('M92 116C87 150 86 184 91 214M148 116C153 150 154 184 149 214', h, 9) + line('M89 168H96M145 168H152', l, 4, 'butt');
    [h, s, l] = shades('bag');
    if (has('bag')) x += line('M94 115C116 168 140 214 160 246', s, 5) + `<rect x="138" y="240" width="50" height="40" rx="8" fill="${h}"/>` + fill('M138 248C138 243 142 240 146 240H180C184 240 188 243 188 248V256C172 264 154 264 138 256Z', l) + `<circle cx="163" cy="262" r="3" fill="${s}"/>`;
  }
  if (layer === 'hand' && has('cane')) x += line('M42 264C42 248 62 248 62 266V508', '#6b4526', 6) + line('M62 500V511', '#2a2422', 8, 'butt');
  if (layer === 'head') {
    if (has('glasses')) x += `<g fill="#fff" fill-opacity=".28" stroke="#23252d" stroke-width="3"><rect x="97" y="54" width="20" height="15" rx="6"/><rect x="123" y="54" width="20" height="15" rx="6"/></g>` + line('M117 60H123M97 59L91 57M143 59L149 57', '#23252d', 3);
    const [h, s] = shades(has('cap') ? 'cap' : 'hat');
    if (has('cap')) x += fill('M88 44C87 18 102 5 120 5C138 5 153 18 152 44Z', h) + fill('M88 42H152C160 46 164 51 164 55C140 49 110 49 86 53Z', s) + line('M120 6V42', s, 1.6) + `<circle cx="120" cy="6" r="3.4" fill="${s}"/>`;
    else if (has('hat')) x += fill('M94 36C95 8 106 0 120 3C134 0 145 8 146 36Z', h) + fill('M94 29H146V39H94Z', s) + `<ellipse cx="120" cy="39" rx="52" ry="9" fill="${h}"/>` + line('M94 35C110 39 130 39 146 35', s, 3);
  }
  return x;
}

export const FIGURE = { w: 240, h: 536, top: -14, floor: 514 };

/** A complete SVG document, ready to use as the source of an image. */
export function figureSvg(p: Person): string {
  const c = lookOf(p);
  const skin = c.skinHex, shade = dark(skin, 0.16);
  const body =
    item(c, 'back') + hair(c, true)
    + line('M99 262C97 340 97 420 98 494M141 262C143 340 143 420 142 494', skin, 27, 'butt')
    + shoes(c) + bottom(c)
    + line(ARM_R, skin, 20) + line(ARM_L, skin, 20) + `<ellipse cx="61" cy="276" rx="11" ry="14" fill="${skin}"/><ellipse cx="178" cy="274" rx="11" ry="14" fill="${skin}"/>`
    + `<path d="M107 82H133V108C133 122 107 122 107 108Z" fill="${shade}"/>`
    + top(c) + item(c, 'torso')
    + `<ellipse cx="91" cy="64" rx="6" ry="9" fill="${shade}"/><ellipse cx="149" cy="64" rx="6" ry="9" fill="${shade}"/>`
    + `<path d="M91 54C91 30 104 19 120 19C136 19 149 30 149 54C149 81 135 99 120 99C105 99 91 81 91 54Z" fill="${skin}"/>`
    + hair(c, false) + item(c, 'head') + item(c, 'hand');
  const paint = `${body}<g mask="url(#m)"><path d="M128 -20C140 60 132 130 136 260C139 340 136 430 138 530H240V-20Z" fill="#14162a" opacity=".13"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${FIGURE.top} ${FIGURE.w} ${FIGURE.h}" width="${FIGURE.w * 5}" height="${FIGURE.h * 5}"><defs><mask id="m" style="mask-type:alpha">${body}</mask></defs>${paint}</svg>`;
}
export const figureUrl = (p: Person): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(figureSvg(p))}`;

import { en } from '../core/text-en';
import { es } from '../core/text-es';
import { lang } from '../core/lang';
import { Person } from '../core/person';
import { blank, rosalba } from '../core/samples';
import { MapView, NAMES, SATELLITE, tilesFor } from './map-picture';
import { FORMATS, FORMAT_IDS, Measure, TextItem, planFlyer, planFound } from './plan';

const measure: Measure = (t, size, weight) => t.length * size * (weight === 800 ? 0.56 : 0.51);
const w = (kind: string, tint: string, other = '') => ({ kind, tint, other });
const long: Partial<Person> = {
  name: 'María del Carmen Agudelo', age: 101, height: 178, hair: w('curly', 'darkBrown'), top: w('other', 'skyBlue', 'saco de lana tejido a mano con cuello alto y botones grandes'), bottom: w('shorts', 'paleYellow'), shoes: w('sandals', 'yellow'),
  items: ['glasses', 'cap', 'backpack', 'bag', 'cane'], itemTints: { cap: 'orange', backpack: 'olive', bag: 'turquoise' }, itemOther: 'un carrito de mercado', city: 'San José del Guaviare, Guaviare', place: 'la estación de Transmilenio de la Calle 100 Norte',
  extra: 'Le dicen Mary, tiene Alzheimer, camina despacio y necesita tomar un medicamento para la tensión dos veces al día siempre',
  marks: ['Cicatriz larga de una operación en la rodilla', 'Tatuaje de una hoja verde con letras muy pequeñas', 'Lunar grande y oscuro cerca de la oreja izquierda'].map((text) => ({ part: 'legR' as const, text })),
  contacts: [{ who: 'María Fernanda, su nieta', phone: '3105551234' }, { who: 'Luis Alberto, su hijo', phone: 'luisalberto.agudelo@correo.com.co' }],
};
const box = (t: TextItem) => ({ left: t.x, right: t.x + t.width, top: t.y - t.size * 0.75, bottom: t.y + t.size * 0.05 });

afterEach(() => lang.set('es'));
beforeEach(() => lang.set('es'));

describe('flyer', () => {
  const people: Person[] = [rosalba(), { ...blank('ZA'), name: 'Ana', age: 30, time: '9' }, { ...rosalba(), ...long }, { ...rosalba(), marks: [], extra: '', items: [] }];
  for (const l of ['es', 'en'] as const) for (const id of FORMAT_IDS) it(`fits everything in ${id}, ${l}`, () => {
    lang.set(l);
    for (const base of people) for (const photo of [true, false]) for (const showDrawing of [true, false]) for (const showMap of [true, false]) for (const time of ['2', '9', '17.5']) {
      const p = planFlyer({ ...base, showDrawing, showMap, time }, photo, id, measure), boxes = p.texts.map(box), where = `${id} ${base.name} photo:${photo} drawing:${showDrawing} map:${showMap}`;
      expect(!!p.map).toBe(showMap && !!base.point);
      const solid = [p.photo, p.map].filter((x) => !!x);
      for (const s of solid) { expect(s.x + s.w, where).toBeLessThanOrEqual(p.w); expect(s.y + s.h, where).toBeLessThanOrEqual(p.floor + 1); expect(s.w * s.h, where).toBeGreaterThan(80_000); }
      if (p.photo && p.map) expect(p.photo.y + p.photo.h < p.map.y || p.photo.x + p.photo.w < p.map.x, where).toBe(true);
      if (p.map) { expect(p.map.cx - p.map.r, where).toBeGreaterThan(0); expect(p.map.cx + p.map.r, where).toBeLessThan(p.map.w); }
      if (p.figure) expect(p.figure.foot - p.figure.h * 1.03, where).toBeGreaterThan(0);
      boxes.forEach((b, i) => {
        const what = `${p.texts[i].text} (${where})`;
        expect(b.right, what).toBeLessThanOrEqual(p.w - FORMATS[id].m + 1);
        expect(b.bottom, what).toBeLessThanOrEqual(p.h);
        if (b.top < p.floor) expect(b.bottom, what).toBeLessThanOrEqual(p.floor);
        for (const c of boxes.slice(i + 1)) expect(b.left < c.right && c.left < b.right && b.top < c.bottom && c.top < b.bottom, what).toBe(false);
        for (const s of solid) expect(b.right > s.x && b.left < s.x + s.w && b.bottom > s.y && b.top < s.y + s.h, `${what} on the photo or the map`).toBe(false);
        if (p.figure && b.top < p.floor) {
          const half = p.figure.h * 0.165;
          expect(b.right > p.figure.x - half && b.left < p.figure.x + half && b.bottom > p.figure.foot - p.figure.h, `${what} behind the drawing`).toBe(false);
        }
      });
      expect(Math.min(...p.texts.map((t) => t.size)), where).toBeGreaterThanOrEqual(18);
      expect(p.texts.some((t) => /(llama al|call) (123|10111)$/.test(t.text))).toBe(true);
    }
  });
  it('prints the phone of the family', () => { for (const id of FORMAT_IDS) expect(planFlyer(rosalba(), false, id, measure).texts.map((t) => t.text).join(' ')).toContain('300 000 0000'); });
  it('labels made-up people and only them', () => {
    expect(planFlyer(rosalba(), false, 'post', measure).texts.some((t) => t.text.includes('inventada'))).toBe(true);
    expect(planFlyer({ ...rosalba(), invented: false }, false, 'post', measure).texts.some((t) => t.text.includes('inventada'))).toBe(false);
  });
  it('prints the credit of the map and says what the circle is', () => {
    expect(planFlyer(rosalba(), true, 'post', measure).map).toMatchObject({ label: es.flyer.zone, credit: expect.stringMatching(/^EOxCloudless https:\/\/cloudless\.eox\.at by EOX IT Services GmbH \(Contains modified Copernicus Sentinel data 2025\)\. Nombres: © OpenStreetMap$/) });
    lang.set('en'); expect(planFlyer(rosalba(), true, 'post', measure).map?.label).toBe(en.flyer.zone);
  });
  it('closes the search without details', () => {
    for (const id of FORMAT_IDS) { const p = planFound('María del Carmen Agudelo', id, measure); expect(p.alt).not.toMatch(/Neiva|años/); p.texts.forEach((t) => expect(t.x + t.width).toBeLessThanOrEqual(p.w)); }
  });
});

describe('map', () => {
  it('covers the whole picture, with the point in its place', () => {
    for (const radius of [1, 3, 10, 30]) for (const [template, stretch] of [[SATELLITE, 1], [NAMES, 1.35]] as const) {
      const v: MapView = { at: [2.9263, -75.2891], radius, w: 424, h: 330, cx: 240, cy: 165, r: 120 }, tiles = tilesFor(v, template, stretch);
      expect(Math.min(...tiles.map((t) => t.x))).toBeLessThanOrEqual(0);
      expect(Math.min(...tiles.map((t) => t.y))).toBeLessThanOrEqual(0);
      expect(Math.max(...tiles.map((t) => t.x + t.size))).toBeGreaterThanOrEqual(v.w);
      expect(Math.max(...tiles.map((t) => t.y + t.size))).toBeGreaterThanOrEqual(v.h);
      expect(tiles.length).toBeLessThan(30);
      expect(tiles.every((t) => /^https:\/\/tiles\.maps\.eox\.at\/.+\/g\/\d+\/\d+\/\d+\.(jpg|png)$/.test(t.url))).toBe(true);
    }
  });
});

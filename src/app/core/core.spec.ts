import co from '../../../public/towns/CO.json';
import nz from '../../../public/towns/NZ.json';
import { badPhone, issues } from './checks';
import { countryNames, countryOf, policeOf } from './countries';
import { CODES, POLICE } from './countries-data';
import { Draft } from './draft';
import { figureSvg } from './figure';
import { lang } from './lang';
import { COLORS, Person, SKINS, nearestPart, unsaid } from './person';
import { placeUrl, readPlaces, samePlace } from './places';
import { blank, rosalba } from './samples';
import { screensFor } from './screens';
import { HOUR_GROUPS, SKIES, clock, dayText, earliest, skyAt, timeText, toISO } from './time';
import { RawLand, findTowns, unpack } from './towns';
import { caption, clothes, flyerText, hair, nameLines, phoneText } from './words';

const at = (p: Partial<Person>): Person => ({ ...rosalba(), date: '2026-12-22', ...p });
const now = new Date(2026, 11, 23, 9, 0);
const wear = (kind: string, tint: Person['top']['tint'] = null, other = '') => ({ kind, tint, other });

beforeEach(() => lang.set('es'));

describe('words', () => {
  it('writes the flyer in plain Spanish', () => {
    expect(flyerText(at({}))).toEqual({
      name: 'Rosalba', traits: '71 años, 1,55 m, cabello canoso y recogido.',
      clothes: 'Llevaba camisa lila, falda azul oscuro y sandalias cafés, con gafas y bolso terracota.', marks: ['Lunar en la mejilla'], extra: 'Le dicen Rosita y camina despacio.',
      lastSeen: 'La vieron el martes 22 de diciembre a las 5:30\u00a0p.\u00a0m., cerca del Parque Santander, Neiva, Huila.', call: 'Si la viste, llama al 123', contacts: 'o a Andrea, su hija: 300 000 0000',
    });
  });
  it('joins the place with the right article', () => {
    const seen = (place: string) => flyerText(at({ place })).lastSeen.split(', ')[1];
    expect(['Zócalo', 'Parque Central Santander', 'el Parque Santander', 'Plaza de España', 'la estación', 'Centroabastos', 'Shibuya'].map(seen))
      .toEqual(['cerca del Zócalo', 'cerca del Parque Central Santander', 'cerca del Parque Santander', 'cerca de la Plaza de España', 'cerca de la estación', 'cerca de Centroabastos', 'cerca de Shibuya']);
  });
  it('agrees colors with each garment, and keeps the words of the family', () => {
    expect(clothes(at({ top: wear('dress', 'red') }))).toBe('vestido rojo y sandalias cafés');
    expect(clothes(at({ top: wear('shirt', { hex: '#112233', text: 'a rayas azules' }), bottom: wear('other', 'olive', 'overol'), shoes: wear('boots') }))).toBe('camisa a rayas azules, overol de color verde militar y botas');
    expect(hair(at({ hair: wear('other', 'black', 'trenzas largas') }))).toBe('cabello negro, trenzas largas');
    expect(flyerText(at({ itemOther: 'un carrito de mercado', items: [] })).clothes).toContain('cafés, con un carrito de mercado.');
  });
  it('never states what nobody said', () => {
    const t = flyerText({ ...blank('CO'), name: 'Ana', age: 40, date: '2026-12-22' });
    expect([t.clothes, t.extra, t.contacts, t.traits, t.lastSeen]).toEqual(['', '', '', '40 años.', 'La vieron el martes 22 de diciembre.']);
    expect(clothes(at({ top: unsaid(), bottom: wear('other'), shoes: wear('plain', 'black') }))).toBe('zapatos negros');
  });
  it('always gives the 123, and the family after it', () => {
    const c = caption(at({ contacts: [{ who: '', phone: '+57 310 5551234' }, { who: 'Luis', phone: 'luis@correo.co' }] }));
    expect(c).toContain('Si la viste, llama al 123 o al 310 555 1234, o escribe a Luis: luis@correo.co.');
    expect(c).toContain('Persona inventada');
    expect(c).not.toMatch(/false|\n\n\n/);
    expect(caption(at({ invented: false, contacts: blank().contacts }))).toContain('llama al 123.');
    expect(['3105551234', '601 555 1234', '+1 415 555 0100'].map((x) => phoneText(x, 'CO'))).toEqual(['310 555 1234', '601 555 1234', '+1 415 555 0100']);
  });
  it('writes the flyer in plain English', () => {
    lang.set('en');
    const p = { ...rosalba(), date: '2026-12-22' };
    expect(flyerText(p)).toEqual({
      name: 'Rosalba', traits: '71 years old, 1.55 m, gray hair, tied back.', clothes: 'Wearing: lilac shirt, navy blue skirt and brown sandals, with glasses and a terracotta handbag.', marks: ['Mole on her cheek'], extra: 'Goes by Rosita and walks slowly.',
      lastSeen: expect.stringMatching(/^Last seen on Tuesday,? 22 December at 5:30\u00a0p\.m\., near Parque Santander, Neiva, Huila\.$/), call: 'If you see her, call 123', contacts: 'or Andrea, her daughter: 300 000 0000',
    });
    expect(caption(p)).toMatch(/^Have you seen Rosalba\?\n\n71 years old/);
    expect(hair(at({ hair: wear('short', 'black') }))).toBe('short black hair');
    expect(clothes(at({ top: wear('shirt', { hex: '#112233', text: 'blue stripes' }), bottom: wear('other', 'olive', 'overalls'), shoes: wear('boots') }))).toBe('shirt (blue stripes), olive green overalls and boots');
    expect(dayText('2026-12-22', 'US')).toBe('Tuesday, December 22');
  });
  it('uses the police number, the height and the phones of each country', () => {
    const p = at({ country: 'US', police: '911', contacts: [{ who: '', phone: '+1 415 555 0100' }] });
    expect(flyerText(p).traits).toContain('5 pies 1 pulgada (1,55 m)');
    expect(caption(p)).toContain('llama al 911 o al +1 415 555 0100.');
    expect(flyerText(at({ police: '' })).call).toBe('Si la viste, llama a la policía');
    lang.set('en'); expect(flyerText(p).traits).toContain('5 ft 1 in');
  });
  it('splits long names evenly', () => {
    expect(nameLines('Rosalba')).toEqual(['Rosalba']);
    expect(nameLines('María del Carmen')).toEqual(['María del', 'Carmen']);
  });
});

describe('time', () => {
  it('offers every half hour of the day once', () => {
    const all = HOUR_GROUPS.flatMap((g) => g.hours);
    expect([...new Set(all)].sort((a, b) => a - b)).toEqual(Array.from({ length: 48 }, (_, i) => i / 2));
  });
  it('writes hours the way people say them', () => {
    expect([0, 0.5, 12, 13.5, 23.5].map((h) => clock(h).replace(/\u00a0/g, ' '))).toEqual(['12:00 a. m.', '12:30 a. m.', '12:00 p. m.', '1:30 p. m.', '11:30 p. m.']);
    expect(timeText('13')).toMatch(/^a la 1:00/);
    expect(timeText('~14')).toBe('en la tarde');
  });
  it('uses the colors of that hour', () => { expect([2, 6, 9, 14, 17.5, 21].map((h) => skyAt(h).name)).toEqual(SKIES.map((s) => s.name)); });
});

describe('checks', () => {
  it('accepts a complete flyer', () => { expect(issues(at({}), false, now)).toEqual([]); });
  it('stops children, empty flyers, missing hours and the future', () => {
    expect(issues(at({ age: 15 }), false, now)[0].text).toContain('menor');
    const empty = { hair: unsaid(), top: unsaid(), bottom: unsaid(), shoes: unsaid(), items: [] };
    expect(issues(at(empty), false, now)).toEqual([{ screen: 'photo', text: 'Falta una foto o contar cómo iba vestida la persona.' }]);
    expect(issues(at(empty), true, now)).toEqual([]);
    expect(issues(at({ time: '', city: '' }), false, now).map((i) => i.screen)).toEqual(['when', 'where']);
    expect(issues(at({ date: toISO(now), time: '15' }), false, now)[0].text).toContain('todavía');
    expect(issues(at({ date: toISO(now), time: '~9' }), false, now)).toEqual([]);
    expect(earliest('~20')).toBe(18);
  });
  it('asks for the police number where no source is sure', () => {
    expect(blank('AF').police).toBe('');
    expect(issues(at({ country: 'AF', police: '' }), false, now)).toEqual([{ screen: 'contact', text: 'Falta el número de la policía.' }]);
  });
  it('catches a phone with missing digits', () => {
    expect(['310 555 123', '31055512345', '12'].map((x) => badPhone(x, 'CO'))).toEqual([true, true, true]);
    expect(['', '310 555 1234', '+57 310 555 1234', '601 555 1234', '+34 600 11 22 33', 'ana@correo.co', '@ana'].some((x) => badPhone(x, 'CO'))).toBe(false);
    expect(['021 555 0100', '600 11 22 33'].some((x) => badPhone(x, 'NZ'))).toBe(false);
    expect(badPhone('123', 'NZ')).toBe(true);
  });
});

describe('questions', () => {
  it('skips the lower part when it was a dress', () => {
    expect(screensFor(at({ top: wear('dress') }))).not.toContain('bottom');
    expect(screensFor(blank())).toContain('bottom');
    expect(screensFor(blank()).at(-1)).toBe('flyer');
  });
  it('puts the point on the map as soon as there is a town, and moves it with the place', () => {
    const d = new Draft(), point = () => d.person().point;
    d.toTown('Neiva, Huila', [2.93, -75.28]); expect(point()).toEqual([2.93, -75.28]);
    d.toPlace('parque', null); expect(point()).toEqual([2.93, -75.28]);
    d.toPlace('Parque Santander', [2.926, -75.289]); expect(point()).toEqual([2.926, -75.289]);
    d.toPlace('termin', null); expect(point()).toEqual([2.93, -75.28]);
    d.mark([2.9, -75.2]); d.toPlace('terminal', null); expect(point()).toEqual([2.9, -75.2]);
    d.toCountry('NZ'); expect([point(), d.person().city, d.person().police]).toEqual([null, '', '111']);
  });
});

describe('the world', () => {
  const towns = unpack(co as RawLand).towns, first = (x: string) => findTowns(towns, x)[0]?.label;
  it('finds any town with or without accents', () => {
    expect(towns.length).toBeGreaterThan(1100);
    expect([first('neiva'), first('BOGOTA'), first('cucuta'), first('pital'), first('belen de umb')]).toEqual(['Neiva, Huila', 'Bogotá', 'Cúcuta, Norte de Santander', 'Pital, Huila', 'Belén de Umbría, Risaralda']);
    expect(findTowns(towns, 'x')).toEqual([]);
    const land = unpack(nz as RawLand), [lat, lon] = findTowns(land.towns, 'auckland')[0].at, [south, west, north, east] = land.box;
    expect(lat > south && lat < north && lon > west && lon < east).toBe(true);
  });
  it('guesses the country from the clock of the device', () => {
    expect(['America/Bogota', 'Pacific/Auckland', 'Europe/Madrid', 'America/New_York', 'Asia/Calcutta', 'America/Argentina/Buenos_Aires', 'America/Buenos_Aires', 'UTC', ''].map(countryOf)).toEqual(['CO', 'NZ', 'ES', 'US', 'IN', 'AR', 'AR', '', '']);
  });
  it('names every country and only gives police numbers people can dial', () => {
    for (const l of ['es', 'en'] as const) { lang.set(l); const names = countryNames(); expect(names.length).toBe(CODES.length); expect(names.every((c) => c.name.length > 2)).toBe(true); }
    expect(Object.values(POLICE).every((n) => /^\d{2,5}$/.test(n))).toBe(true);
    expect(['CO', 'NZ', 'US', 'GB', 'ES', 'MX', 'BR', 'AU', 'CL'].map(policeOf)).toEqual(['123', '111', '911', '999', '112', '911', '190', '000', '133']);
  });
  it('looks for places around the town and sends nothing else', () => {
    const u = new URL(placeUrl(' parque santander ', 'CO', [2.93, -75.28]));
    expect([u.host, ...u.searchParams.keys()]).toEqual(['photon.komoot.io', 'q', 'limit', 'bbox', 'lat', 'lon']);
    expect(u.searchParams.get('bbox')).toBe('-75.640,2.570,-74.920,3.290');
    expect(new URL(placeUrl('shibuya', 'JP', null)).searchParams.get('lang')).toBe('en');
  });
  it('reads the answer: named, once each, and from that country', () => {
    const f = (name: string | undefined, lon: number, countrycode = 'CO') => ({ geometry: { coordinates: [lon, 2.9] as [number, number] }, properties: { name, countrycode, street: 'Calle 7', city: 'Neiva', state: 'Huila' } });
    expect(readPlaces([f('Terminal', -75.28), f('Terminal', -75.281), f(undefined, -75.3), f('Terminal', -75.5, 'EC'), f('Parque', -75.2)], 'CO')).toEqual([{ name: 'Terminal', detail: 'Calle 7, Neiva', at: [2.9, -75.28] }, { name: 'Parque', detail: 'Calle 7, Neiva', at: [2.9, -75.2] }]);
  });
  it('accepts a place nobody tapped only when every word matches', () => {
    expect([samePlace('el parque santander', 'Parque Central Santander'), samePlace('Mercaneiva', 'MercaNeiva'), samePlace('la casa de Ana', 'Casa Blanca'), samePlace('parque', 'Parque Santander'), samePlace('', 'x')]).toEqual([true, true, false, false, false]);
  });
});

describe('figure', () => {
  it('is a valid SVG for every garment and never carries typed text', () => {
    const evil = { hex: '"/><script>', text: '<script>' };
    const people = [at({ name: '<script>' }), blank(), at({ top: wear('dress'), hair: wear('bald'), items: ['hat', 'backpack', 'cane'] }), at({ top: wear('other', evil, '<script>'), itemTints: { bag: evil } }), at({ hair: wear('other', null, 'x'), items: ['cap'] })];
    for (const p of people) {
      const svg = figureSvg(p);
      expect(new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')).toBeNull();
      expect(svg).not.toMatch(/undefined|NaN|script/);
    }
  });
  it('paints only what was said', () => {
    const one = figureSvg({ ...blank(), shoes: wear('boots', 'red') });
    expect(one).toContain(COLORS['red'].hex);
    expect(SKINS.some((s) => one.includes(s))).toBe(false);
  });
  it('maps a tap to a part of the body', () => { expect([nearestPart(120, 30), nearestPart(180, 280), nearestPart(95, 400)]).toEqual(['head', 'handL', 'legR']); });
});

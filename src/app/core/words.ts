import { usesFeet } from './countries';
import { Both, lang, say, t } from './lang';
import { BOTTOMS, COLORS, Contact, HAIRS, HAIR_COLORS, ITEMS, PARTS, Person, SHOES, TOPS, Thing, Tint, Wear } from './person';
import { dayText, timeText } from './time';

export const capital = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);
const sentence = (s: string): string => { const x = s.trim(); return x && capital(x) + (/[.!?…]$/.test(x) ? '' : '.'); };

/** What changes from one language to the other when things are put into sentences. */
interface Grammar {
  and: string;
  /** "camisa morada", "purple shirt". `form` is the Spanish form of the color. */
  dyed(label: string, form: number, tint: Tint | undefined): string;
  /** "an orange cap": English needs the article, except in "glasses". */
  item(text: string): string;
  hair(tone: string, shape: string): string;
  worn(clothes: string, items: string): string;
  height(cm: number, feet: boolean): string;
  age(n: number): string;
  near(place: string): string;
  seen: Record<Person['voice'], string>;
  /** True when the text already says where the mark is: "cicatriz en la rodilla". */
  placed: RegExp;
  reach(who: string, phone: string, written: boolean): string;
  or: string;
}
const feetOf = (cm: number): [number, number] => { const inches = Math.round(cm / 2.54); return [Math.floor(inches / 12), inches % 12]; };

/** Places picked from the map come without an article: "Zócalo" has to read "cerca del Zócalo". */
const HE = /^(aeropuerto|barrio|cementerio|centro|colegio|coliseo|edificio|estadio|hospital|hotel|instituto|jardín|lago|malecón|mercado|monumento|museo|palacio|parque|paseo|polideportivo|puente|puerto|río|santuario|sector|teatro|templo|zócalo|zoológico)(?=\s|$)/i;
const SHE = /^(alameda|avenida|biblioteca|calle|carrera|catedral|clínica|escuela|estación|fuente|glorieta|iglesia|laguna|playa|plaza|plazoleta|terminal|torre|universidad|vereda)(?=\s|$)/i;

const ES: Grammar = {
  and: 'y', or: 'o',
  dyed: (label, form, tint) => (!tint ? label : typeof tint === 'string' ? `${label} ${COLORS[tint].forms[form]}` : `${label} ${tint.text.trim()}`.trim()),
  item: (text) => text,
  hair: (tone, shape) => `cabello ${[tone, shape].filter(Boolean).join(' y ')}`,
  worn: (clothes, items) => `Llevaba ${[clothes, items].filter(Boolean).join(', con ')}`,
  height: (cm, feet) => { const m = `${(cm / 100).toFixed(2).replace('.', ',')} m`, [ft, inch] = feetOf(cm); return feet ? `${ft} pies ${inch} ${inch === 1 ? 'pulgada' : 'pulgadas'} (${m})` : m; },
  age: (n) => `${n} ${n === 1 ? 'año' : 'años'}`,
  near: (place) => `cerca de ${HE.test(place) ? 'el ' : SHE.test(place) ? 'la ' : ''}${place}`.replace(/ de el /i, ' del '),
  seen: { ella: 'La vieron el', el: 'Lo vieron el', nombre: 'Última vez: el' },
  placed: /\ben (el|la|los|las|su|sus|un|una)\b/i,
  reach: (who, phone, written) => (written ? `escribe a ${who ? `${who}: ` : ''}${phone}` : who ? `a ${who}: ${phone}` : `al ${phone}`),
};
const EN: Grammar = {
  and: 'and', or: 'or',
  dyed: (label, _, tint) => (!tint ? label : typeof tint === 'string' ? `${COLORS[tint].label.en} ${label}` : tint.text.trim() ? `${label} (${tint.text.trim()})` : label),
  item: (text) => (/s$/.test(text) ? text : `${/^[aeiou]/i.test(text) ? 'an' : 'a'} ${text}`),
  hair: (tone, shape) => (shape === HAIRS['bun'].label.en ? `${tone ? `${tone} ` : ''}hair, ${shape}` : `${[shape, tone].filter(Boolean).join(' ')} hair`),
  worn: (clothes, items) => (clothes ? `Wearing: ${[clothes, items].filter(Boolean).join(', with ')}` : `Had with them: ${items}`),
  height: (cm, feet) => { const [ft, inch] = feetOf(cm); return feet ? `${ft} ft ${inch} in` : `${(cm / 100).toFixed(2)} m`; },
  age: (n) => `${n} ${n === 1 ? 'year' : 'years'} old`,
  near: (place) => `near ${place}`,
  seen: { ella: 'Last seen on', el: 'Last seen on', nombre: 'Last seen on' },
  placed: /\b(on|in|near|over|under|behind) (the|his|her|their|a|an)\b/i,
  reach: (who, phone, written) => (written ? `write to ${who ? `${who}: ` : ''}${phone}` : who ? `${who}: ${phone}` : phone),
};
const grammar = (): Grammar => (lang() === 'es' ? ES : EN);
const list = (xs: string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${grammar().and} ${xs[xs.length - 1]}`);

/** In the family's own words when it is not on the list: "saco de lana de color morado". */
export function garment(w: Wear, from: Record<string, Thing>): string {
  if (!w.kind) return '';
  if (w.kind !== 'other') return grammar().dyed(say(from[w.kind].label), from[w.kind].form, w.tint);
  const text = w.other.trim();
  if (!text) return '';
  return typeof w.tint === 'string' && lang() === 'es' ? `${text} de color ${COLORS[w.tint].label.es}` : grammar().dyed(text, 0, w.tint);
}
export const clothes = (p: Person): string => list([garment(p.top, TOPS), p.top.kind === 'dress' ? '' : garment(p.bottom, BOTTOMS), garment(p.shoes, SHOES)].filter(Boolean));
export const items = (p: Person): string => list([...p.items.map((id) => { const it = ITEMS[id]; return grammar().item(it.form === null ? say(it.label) : grammar().dyed(say(it.label), it.form, p.itemTints[id])); }), p.itemOther.trim()].filter(Boolean));

export function hair(p: Person): string {
  const { kind, other, tint } = p.hair;
  if (kind === 'bald') return say(HAIRS['bald'].label);
  const tone = typeof tint === 'string' ? say(HAIR_COLORS[tint].label) : tint?.text.trim() ?? '', shape = kind === 'other' || !kind ? '' : say(HAIRS[kind].label);
  return [(tone || shape) && grammar().hair(tone, shape), kind === 'other' && other.trim()].filter(Boolean).join(', ');
}

/** In Colombia 3105551234 becomes 310 555 1234. Anything else stays as typed. */
export function phoneText(s: string, country: string): string {
  const d = s.replace(/[\s.\-()]/g, '').replace(/^(\+?57)(?=\d{10}$)/, '');
  return country === 'CO' && /^\d{10}$/.test(d) ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : s.trim();
}
const reach = (c: Contact, country: string): string => { const phone = phoneText(c.phone, country); return grammar().reach(c.who.trim(), phone, /[a-z]/i.test(phone)); };
export const contactsText = (p: Person): string => p.contacts.filter((c) => c.phone.trim()).map((c) => `${grammar().or} ${reach(c, p.country)}`).join(', ');

export interface FlyerText { name: string; traits: string; clothes: string; marks: string[]; extra: string; lastSeen: string; call: string; contacts: string; }

export function flyerText(p: Person): FlyerText {
  const g = grammar(), worn = clothes(p), extra = items(p), place = p.place.trim();
  const traits = [p.age !== null && g.age(p.age), p.height && g.height(p.height, usesFeet(p.country)), hair(p)].filter(Boolean).join(', ');
  return {
    name: p.name.trim(),
    traits: sentence(traits),
    clothes: worn || extra ? sentence(g.worn(worn, extra)) : '',
    marks: p.marks.filter((m) => m.text.trim()).map((m) => capital(m.text.trim()) + (g.placed.test(m.text) ? '' : ` (${say(PARTS[m.part].label as Both)})`)),
    extra: sentence(p.extra),
    lastSeen: `${[`${g.seen[p.voice]} ${dayText(p.date, p.country)}`, timeText(p.time)].filter(Boolean).join(' ')}${[place && g.near(place), p.city.trim()].filter(Boolean).map((x) => `, ${x}`).join('')}.`,
    call: t().flyer.call(p.voice, p.police.trim()),
    contacts: contactsText(p),
  };
}

/** A long name goes on two even lines. */
export function nameLines(name: string): string[] {
  const w = name.split(/\s+/);
  if (w.length < 2 || name.length <= 11) return [name];
  let best: { pair: string[]; size: number } | null = null;
  for (let i = 1; i < w.length; i++) {
    const pair = [w.slice(0, i).join(' '), w.slice(i).join(' ')], size = Math.max(pair[0].length, pair[1].length + 1);
    if (!best || size < best.size) best = { pair, size };
  }
  return best!.pair;
}

/** The message that goes with the picture in a chat or a post. */
export function caption(p: Person): string {
  const x = flyerText(p), say = t().flyer;
  return [
    `${say.ask} ${x.name}?`, '', x.traits || false, x.clothes || false, ...x.marks.map((m) => `${say.mark(m)}.`), x.extra || false, x.lastSeen, '',
    x.contacts ? `${x.call} ${x.contacts}.` : `${x.call}.`, say.comments, p.invented && say.invented,
  ].filter((l) => l !== false).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

import { hereCountry, policeOf } from './countries';
import { lang } from './lang';
import { Person, unsaid } from './person';
import { toISO } from './time';

const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return toISO(d); };

export const blank = (country = hereCountry()): Person => ({
  name: '', country, police: policeOf(country), voice: 'ella', age: null, height: null, skin: null, hair: unsaid(), top: unsaid(), bottom: unsaid(), shoes: unsaid(),
  items: [], itemTints: {}, itemOther: '', marks: [], extra: '', date: toISO(new Date()), time: '', city: '', place: '', point: null, radius: 5,
  contacts: [{ who: '', phone: '' }], showDrawing: true, showMap: true, allowed: false, invented: false,
});

/** A made-up person. Her flyer always says so. */
export function rosalba(): Person {
  const es = lang() === 'es';
  return {
    ...blank('CO'), name: 'Rosalba', age: 71, height: 155, skin: 5, hair: { kind: 'bun', other: '', tint: 'gray' },
    top: { kind: 'shirt', other: '', tint: 'lilac' }, bottom: { kind: 'skirt', other: '', tint: 'navy' }, shoes: { kind: 'sandals', other: '', tint: 'brown' },
    items: ['glasses', 'bag'], itemTints: { bag: 'terracotta' }, marks: [{ part: 'face', text: es ? 'Lunar en la mejilla' : 'Mole on her cheek' }], extra: es ? 'Le dicen Rosita y camina despacio' : 'Goes by Rosita and walks slowly',
    city: 'Neiva, Huila', place: es ? 'el Parque Santander' : 'Parque Santander', point: [2.9263, -75.2891], radius: 3, date: yesterday(), time: '17.5',
    contacts: [{ who: es ? 'Andrea, su hija' : 'Andrea, her daughter', phone: '3000000000' }], allowed: true, invented: true,
  };
}

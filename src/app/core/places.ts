import { otherAlphabet } from './countries';
import { Spot, plain } from './towns';

export interface Place { name: string; detail: string; at: Spot; }

/**
 * Finds parks, stations, neighborhoods and small villages in OpenStreetMap, through Photon (photon.komoot.io).
 * It gets the text of the place and the area around the town. Never the photo, the name or any other answer.
 */
const API = 'https://photon.komoot.io/api/';
/** Around 40 km to each side of the town. */
const REACH = 0.36;

export function placeUrl(text: string, country: string, near: Spot | null): string {
  const q = new URLSearchParams({ q: text.trim(), limit: '12' });
  if (near) {
    const [lat, lon] = near, wide = REACH / Math.max(0.2, Math.cos((lat * Math.PI) / 180)), round = (n: number) => n.toFixed(3);
    q.set('bbox', [Math.max(-180, lon - wide), Math.max(-90, lat - REACH), Math.min(180, lon + wide), Math.min(90, lat + REACH)].map(round).join());
    q.set('lat', round(lat)); q.set('lon', round(lon));
  } else {
    q.set('countrycode', country);
    for (const layer of ['city', 'district', 'locality']) q.append('layer', layer);
  }
  if (otherAlphabet(country)) q.set('lang', 'en');
  return `${API}?${q}`;
}

interface Feature { geometry: { coordinates: [number, number] }; properties: Partial<Record<'name' | 'street' | 'district' | 'city' | 'county' | 'state' | 'countrycode', string>>; }
/** Only places with a name of their own, each one once. */
export function readPlaces(features: Feature[], country: string, max = 5): Place[] {
  const found: Place[] = [];
  for (const { properties: p, geometry } of features) {
    if (!p.name || (country && p.countrycode && p.countrycode !== country)) continue;
    const at: Spot = [geometry.coordinates[1], geometry.coordinates[0]];
    if (found.some((f) => plain(f.name) === plain(p.name!) && Math.hypot(f.at[0] - at[0], f.at[1] - at[1]) < 0.012)) continue;
    const detail = [...new Set([p.street, p.district, p.city ?? p.county, p.state])].filter((x): x is string => !!x && x !== p.name).slice(0, 2).join(', ');
    found.push({ name: p.name, detail, at });
    if (found.length === max) break;
  }
  return found;
}

const cache = new Map<string, Place[]>();
export async function findPlaces(text: string, country: string, near: Spot | null, signal: AbortSignal): Promise<Place[]> {
  const url = placeUrl(text, country, near), known = cache.get(url);
  if (known) return known;
  const answer = await fetch(url, { signal, referrerPolicy: 'no-referrer', credentials: 'omit' });
  if (!answer.ok) throw new Error(`places ${answer.status}`);
  const places = readPlaces((await answer.json()).features ?? [], country);
  cache.set(url, places);
  return places;
}

const SMALL = new Set('el la los las un una de del en y al the of a at in near cerca'.split(' '));
const words = (s: string) => plain(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w && !SMALL.has(w));
/** "el parque santander" is the Parque Central Santander: every word that matters is in the name. */
export const samePlace = (typed: string, name: string): boolean => { const w = words(typed), n = words(name); return w.length > 0 && (w.length > 1 || n.length === 1) && w.every((x) => n.includes(x)); };

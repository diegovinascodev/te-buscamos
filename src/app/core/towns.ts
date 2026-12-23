export type Spot = [number, number];
export interface Town { label: string; name: string; at: Spot; }
/** The towns of a country, the biggest first, and the box that holds them: south, west, north, east. */
export interface Land { towns: Town[]; box: [number, number, number, number]; }
export interface RawLand { box: number[]; regions: string[]; towns: (string | number)[][]; }

export const plain = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export const unpack = (raw: RawLand): Land => ({
  box: raw.box as Land['box'],
  towns: (raw.towns as [string, number, number, number][]).map(([name, r, lat, lon]) => ({ name, label: !raw.regions[r] || raw.regions[r] === name ? name : `${name}, ${raw.regions[r]}`, at: [lat, lon] })),
});

const lands = new Map<string, Promise<Land>>();
/** One small file per country, from this same site. */
export function loadLand(code: string): Promise<Land> {
  let land = lands.get(code);
  if (!land) {
    land = fetch(`towns/${code}.json`).then((r) => { if (!r.ok) throw new Error(`towns ${code}: ${r.status}`); return r.json(); }).then(unpack);
    lands.set(code, land);
    land.catch(() => lands.delete(code));
  }
  return land;
}

/** Finds towns while typing, with or without accents. Names that start with the text go first, and the biggest before the rest. */
export function findTowns(towns: Town[], typed: string, max = 6): Town[] {
  const q = plain(typed);
  if (q.length < 2) return [];
  const rank = (t: Town) => { const n = plain(t.name); return n === q ? 0 : n.startsWith(q) ? 1 : n.includes(` ${q}`) ? 2 : plain(t.label).startsWith(q) ? 3 : 9; };
  return towns.map((t) => ({ t, r: rank(t) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).slice(0, max).map((x) => x.t);
}

import type { Both } from './lang';

/** What the app knows about the person. It only ever lives in memory. */
export type Voice = 'ella' | 'el' | 'nombre';

/** A color from the list, or one the family describes: "a rayas azules y blancas". */
export type Tint = string | { hex: string; text: string } | null;

/** Something worn. `kind: null` means nobody said, and then the flyer says nothing about it. */
export interface Wear { kind: string | null; other: string; tint: Tint; }
export const unsaid = (): Wear => ({ kind: null, other: '', tint: null });

export interface Mark { part: PartId; text: string; }
export interface Contact { who: string; phone: string; }

export interface Person {
  name: string;
  /** Two-letter code of the country where the person went missing. */
  country: string;
  /** Number of the police there. It always goes on the flyer. */
  police: string;
  voice: Voice;
  age: number | null;
  height: number | null;
  /** Only for the drawing: it is never written on the flyer. */
  skin: number | null;
  hair: Wear;
  top: Wear;
  bottom: Wear;
  shoes: Wear;
  items: ItemId[];
  itemTints: Partial<Record<ItemId, Tint>>;
  itemOther: string;
  marks: Mark[];
  extra: string;
  date: string;
  /** "17.5" is 5:30 p. m.; "~14" is "in the afternoon"; "" is not chosen yet. */
  time: string;
  city: string;
  place: string;
  point: [number, number] | null;
  /** Kilometers around the point where the person could be. */
  radius: number;
  contacts: Contact[];
  showDrawing: boolean;
  showMap: boolean;
  allowed: boolean;
  /** True only for the made-up person of the example: it goes printed on the flyer. */
  invented: boolean;
}

/** Spanish forms: masculine, feminine, masculine plural, feminine plural. */
type Forms = readonly [string, string, string, string];
export interface Color { hex: string; label: Both; forms: Forms; }
const color = (hex: string, en: string, ...f: string[]): Color => ({ hex, label: { es: f[0], en }, forms: (f.length === 1 ? [f[0], f[0], f[0], f[0]] : f) as unknown as Forms });
const both = (es: string, en: string): Both => ({ es, en });

export const COLORS: Record<string, Color> = {
  white: color('#fbfaf6', 'white', 'blanco', 'blanca', 'blancos', 'blancas'), bone: color('#ece4d2', 'off-white', 'hueso'), cream: color('#f3e6bf', 'cream', 'crema'), beige: color('#d9c5a3', 'beige', 'beige'),
  silver: color('#c2c7ce', 'silver', 'plateado', 'plateada', 'plateados', 'plateadas'), lightGray: color('#cfd2d6', 'light gray', 'gris claro'), gray: color('#8d929b', 'gray', 'gris', 'gris', 'grises', 'grises'),
  darkGray: color('#4c5058', 'dark gray', 'gris oscuro'), black: color('#1d1e23', 'black', 'negro', 'negra', 'negros', 'negras'),
  lightBrown: color('#b18358', 'light brown', 'café claro'), brown: color('#7a4f2e', 'brown', 'café', 'café', 'cafés', 'cafés'), darkBrown: color('#45291a', 'dark brown', 'café oscuro'),
  paleYellow: color('#f7e28b', 'pale yellow', 'amarillo claro'), yellow: color('#f4c531', 'yellow', 'amarillo', 'amarilla', 'amarillos', 'amarillas'), mustard: color('#c99a1f', 'mustard', 'mostaza'), gold: color('#b08a45', 'gold', 'dorado', 'dorada', 'dorados', 'doradas'),
  peach: color('#f6bf95', 'peach', 'durazno'), orange: color('#e8792b', 'orange', 'naranja'), terracotta: color('#b4532f', 'terracotta', 'terracota'), salmon: color('#f08a74', 'salmon', 'salmón'),
  red: color('#d12b2b', 'red', 'rojo', 'roja', 'rojos', 'rojas'), darkRed: color('#93201f', 'dark red', 'rojo oscuro'), wine: color('#6a1c34', 'burgundy', 'vinotinto'),
  lightPink: color('#f6cdd6', 'light pink', 'rosado claro'), pink: color('#ea8fae', 'pink', 'rosado', 'rosada', 'rosados', 'rosadas'), fuchsia: color('#cf2a82', 'hot pink', 'fucsia'),
  lilac: color('#c3a5dd', 'lilac', 'lila'), purple: color('#7b4fa8', 'purple', 'morado', 'morada', 'morados', 'moradas'), darkPurple: color('#45296b', 'dark purple', 'morado oscuro'),
  paleBlue: color('#a9cdec', 'pale blue', 'azul claro'), skyBlue: color('#62aee0', 'sky blue', 'azul cielo'), blue: color('#2f62ad', 'blue', 'azul', 'azul', 'azules', 'azules'), royal: color('#1f43c8', 'royal blue', 'azul rey'),
  navy: color('#1b2a52', 'navy blue', 'azul oscuro'), petrol: color('#1d5566', 'dark teal', 'azul petróleo'), turquoise: color('#2bb3b1', 'turquoise', 'turquesa'),
  mint: color('#a5dcc0', 'mint green', 'verde menta'), lime: color('#a3cf3a', 'lime green', 'verde limón'), green: color('#3b8a4e', 'green', 'verde', 'verde', 'verdes', 'verdes'), olive: color('#5f6438', 'olive green', 'verde militar'), darkGreen: color('#1f4a32', 'dark green', 'verde oscuro'),
};
export const HAIR_COLORS: Record<string, Color> = {
  black: color('#17151a', 'black', 'negro'), darkBrown: color('#38241a', 'dark brown', 'castaño oscuro'), brown: color('#5f3d26', 'brown', 'castaño'), lightBrown: color('#8f6440', 'light brown', 'castaño claro'),
  darkBlond: color('#b18a50', 'dark blond', 'rubio oscuro'), blond: color('#dcb66c', 'blond', 'rubio'), red: color('#94431f', 'red', 'rojizo'), wine: color('#5c1a2c', 'burgundy', 'vinotinto'),
  mixed: color('#74706f', 'graying', 'entrecano'), gray: color('#c6c9cf', 'gray', 'canoso'), white: color('#f0f0ee', 'white', 'blanco'),
};
/** From light to dark. */
export const SKINS = ['#f8dfcc', '#f3cfb3', '#ebbd99', '#e0ac86', '#d29a70', '#c1865d', '#ad744b', '#97603c', '#804e30', '#693e26', '#53301e', '#3d2317'];

/** The part of a hue id or a described color that can be drawn. Anything else is ignored. */
export function hexOf(t: Tint | undefined, from: Record<string, Color>, unknown: string): string {
  const hex = typeof t === 'string' ? from[t]?.hex : t?.hex;
  return hex && /^#[0-9a-f]{6}$/i.test(hex) ? hex : unknown;
}

/** `form` picks the Spanish form of the color. */
export interface Thing { label: Both; form: number; }
export const TOPS: Record<string, Thing> = {
  tshirt: { label: both('camiseta', 't-shirt'), form: 1 }, shirt: { label: both('camisa', 'shirt'), form: 1 }, hoodie: { label: both('buzo', 'sweatshirt'), form: 0 },
  jacket: { label: both('chaqueta', 'jacket'), form: 1 }, ruana: { label: both('ruana', 'poncho'), form: 1 }, dress: { label: both('vestido', 'dress'), form: 0 },
};
export const BOTTOMS: Record<string, Thing> = {
  jeans: { label: both('jean', 'jeans'), form: 0 }, trousers: { label: both('pantalón', 'trousers'), form: 0 }, joggers: { label: both('sudadera', 'sweatpants'), form: 1 },
  skirt: { label: both('falda', 'skirt'), form: 1 }, shorts: { label: both('pantaloneta', 'shorts'), form: 1 },
};
export const SHOES: Record<string, Thing> = {
  sneakers: { label: both('tenis', 'sneakers'), form: 2 }, boots: { label: both('botas', 'boots'), form: 3 }, sandals: { label: both('sandalias', 'sandals'), form: 3 }, plain: { label: both('zapatos', 'shoes'), form: 2 },
};
export const HAIRS: Record<string, { label: Both }> = {
  short: { label: both('corto', 'short') }, long: { label: both('largo', 'long') }, bun: { label: both('recogido', 'tied back') }, curly: { label: both('crespo', 'curly') }, shaved: { label: both('rapado', 'very short') }, bald: { label: both('sin cabello', 'bald') },
};
/** `form: null` means the item is named without a color. */
export const ITEMS = {
  glasses: { label: both('gafas', 'glasses'), form: null }, cap: { label: both('gorra', 'cap'), form: 1 }, hat: { label: both('sombrero', 'hat'), form: 0 },
  backpack: { label: both('morral', 'backpack'), form: 0 }, bag: { label: both('bolso', 'handbag'), form: 0 }, cane: { label: both('bastón', 'cane'), form: null },
} as const;
export type ItemId = keyof typeof ITEMS;

/** The drawing faces us, so the left of the screen is the person's right side. */
export const PARTS = {
  head: { label: both('cabeza', 'head'), x: 84, y: 30 }, face: { label: both('cara', 'face'), x: 156, y: 84 }, neck: { label: both('cuello', 'neck'), x: 98, y: 106 },
  chest: { label: both('pecho', 'chest'), x: 120, y: 160 }, belly: { label: both('abdomen', 'belly'), x: 120, y: 226 },
  armR: { label: both('brazo derecho', 'right arm'), x: 68, y: 190 }, armL: { label: both('brazo izquierdo', 'left arm'), x: 173, y: 190 },
  handR: { label: both('mano derecha', 'right hand'), x: 61, y: 276 }, handL: { label: both('mano izquierda', 'left hand'), x: 178, y: 274 },
  legR: { label: both('pierna derecha', 'right leg'), x: 98, y: 390 }, legL: { label: both('pierna izquierda', 'left leg'), x: 143, y: 390 },
} as const;
export type PartId = keyof typeof PARTS;

export function nearestPart(x: number, y: number): PartId {
  return (Object.keys(PARTS) as PartId[]).reduce((best, id) =>
    Math.hypot(PARTS[id].x - x, PARTS[id].y - y) < Math.hypot(PARTS[best].x - x, PARTS[best].y - y) ? id : best);
}

const said = (w: Wear): boolean => w.kind !== null && (w.kind !== 'other' || !!w.other.trim());
export const clothesKnown = (p: Person): boolean => said(p.top) || said(p.shoes) || (p.top.kind !== 'dress' && said(p.bottom)) || p.items.length > 0;
/** Without a photo there must be something to recognize the person by. */
export const canDraw = (p: Person): boolean => clothesKnown(p) || said(p.hair);

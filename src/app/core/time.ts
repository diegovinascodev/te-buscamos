import { Both, lang, say } from './lang';

/** The background of the flyer has the colors of the hour the person was last seen. */
export interface Sky { until: number; name: string; top: string; bottom: string; ink: string; }
export const SKIES: Sky[] = [
  { until: 5, name: 'madrugada', top: '#0d1534', bottom: '#25376f', ink: '#ffffff' },
  { until: 7, name: 'amanecer', top: '#f5ab92', bottom: '#fde2bb', ink: '#1a1f3d' },
  { until: 11, name: 'mañana', top: '#9ad1f1', bottom: '#dbf0fa', ink: '#1a1f3d' },
  { until: 16, name: 'tarde', top: '#63b5e8', bottom: '#bfe3f7', ink: '#1a1f3d' },
  { until: 18, name: 'atardecer', top: '#ee8244', bottom: '#ffc873', ink: '#1a1f3d' },
  { until: 24, name: 'noche', top: '#141a45', bottom: '#3a3f85', ink: '#ffffff' },
];
export const skyAt = (hour: number): Sky => SKIES.find((s) => hour < s.until) ?? SKIES[5];

const NBSP = '\u00a0';
export function clock(hour: number): string {
  const h = Math.floor(hour), m = Math.round((hour - h) * 60);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')}${NBSP}${h < 12 ? 'a' : 'p'}.${lang() === 'es' ? NBSP : ''}m.`;
}

/** "I don't know the exact hour": the value is the hour used for the sky, and `from` the earliest it could be. */
export const PERIODS: { value: string; label: Both; from: number }[] = [
  { value: '~2', label: { es: 'En la madrugada', en: 'Before dawn' }, from: 0 }, { value: '~9', label: { es: 'En la mañana', en: 'In the morning' }, from: 6 },
  { value: '~14', label: { es: 'En la tarde', en: 'In the afternoon' }, from: 12 }, { value: '~20', label: { es: 'En la noche', en: 'In the evening or at night' }, from: 18 },
];
const range = (from: number, to: number) => Array.from({ length: (to - from) * 2 }, (_, i) => from + i / 2);
export const HOUR_GROUPS: { label: Both; hours: number[] }[] = [
  { label: { es: 'Mañana', en: 'Morning' }, hours: range(5, 12) }, { label: { es: 'Tarde', en: 'Afternoon' }, hours: range(12, 18) },
  { label: { es: 'Noche', en: 'Evening and night' }, hours: range(18, 24) }, { label: { es: 'Madrugada', en: 'Before dawn' }, hours: range(0, 5) },
];
/** Hour used for drawing. Before choosing one, a calm morning. */
export const hourOf = (time: string): number => (time === '' ? 9 : Number(time.replace('~', '')));
/** Earliest hour the choice can mean, to reject the future. */
export const earliest = (time: string): number => PERIODS.find((p) => p.value === time)?.from ?? hourOf(time);
export function timeText(time: string): string {
  if (time === '') return '';
  const period = PERIODS.find((p) => p.value === time);
  if (period) return say(period.label).toLowerCase();
  const h = Number(time);
  return `${lang() === 'en' ? 'at' : Math.floor(h) % 12 === 1 ? 'a la' : 'a las'} ${clock(h)}`;
}

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fromISO(iso: string): Date { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
export const toISO = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** "martes 22 de diciembre", "Tuesday, December 22" in the United States and "Tuesday 22 December" elsewhere. */
export function dayText(iso: string, country: string): string {
  const d = fromISO(iso);
  if (lang() === 'es') return `${DAYS[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
  return d.toLocaleDateString(['US', 'PR', 'CA'].includes(country) ? 'en-US' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

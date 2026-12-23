import { CODES, POLICE, ZONES } from './countries-data';
import { lang } from './lang';

/** Number to call where the person went missing. Empty when no reliable source has it: then the family writes it. */
export const policeOf = (code: string): string => POLICE[code] ?? '';

/** Guesses the country from the time zone of the device. It asks for no permission and sends nothing. */
export function countryOf(timeZone: string): string {
  const place = timeZone.split('/').pop() ?? '';
  return Object.keys(ZONES).find((c) => ZONES[c].split(' ').includes(place)) ?? '';
}
export const hereCountry = (): string => countryOf(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '');

/** The browser already knows the name of every country in every language. */
export function countryNames(): { code: string; name: string }[] {
  const names = new Intl.DisplayNames([lang()], { type: 'region' });
  return CODES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) => a.name.localeCompare(b.name, lang()));
}

/** Where people measure each other in feet and inches. */
export const usesFeet = (code: string): boolean => ['US', 'PR', 'GB', 'CA'].includes(code);
/** Where most names on the map are not in our alphabet: there the search asks for them in English. */
const OTHER_ALPHABET = 'AE AF AM BD BG BH BT BY CN CY DZ EG ER ET GE GR HK IL IQ IR JO JP KG KH KP KR KW KZ LA LB LK LY MA MK MM MN MO NP OM PK PS QA RS RU SA SD SY TH TJ TN TW UA YE'.split(' ');
export const otherAlphabet = (code: string): boolean => OTHER_ALPHABET.includes(code);

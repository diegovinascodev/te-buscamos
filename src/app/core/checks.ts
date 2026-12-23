import { t } from './lang';
import { Person, canDraw } from './person';
import { ScreenId } from './screens';
import { earliest, fromISO } from './time';

export interface Issue { screen: ScreenId; text: string; }
export const isMinor = (p: Person): boolean => p.age !== null && p.age < 18;

/** A number with missing digits is worse than none: people would call a stranger. */
export function badPhone(s: string, country: string): boolean {
  const typed = s.trim(), digits = typed.replace(/\D/g, '').length;
  if (!typed || /[a-z]/i.test(typed)) return false;
  if (typed.startsWith('+')) return digits < 8 || digits > 15;
  return country === 'CO' ? digits !== 10 && digits !== 12 : digits < 6 || digits > 15;
}

/** What still keeps the flyer from being shared. */
export function issues(p: Person, hasPhoto: boolean, now: Date): Issue[] {
  const r: Issue[] = [], say = t().issues;
  const add = (screen: ScreenId, text: string) => r.push({ screen, text });
  if (!p.name.trim()) add('name', say.name);
  if (!p.country) add('name', say.country);
  if (p.age === null) add('body', say.age);
  else if (isMinor(p)) add('body', say.minor);
  if (!hasPhoto && !canDraw(p)) add('photo', say.look);
  if (p.time === '') add('when', say.hour);
  else {
    const seen = fromISO(p.date);
    seen.setMinutes(earliest(p.time) * 60);
    if (seen > now) add('when', say.future);
  }
  if (!p.city.trim()) add('where', say.town);
  if (!p.police.trim()) add('contact', say.police);
  if (p.contacts.some((c) => badPhone(c.phone, p.country))) add('contact', say.phone);
  return r;
}

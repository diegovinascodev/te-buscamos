import { computed, signal } from '@angular/core';
import { en } from './text-en';
import { es } from './text-es';

export type Lang = 'es' | 'en';
/** A name in every language of the page. */
export type Both = Record<Lang, string>;
/** Every language must have the same texts as the Spanish one: the compiler checks it. */
export type Text = typeof es;

/** `?lang=en` in the address wins. Without it, the language of the browser. */
function guess(): Lang {
  const asked = new URLSearchParams(location.search).get('lang');
  if (asked === 'es' || asked === 'en') return asked;
  return /^es\b/i.test(navigator.language) ? 'es' : 'en';
}
export const lang = signal<Lang>(guess());
export const t = computed<Text>(() => (lang() === 'es' ? es : en));
export const say = (b: Both): string => b[lang()];

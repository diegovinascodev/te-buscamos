import { Person } from './person';

/** One question per screen, in this order. */
const SCREENS = ['name', 'body', 'photo', 'skin', 'hair', 'top', 'bottom', 'shoes', 'items', 'marks', 'extra', 'when', 'where', 'map', 'contact', 'flyer'] as const;
export type ScreenId = (typeof SCREENS)[number];
export const isScreen = (s: string | null): s is ScreenId => SCREENS.includes(s as ScreenId);

/** A dress already covers the lower part, so that question is skipped. */
export const screensFor = (p: Person): ScreenId[] => SCREENS.filter((s) => s !== 'bottom' || p.top.kind !== 'dress');

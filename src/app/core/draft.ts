import { Injectable, computed, signal } from '@angular/core';
import { flyerArt, loadFonts } from '../flyer/paint';
import { FormatId } from '../flyer/plan';
import { PhotoEdit, fit, freshEdit } from '../photo/crop';
import { Photo, openPhoto, renderPhoto } from '../photo/photo';
import { policeOf } from './countries';
import { isMinor, issues } from './checks';
import { Person } from './person';
import { blank } from './samples';
import { ScreenId, screensFor } from './screens';
import { Spot } from './towns';

/** The flyer being made. It lives in this tab's memory: no server, no localStorage, no cookies. */
@Injectable({ providedIn: 'root' })
export class Draft {
  readonly person = signal<Person>(blank());
  readonly photo = signal<Photo | null>(null);
  readonly edit = signal<PhotoEdit>(freshEdit());
  readonly tool = signal<'move' | 'smudge'>('move');
  readonly brush = signal(8);
  readonly format = signal<FormatId>('post');
  /** Center of the town: the first point on the map, and where to look for places. */
  readonly center = signal<Spot | null>(null);
  /** Who put the point there. One marked by hand is never moved just because someone keeps typing. */
  readonly pinned = signal<'town' | 'place' | 'hand'>('town');
  readonly fonts = signal(false);
  private readonly history = signal<PhotoEdit[]>([]);
  readonly canUndo = computed(() => this.history().length > 0);

  readonly screen = signal<ScreenId>('name');
  /** True while fixing one answer from the last page: "Seguir" goes straight back to the flyer. */
  readonly fixing = signal(false);
  readonly screens = computed(() => screensFor(this.person()));
  readonly progress = computed(() => this.screens().indexOf(this.screen()) / (this.screens().length - 1));
  readonly minor = computed(() => isMinor(this.person()));

  readonly issues = computed(() => issues(this.person(), !!this.photo(), new Date()));
  /** The edited photo. Computed only when it is on screen, never while dragging. */
  readonly picture = computed(() => { const p = this.photo(); return p ? renderPhoto(p, this.edit(), 1100) : null; });
  readonly art = computed(() => { this.fonts(); return flyerArt(this.person(), this.picture(), this.format()); });
  readonly started = computed(() => !this.person().invented && (!!this.person().name || !!this.photo()));

  constructor() { loadFonts().then(() => this.fonts.set(true), () => undefined); }

  patch(change: Partial<Person>): void { this.person.update((p) => ({ ...p, ...change })); }
  start(p: Person, screen: ScreenId = 'name'): void { this.person.set(p); this.dropPhoto(); this.center.set(null); this.pinned.set('town'); this.fixing.set(false); this.screen.set(screen); this.format.set('post'); }

  /** Another country is another police number and other towns. */
  toCountry(country: string): void { this.center.set(null); this.pinned.set('town'); this.patch({ country, police: policeOf(country), city: '', place: '', point: null }); }
  /** Choosing a town already puts the point on the map. */
  toTown(city: string, at: Spot | null): void { this.center.set(at); this.pinned.set('town'); this.patch({ city, point: at, showMap: true }); }
  /** Choosing a place moves the point there. While typing, a point that came from another place goes back to the town. */
  toPlace(place: string, at: Spot | null): void {
    if (at) { this.pinned.set('place'); this.patch({ place, point: at, showMap: true }); }
    else if (this.pinned() === 'place') { this.pinned.set('town'); this.patch({ place, point: this.center() }); }
    else this.patch({ place });
  }
  mark(at: Spot | null): void { this.pinned.set('hand'); this.patch({ point: at, showMap: true }); }

  next(): void {
    if (this.minor()) return;
    const all = this.screens();
    this.screen.set(this.fixing() ? 'flyer' : all[Math.min(all.indexOf(this.screen()) + 1, all.length - 1)]);
    if (this.screen() === 'flyer') this.fixing.set(false);
  }
  back(): void { const all = this.screens(); this.fixing.set(false); this.screen.set(all[Math.max(0, all.indexOf(this.screen()) - 1)]); }
  fix(screen: ScreenId): void { this.fixing.set(true); this.screen.set(screen); }

  async open(file: Blob): Promise<void> {
    const photo = await openPhoto(file);
    this.photo.set(photo); this.edit.set(fit(freshEdit(), photo)); this.history.set([]); this.tool.set('move');
  }
  dropPhoto(): void { this.photo.set(null); this.edit.set(freshEdit()); this.history.set([]); }

  /** Remembers the photo as it is now, so the next change can be undone. */
  remember(): void { this.history.update((h) => [...h.slice(-29), this.edit()]); }
  change(change: Partial<PhotoEdit>): void { const p = this.photo(); if (p) this.edit.update((e) => fit({ ...e, ...change }, p)); }
  undo(): void { const h = this.history(); if (h.length) { this.edit.set(h[h.length - 1]); this.history.set(h.slice(0, -1)); } }
}

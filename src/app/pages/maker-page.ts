import { Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { badPhone } from '../core/checks';
import { countryNames, usesFeet } from '../core/countries';
import { Draft } from '../core/draft';
import { say, t } from '../core/lang';
import { BOTTOMS, COLORS, Contact, HAIRS, HAIR_COLORS, ITEMS, ItemId, PARTS, PartId, Person, SHOES, SKINS, TOPS, Tint } from '../core/person';
import { rosalba } from '../core/samples';
import { ScreenId, isScreen } from '../core/screens';
import { HOUR_GROUPS, PERIODS, clock, toISO } from '../core/time';
import { Land, loadLand } from '../core/towns';
import { capital } from '../core/words';
import { PhotoCard } from '../photo/photo-card';
import { PhotoControls } from '../photo/photo-controls';
import { PhotoStage } from '../photo/photo-stage';
import { Choices, Option } from '../shared/choices';
import { FigureView } from '../shared/figure-view';
import { Palette } from '../shared/palette';
import { Toast } from '../shared/toast';
import { PlaceField } from '../shared/place-field';
import { TownField } from '../shared/town-field';
import { WearQuestion } from '../shared/wear-question';
import { ZoneMap } from '../shared/zone-map';
import { Finish } from './finish';

export const MAX_MARKS = 3;
const FIGURE_SCREENS: ScreenId[] = ['skin', 'hair', 'top', 'bottom', 'shoes', 'items', 'marks', 'extra'];

/** One question at a time. The finished flyer only shows up on the last screen. */
@Component({
  selector: 'app-maker-page',
  imports: [Choices, FigureView, Finish, Palette, PhotoCard, PhotoControls, PhotoStage, PlaceField, TownField, WearQuestion, ZoneMap],
  templateUrl: './maker-page.html',
})
export class MakerPage {
  protected readonly draft = inject(Draft);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);
  private readonly question = viewChild<ElementRef<HTMLElement>>('question');
  protected readonly screen = this.draft.screen;
  protected readonly person = this.draft.person;
  protected readonly percent = computed(() => Math.round(this.draft.progress() * 100));
  protected readonly scene = computed(() => { const s = this.screen(); return s === 'photo' ? s : s === 'where' || s === 'map' ? 'map' : FIGURE_SCREENS.includes(s) ? 'figure' : null; });
  protected readonly t = t;
  protected readonly say = say;
  protected readonly countries = computed(countryNames);
  protected readonly inColombia = computed(() => this.person().country === 'CO');
  /** Towns of the country. They change with it, and an answer that arrives late is dropped. */
  protected readonly land = signal<Land | null>(null);

  protected readonly skins = SKINS;
  protected readonly hairs = HAIRS;
  protected readonly hairColors = HAIR_COLORS;
  protected readonly tops = TOPS;
  protected readonly bottoms = BOTTOMS;
  protected readonly shoes = SHOES;
  protected readonly colors = COLORS;
  protected readonly items = Object.entries(ITEMS).map(([id, x]) => ({ id: id as ItemId, label: x.label }));
  protected readonly parts = Object.entries(PARTS).map(([id, x]) => ({ id: id as PartId, label: x.label }));
  protected readonly voices = computed<Option[]>(() => (['ella', 'el', 'nombre'] as const).map((value) => ({ value, label: t().name.voices[value] })));
  protected readonly reaches = computed<Option[]>(() => [1, 3, 5, 10, 30].map((value) => ({ value, label: this.feet() ? `${value} km (${value < 2 ? 0.6 : Math.round(value * 0.62)} mi)` : `${value} km` })));
  protected readonly today = toISO(new Date());
  protected readonly periods = PERIODS;
  protected readonly hours = HOUR_GROUPS;
  protected readonly clock = clock;
  protected readonly capital = capital;
  protected readonly maxMarks = MAX_MARKS;

  /** Without a name there is no flyer, and a child's flyer is not made here. */
  protected readonly blocked = computed(() => (this.screen() === 'name' ? !this.person().name.trim() || !this.person().country : this.draft.minor()));
  protected readonly answered = computed(() => {
    const p = this.person();
    switch (this.screen()) {
      case 'body': return p.age !== null;
      case 'photo': return !!this.draft.photo();
      case 'skin': return p.skin !== null;
      case 'hair': return p.hair.kind !== null;
      case 'top': return p.top.kind !== null;
      case 'bottom': return p.bottom.kind !== null;
      case 'shoes': return p.shoes.kind !== null;
      case 'items': return p.items.length > 0 || !!p.itemOther.trim();
      case 'marks': return p.marks.length > 0;
      case 'extra': return !!p.extra.trim();
      case 'when': return p.time !== '';
      case 'where': return !!p.city.trim();
      case 'map': return !!p.point;
      case 'contact': return p.contacts.some((c) => c.phone.trim());
      default: return true;
    }
  });

  constructor() {
    // Nothing is saved, so a reload loses the flyer. The map and the towns load early:
    // a weak signal or a new version published halfway does not leave someone without them.
    setTimeout(() => { void import('leaflet').catch(() => undefined); }, 1200);
    effect(() => {
      const country = this.person().country;
      untracked(() => {
        this.land.set(null);
        if (country) loadLand(country).then((l) => { if (this.person().country === country) this.land.set(l); }, () => undefined);
      });
    });
    // Each question is a step in the browser's history, so the phone's back button goes to the previous one.
    const params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });
    let shown: ScreenId | null = null;
    effect(() => {
      const asked = params().get('paso'), wanted: ScreenId = isScreen(asked) ? asked : 'name';
      untracked(() => {
        if (shown === null) { if (wanted !== this.screen()) void this.go(this.screen(), true); }
        else if (wanted !== this.screen()) { this.draft.fixing.set(false); this.screen.set(wanted); }
      });
    });
    effect(() => {
      const screen = this.screen();
      untracked(() => {
        if (shown !== null && shown !== screen) {
          if ((params().get('paso') ?? 'name') !== screen) void this.go(screen, false);
          setTimeout(() => { window.scrollTo(0, 0); this.question()?.nativeElement.querySelector('h1')?.focus({ preventScroll: true }); });
        }
        shown = screen;
      });
    });
  }
  private go(screen: ScreenId, replaceUrl: boolean): Promise<boolean> { return this.router.navigate(['/'], { queryParams: screen === 'name' ? {} : { paso: screen }, replaceUrl }); }

  protected text(e: Event): string { return (e.target as HTMLInputElement).value; }
  protected checked(e: Event): boolean { return (e.target as HTMLInputElement).checked; }
  protected number(e: Event): number | null { const v = this.text(e); return v === '' ? null : Math.max(0, Math.round(Number(v))); }
  protected set(change: Partial<Person>): void { this.draft.patch(change); }
  protected example(): void { this.draft.start(rosalba(), 'flyer'); }

  protected readonly feet = computed(() => usesFeet(this.person().country));
  /** Feet and inches of the height, kept in centimeters. */
  protected readonly tall = computed(() => { const h = this.person().height, all = h === null ? null : Math.round(h / 2.54); return all === null ? { ft: null, inch: null } : { ft: Math.floor(all / 12), inch: all % 12 }; });
  protected setFeet(ft: number | null, inch: number | null): void { this.set({ height: ft === null ? null : Math.round((ft * 12 + Math.min(11, inch ?? 0)) * 2.54) }); }

  protected readonly typing = signal(false);
  protected readonly wrongPhone = computed(() => this.person().contacts.some((c) => badPhone(c.phone, this.person().country)));

  private readonly last = signal<ItemId | null>(null);
  /** The item whose color is being asked: the last one picked that has a color. */
  protected readonly dyeing = computed(() => {
    const own = this.person().items.filter((i) => ITEMS[i].form !== null), last = this.last();
    return last && own.includes(last) ? last : own[own.length - 1] ?? null;
  });
  protected ofItem(id: ItemId): string { return t().items.color(say(ITEMS[id].label), ITEMS[id].form === 1); }
  protected tinted(id: ItemId, tint: Tint | undefined): Person['itemTints'] { return { ...this.person().itemTints, [id]: tint }; }
  protected toggleItem(id: ItemId, on: boolean): void {
    const rest = this.person().items.filter((i) => i !== id && !(on && ((id === 'cap' && i === 'hat') || (id === 'hat' && i === 'cap'))));
    if (on) this.last.set(id);
    this.set({ items: on ? [...rest, id] : rest });
  }

  protected addMark(part: PartId): void {
    if (this.person().marks.length >= MAX_MARKS) return this.toast.say(t().marks.enough);
    this.set({ marks: [...this.person().marks, { part, text: '' }] });
    setTimeout(() => this.question()?.nativeElement.querySelector<HTMLInputElement>('.mark:last-of-type input')?.focus());
  }
  protected changeMark(i: number, change: { part?: PartId; text?: string }): void { this.set({ marks: this.person().marks.map((m, j) => (j === i ? { ...m, ...change } : m)) }); }
  protected dropMark(i: number): void { this.set({ marks: this.person().marks.filter((_, j) => j !== i) }); }

  protected changeContact(i: number, change: Partial<Contact>): void { this.set({ contacts: this.person().contacts.map((c, j) => (j === i ? { ...c, ...change } : c)) }); }
  protected addContact(): void { this.set({ contacts: [...this.person().contacts, { who: '', phone: '' }] }); }
}

import { Component, ElementRef, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { t } from '../core/lang';
import { Spot, Town, findTowns, plain } from '../core/towns';
import { PlaceSearch } from './place-search';

/** Any town of the country. The small villages that are not on the list are looked up on the map. */
@Component({
  selector: 'app-town-field',
  providers: [PlaceSearch],
  template: `
    <div class="field town">
      <label for="city">{{ t().where.town }}</label>
      <input #box id="city" maxlength="50" autocomplete="off" [placeholder]="example()" [value]="value()" (input)="typed($any($event.target).value)" (keydown.enter)="first($event)" (change)="settle()">
      @if (open() && found().length) { <ul (mousedown)="$event.preventDefault()">@for (o of found(); track $index) { <li><button type="button" (click)="take(o)">{{ o.label }}</button></li> }</ul> }
      @else if (!value()) { <p class="help">{{ t().where.townHelp }}</p> }
    </div>`,
})
export class TownField {
  private readonly search = inject(PlaceSearch);
  protected readonly t = t;
  readonly value = input.required<string>();
  readonly country = input.required<string>();
  readonly towns = input.required<Town[]>();
  readonly city = output<{ text: string; at: Spot | null }>();
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');
  protected readonly open = signal(false);
  protected readonly example = computed(() => this.towns()[0] && (this.country() === 'CO' ? 'Neiva' : this.towns()[0].name));
  private readonly listed = computed(() => findTowns(this.towns(), this.value()));
  protected readonly found = computed<Town[]>(() => {
    const here = this.listed(), far = this.search.places().map((p) => ({ name: p.name, label: [p.name, p.detail].filter(Boolean).join(', '), at: p.at }));
    return [...here, ...far.filter((f) => !here.some((h) => plain(h.name) === plain(f.name) && Math.hypot(h.at[0] - f.at[0], h.at[1] - f.at[1]) < 0.2))].slice(0, 7);
  });

  protected typed(text: string): void {
    this.open.set(true); this.city.emit({ text, at: null });
    const exact = findTowns(this.towns(), text)[0];
    if (exact && plain(exact.name) === plain(text)) this.search.stop(); else this.search.look(text, this.country(), null);
  }
  protected first(e: Event): void { const o = this.open() && this.found()[0]; if (o) { e.preventDefault(); this.take(o); } }
  /** Someone wrote the whole name and went on without choosing: it still counts. */
  protected settle(): void { const o = this.open() && this.found().find((x) => plain(x.name) === plain(this.value()) || plain(x.label) === plain(this.value())); if (o) this.city.emit({ text: o.label, at: o.at }); }
  protected take(o: Town): void { this.open.set(false); this.search.stop(); this.city.emit({ text: o.label, at: o.at }); this.box().nativeElement.blur(); }
}

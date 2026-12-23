import { Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { t } from '../core/lang';
import { Place, samePlace } from '../core/places';
import { Spot } from '../core/towns';
import { PlaceSearch } from './place-search';

/** A park, a station or a neighborhood near the town. Choosing one moves the point on the map. */
@Component({
  selector: 'app-place-field',
  providers: [PlaceSearch],
  template: `
    <div class="field town">
      <label for="place">{{ t().where.place }}</label>
      <input #box id="place" maxlength="50" autocomplete="off" [placeholder]="t().where.placeExample" [value]="value()" (input)="typed($any($event.target).value)" (keydown.enter)="first($event)" (change)="settle()">
      @if (open() && search.places().length) { <ul (mousedown)="$event.preventDefault()">@for (p of search.places(); track $index) { <li><button type="button" (click)="take(p)">{{ p.name }}@if (p.detail) {<small>{{ p.detail }}</small>}</button></li> }</ul> }
      <p class="help">{{ t().where.placeHelp }}</p>
    </div>`,
})
export class PlaceField {
  protected readonly search = inject(PlaceSearch);
  protected readonly t = t;
  readonly value = input.required<string>();
  readonly country = input.required<string>();
  readonly near = input.required<Spot | null>();
  readonly place = output<{ text: string; at: Spot | null }>();
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');
  protected readonly open = signal(false);

  protected typed(text: string): void { this.open.set(true); this.place.emit({ text, at: null }); if (this.near()) this.search.look(text, this.country(), this.near()); }
  protected first(e: Event): void { const p = this.open() && this.search.places()[0]; if (p) { e.preventDefault(); this.take(p); } }
  /** Went on without choosing: the point moves only if the first result has every word that was typed. */
  protected settle(): void { const p = this.open() && this.search.places()[0]; if (p && samePlace(this.value(), p.name)) this.place.emit({ text: this.value(), at: p.at }); }
  protected take(p: Place): void {
    this.open.set(false); this.search.stop();
    // A name in another alphabet would leave the family unable to read their own flyer.
    this.place.emit({ text: /\p{Script=Latin}/u.test(p.name) ? p.name.slice(0, 50) : this.value(), at: p.at });
    this.box().nativeElement.blur();
  }
}

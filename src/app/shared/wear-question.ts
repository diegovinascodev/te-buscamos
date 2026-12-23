import { Component, computed, input, model } from '@angular/core';
import { Both, say, t } from '../core/lang';
import { COLORS, Color, Wear, unsaid } from '../core/person';
import { Choices } from './choices';
import { Palette } from './palette';

/** A garment or the hair: what it is, or "Otro" in the family's own words, and then its color. */
@Component({
  selector: 'app-wear-question',
  imports: [Choices, Palette],
  template: `
    <app-choices [title]="title()" [quiet]="true" [options]="options()" [value]="value().kind" (valueChange)="value.set({ kind: $event, other: value().other, tint: value().tint })" />
    @if (value().kind === 'other') {
      <div class="field"><label [for]="field()">{{ t().wear.tell }}</label><input [id]="field()" maxlength="60" [placeholder]="example()" [value]="value().other" (input)="value.set({ kind: 'other', other: $any($event.target).value, tint: value().tint })"></div>
    }
    @if (value().kind && value().kind !== 'bald') { <app-palette [from]="colors()" [example]="colorExample()" [value]="value().tint" (valueChange)="value.set({ kind: value().kind, other: value().other, tint: $event ?? null })" /> }
    @if (value().kind) { <button type="button" class="link" (click)="value.set(clear())">{{ t().wear.unsure }}</button> }`,
})
export class WearQuestion {
  readonly title = input.required<string>();
  readonly field = input.required<string>();
  readonly from = input.required<Record<string, { label: Both }>>();
  readonly colors = input<Record<string, Color>>(COLORS);
  readonly example = input.required<string>();
  readonly colorExample = input('');
  readonly value = model.required<Wear>();
  protected readonly t = t;
  protected readonly clear = unsaid;
  protected readonly options = computed(() => [...Object.entries(this.from()).map(([value, x]) => ({ value, label: say(x.label) })), { value: 'other', label: t().other }]);
}

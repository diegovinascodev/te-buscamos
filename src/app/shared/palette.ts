import { Component, computed, input, model } from '@angular/core';
import { say, t } from '../core/lang';
import { Color, Tint } from '../core/person';
let serial = 0;

/** Many colors with their name, plus "Otro" to describe the one that is missing. */
@Component({
  selector: 'app-palette',
  template: `
    <fieldset class="dots">
      <legend>{{ title() || t().color.title }}@if (current()) {: <b>{{ current() }}</b>}</legend>
      <div>
        @for (o of options(); track o.id) {
          <label [title]="o.label"><input type="radio" [name]="name" [checked]="o.id === value()" (change)="value.set(o.id)"><span [style.--c]="o.hex"></span><i>{{ o.label }}</i></label>
        }
        <label class="any" [title]="t().color.other"><input type="radio" [name]="name" [checked]="!!own()" (change)="value.set({ hex: '#8a93ad', text: '' })"><span></span><i>{{ t().color.other }}</i><b aria-hidden="true">{{ t().other }}</b></label>
      </div>
      @if (own(); as o) {
        <div class="own">
          <input type="color" [attr.aria-label]="t().color.draw" [value]="o.hex" (input)="describe({ hex: text($event) })">
          <input type="text" maxlength="40" [placeholder]="example() || t().color.example" [attr.aria-label]="t().color.describe" [value]="o.text" (input)="describe({ text: text($event) })">
        </div>
      }
    </fieldset>`,
})
export class Palette {
  readonly title = input('');
  readonly from = input.required<Record<string, Color>>();
  readonly example = input('');
  readonly value = model.required<Tint | undefined>();
  protected readonly t = t;
  protected readonly name = `palette-${++serial}`;
  protected readonly options = computed(() => Object.entries(this.from()).map(([id, c]) => ({ id, hex: c.hex, label: say(c.label) })));
  protected readonly own = computed(() => { const v = this.value(); return v && typeof v === 'object' ? v : null; });
  protected readonly current = computed(() => { const v = this.value(); return typeof v === 'string' ? say(this.from()[v].label) : this.own() ? t().color.otherShort : ''; });
  protected describe(change: { hex?: string; text?: string }): void { const o = this.own(); if (o) this.value.set({ ...o, ...change }); }
  protected text(e: Event): string { return (e.target as HTMLInputElement).value; }
}

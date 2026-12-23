import { Component, input, model } from '@angular/core';
import { capital } from '../core/words';

export interface Option { value: string | number; label: string; }
let serial = 0;

/** One choice among a few, as buttons. */
@Component({
  selector: 'app-choices',
  template: `
    <fieldset class="chips">
      <legend [class.hidden]="quiet()">{{ title() }}</legend>
      <div>
        @for (o of options(); track o.value) {
          <label><input type="radio" [name]="name" [checked]="o.value === value()" (change)="value.set(o.value)"><span>{{ capital(o.label) }}</span></label>
        }
      </div>
    </fieldset>`,
})
export class Choices {
  readonly title = input.required<string>();
  /** The question on the screen already says it: only screen readers get the title. */
  readonly quiet = input(false);
  readonly options = input.required<Option[]>();
  readonly value = model.required<any>();
  protected readonly name = `choice-${++serial}`;
  protected readonly capital = capital;
}

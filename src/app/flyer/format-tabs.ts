import { Component, model } from '@angular/core';
import { t } from '../core/lang';
import { FORMAT_IDS, FormatId } from './plan';

@Component({
  selector: 'app-format-tabs',
  template: `
    <div class="tabs" role="group" [attr.aria-label]="t().formats.title">
      @for (id of ids; track id) { <button type="button" [attr.aria-pressed]="id === format()" (click)="format.set(id)">{{ t().formats[id].label }}</button> }
    </div>
    <p>{{ t().formats.for(t().formats[format()].use) }}</p>`,
})
export class FormatTabs {
  readonly format = model.required<FormatId>();
  protected readonly ids = FORMAT_IDS;
  protected readonly t = t;
}

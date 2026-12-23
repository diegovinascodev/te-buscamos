import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { Draft } from '../core/draft';
import { t } from '../core/lang';
import { FlyerCanvas } from '../flyer/flyer-canvas';
import { FormatTabs } from '../flyer/format-tabs';
import { foundArt } from '../flyer/paint';
import { FormatId } from '../flyer/plan';
import { ShareBox } from '../flyer/share-box';

@Component({
  selector: 'app-found-page',
  imports: [FlyerCanvas, FormatTabs, ShareBox],
  template: `
    <section class="two">
      <div class="stage"><app-format-tabs [(format)]="format" /><app-flyer [art]="art()" /></div>
      <div class="panel">
        <h1>{{ t().found.title }}</h1>
        <p class="intro">{{ t().found.intro }}</p>
        <div class="field"><label for="found">{{ t().found.name }}</label><input id="found" maxlength="24" autocomplete="off" [value]="name()" (input)="name.set($any($event.target).value)"></div>
        <app-share-box [art]="art()" [caption]="caption()" [name]="name() + ' ' + t().found.slug" [format]="t().formats[format()].label" [ready]="!!name().trim()" />
        <h3>{{ t().found.after }}</h3>
        <ul class="plain"><li>{{ draft.person().country === 'CO' ? t().found.tellCo : t().found.tell }}</li><li>{{ t().found.erase }}</li></ul>
      </div>
    </section>`,
})
export class FoundPage {
  protected readonly draft = inject(Draft);
  protected readonly t = t;
  protected readonly name = linkedSignal(() => this.draft.person().name);
  protected readonly format = signal<FormatId>('post');
  protected readonly art = computed(() => { this.draft.fonts(); return foundArt(this.name(), this.format()); });
  protected readonly caption = computed(() => t().found.caption(this.name().trim() || '…'));
}

import { Component, computed, inject, signal } from '@angular/core';
import { Draft } from '../core/draft';
import { t } from '../core/lang';
import { clothesKnown } from '../core/person';
import { blank } from '../core/samples';
import { caption } from '../core/words';
import { FlyerCanvas } from '../flyer/flyer-canvas';
import { FormatTabs } from '../flyer/format-tabs';
import { ShareBox } from '../flyer/share-box';
import { Toast } from '../shared/toast';

/** The last screen: the finished flyer, ready to share, and the way back to any answer. */
@Component({
  selector: 'app-finish',
  imports: [FlyerCanvas, FormatTabs, ShareBox],
  template: `
    <section class="two">
      <div class="stage"><app-format-tabs [(format)]="draft.format" /><app-flyer [art]="draft.art()" (mapFailed)="noMap()" /></div>
      <div class="panel">
        @if (person().invented) {
          <h1>{{ t().finish.example }}</h1>
          <p class="intro">{{ t().finish.exampleIntro }}</p>
          <button type="button" class="strong wide" (click)="clear()">{{ t().finish.mine }}</button>
        } @else { <h1>{{ draft.issues().length ? t().finish.almost : t().finish.ready }}</h1> }
        @if (draft.issues().length) {
          <ul class="issues">@for (i of draft.issues(); track i.text) { <li><span>{{ i.text }}</span><button type="button" (click)="draft.fix(i.screen)">{{ t().finish.complete }}</button></li> }</ul>
        } @else {
          <label class="check"><input type="checkbox" [checked]="person().allowed" (change)="draft.patch({ allowed: $any($event.target).checked })"><span>{{ t().finish.allowed }}</span></label>
          <app-share-box [art]="draft.art()" [caption]="caption()" [name]="person().name" [format]="t().formats[draft.format()].label" [ready]="person().allowed" />
        }
        <h2>{{ t().finish.change }}</h2>
        <div class="fixes">@for (s of fixable(); track s) { <button type="button" (click)="draft.fix(s)">{{ t().screens[s] }}</button> }</div>
        @if (person().point) { <label class="check"><input type="checkbox" [checked]="person().showMap" (change)="draft.patch({ showMap: $any($event.target).checked })"><span>{{ t().finish.showMap }}</span></label> }
        @if (draft.photo() && dressed()) { <label class="check"><input type="checkbox" [checked]="person().showDrawing" (change)="draft.patch({ showDrawing: $any($event.target).checked })"><span>{{ t().finish.showDrawing }}</span></label> }
        @if (pinkAlert()) { <p class="note">{{ t().finish.pink }}</p> }
        @if (!person().invented) { <p class="help">{{ t().finish.swapHelp }}</p> }
        <div class="row">
          @if (sure()) { <button type="button" class="danger" (click)="clear()">{{ t().finish.clearYes }}</button><button type="button" class="soft" (click)="sure.set(false)">{{ t().finish.no }}</button> }
          @else if (!person().invented) { <button type="button" class="soft" (click)="sure.set(true)">{{ t().finish.clear }}</button> }
        </div>
      </div>
    </section>`,
})
export class Finish {
  protected readonly draft = inject(Draft);
  private readonly toast = inject(Toast);
  protected readonly person = this.draft.person;
  protected readonly t = t;
  protected readonly sure = signal(false);
  protected readonly caption = computed(() => caption(this.person()));
  protected readonly dressed = computed(() => clothesKnown(this.person()));
  protected readonly fixable = computed(() => this.draft.screens().filter((s) => s !== 'flyer'));
  /** Colombia's Alerta Rosa covers women of any age and young people up to 28. */
  protected readonly pinkAlert = computed(() => { const p = this.person(); return p.country === 'CO' && p.age !== null && !this.draft.minor() && (p.voice === 'ella' || p.age <= 28); });
  protected noMap(): void { this.draft.patch({ showMap: false }); this.toast.say(t().finish.noMap); }
  protected clear(): void { this.draft.start(blank()); }
}

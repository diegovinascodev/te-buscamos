import { Component, effect, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Draft } from './core/draft';
import { lang, t } from './core/lang';
import { rosalba } from './core/samples';
import { Toast } from './shared/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <p class="urgent">{{ t().urgent.before }}@if (draft.person().police; as n) {{{ t().urgent.to }}<a [href]="'tel:' + n">{{ n }}</a>} @else {{{ t().urgent.police }}}{{ t().urgent.after }}{{ draft.person().country === 'CO' ? t().urgent.wait72 : t().urgent.wait }}</p>
    <header class="bar">
      <a class="brand" routerLink="/">Te buscamos</a>
      <a class="found" routerLink="/aparecio" routerLinkActive="on" ariaCurrentWhenActive="page">{{ t().bar.found }}</a>
      <button type="button" class="swap" (click)="swap()">{{ t().bar.swap }}</button>
    </header>
    <main><router-outlet /></main>
    <p class="toast" role="status" [class.show]="toast.text()">{{ toast.text() }}</p>`,
  // Nothing is saved anywhere, so closing the tab loses the flyer: the browser asks first.
  host: { '(window:beforeunload)': 'draft.started() && $event.preventDefault()' },
})
export class App {
  protected readonly draft = inject(Draft);
  protected readonly toast = inject(Toast);
  protected readonly t = t;
  constructor() { effect(() => { document.documentElement.lang = lang(); }); }
  /** The whole page and the flyer change at once. What the family typed stays as it is. */
  protected swap(): void {
    lang.update((l) => (l === 'es' ? 'en' : 'es'));
    if (this.draft.person().invented) this.draft.person.set(rosalba());
  }
}

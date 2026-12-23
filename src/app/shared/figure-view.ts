import { Component, computed, input, output } from '@angular/core';
import { t } from '../core/lang';
import { FIGURE, figureUrl } from '../core/figure';
import { PARTS, PartId, Person, nearestPart } from '../core/person';

/** Part of the body each question talks about: the drawing moves closer to it. */
const CLOSE: Record<string, [number, number]> = { skin: [-14, 210], hair: [-14, 150], top: [84, 300], bottom: [226, 522], shoes: [390, 522] };

@Component({
  selector: 'app-figure-view',
  template: `
    <div class="figure" [style.--k]="lens().k" [style.--y]="lens().y + '%'">
      <img [src]="url()" [alt]="t().figure" (click)="tapped($event)">
      @if (question() === 'marks') { @for (m of person().marks; track $index) { <b [style.left.%]="spot(m.part).x" [style.top.%]="spot(m.part).y">{{ $index + 1 }}</b> } }
    </div>`,
})
export class FigureView {
  readonly person = input.required<Person>();
  readonly question = input.required<string>();
  protected readonly t = t;
  readonly tap = output<PartId>();
  protected readonly url = computed(() => figureUrl(this.person()));
  protected readonly lens = computed(() => { const [from, to] = CLOSE[this.question()] ?? [FIGURE.top, 522]; return { k: FIGURE.h / (to - from), y: (-(from - FIGURE.top) / FIGURE.h) * 100 }; });
  protected spot(part: PartId) { return { x: (PARTS[part].x / FIGURE.w) * 100, y: ((PARTS[part].y - FIGURE.top) / FIGURE.h) * 100 }; }
  protected tapped(e: MouseEvent): void {
    const box = (e.target as HTMLElement).getBoundingClientRect();
    this.tap.emit(nearestPart(((e.clientX - box.left) / box.width) * FIGURE.w, ((e.clientY - box.top) / box.height) * FIGURE.h + FIGURE.top));
  }
}

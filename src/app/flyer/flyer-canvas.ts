import { Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { Art, preview } from './paint';

@Component({
  selector: 'app-flyer',
  template: '<canvas #canvas role="img" [attr.aria-label]="art().plan.alt" [style.--ratio]="art().plan.w / art().plan.h"></canvas>',
})
export class FlyerCanvas {
  readonly art = input.required<Art>();
  readonly mapFailed = output<void>();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private turn = 0;
  constructor() {
    afterRenderEffect(() => {
      const art = this.art(), mine = ++this.turn, wanted = () => mine === this.turn;
      preview(this.canvas().nativeElement, art, wanted).catch(() => { if (wanted() && art.plan.map) this.mapFailed.emit(); });
    });
  }
}

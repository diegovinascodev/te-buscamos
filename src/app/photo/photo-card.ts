import { Component, ElementRef, afterRenderEffect, input, viewChild } from '@angular/core';
import { t } from '../core/lang';

/** The photo, small, next to the drawing while the questions go on. */
@Component({ selector: 'app-photo-card', template: '<canvas #canvas width="320" height="400" role="img" [attr.aria-label]="t().photo.card"></canvas>' })
export class PhotoCard {
  protected readonly t = t;
  readonly picture = input.required<HTMLCanvasElement>();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  constructor() { afterRenderEffect(() => { const c = this.canvas().nativeElement.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(this.picture(), 0, 0, 320, 400); }); }
}

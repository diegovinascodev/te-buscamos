import { Component, ElementRef, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { Draft } from '../core/draft';
import { t } from '../core/lang';
import { Toast } from '../shared/toast';
import { FRAME, Point, drag, toPhoto, zoomAt } from './crop';
import { renderPhoto } from './photo';

/** The photo under your fingers: drag, pinch, wheel or arrow keys. Nothing here talks to the network. */
@Component({
  selector: 'app-photo-stage',
  template: `
    @if (draft.photo()) {
      <div class="frame" [class.busy]="busy()">
        <canvas #canvas tabindex="0" role="application" [class.brush]="draft.tool() === 'smudge'"
          [attr.aria-label]="t().photo.canvas"
          (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up($event)" (pointercancel)="up($event)"
          (wheel)="wheel($event)" (keydown)="key($event)"></canvas>
      </div>
    } @else {
      <label class="drop" [class.over]="over()" (dragover)="$event.preventDefault(); over.set(true)" (dragleave)="over.set(false)" (drop)="dropped($event)">
        <input type="file" accept="image/*" (change)="picked($event)">
        <strong>{{ t().photo.pick }}</strong>
        <span>{{ t().photo.pickMore }}</span>
      </label>
    }`,
  host: { '(document:paste)': 'pasted($event)' },
})
export class PhotoStage {
  protected readonly draft = inject(Draft);
  private readonly toast = inject(Toast);
  protected readonly t = t;
  protected readonly over = signal(false);
  protected readonly busy = signal(false);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly fingers = new Map<number, Point>();
  private wheelTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterRenderEffect(() => {
      const photo = this.draft.photo(), edit = this.draft.edit(), canvas = this.canvas()?.nativeElement;
      if (photo && canvas) renderPhoto(photo, edit, 760, canvas);
    });
  }

  private width(): number { return this.canvas()!.nativeElement.getBoundingClientRect().width; }
  private at(e: PointerEvent | WheelEvent): Point { const r = this.canvas()!.nativeElement.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  protected down(e: PointerEvent): void {
    if (e.button) return;
    this.canvas()!.nativeElement.setPointerCapture(e.pointerId);
    if (!this.fingers.size) { this.draft.remember(); this.busy.set(true); }
    this.fingers.set(e.pointerId, this.at(e));
    if (this.draft.tool() === 'smudge' && this.fingers.size === 1) this.smudge(this.at(e));
  }
  protected move(e: PointerEvent): void {
    const before = this.fingers.get(e.pointerId), photo = this.draft.photo();
    if (!before || !photo) return;
    const now = this.at(e), w = this.width(), others = [...this.fingers].filter(([id]) => id !== e.pointerId).map(([, p]) => p);
    this.fingers.set(e.pointerId, now);
    if (others.length) {
      const o = others[0], gap = (p: Point) => Math.max(10, Math.hypot(p.x - o.x, p.y - o.y));
      const moved = drag(this.draft.edit(), photo, w, (now.x - before.x) / 2, (now.y - before.y) / 2);
      this.draft.change(zoomAt(moved, photo, w, gap(now) / gap(before), { x: (now.x + o.x) / 2, y: (now.y + o.y) / 2 }));
    } else if (this.draft.tool() === 'smudge') this.smudge(now);
    else this.draft.change(drag(this.draft.edit(), photo, w, now.x - before.x, now.y - before.y));
  }
  protected up(e: PointerEvent): void { this.fingers.delete(e.pointerId); if (!this.fingers.size) this.busy.set(false); }

  private smudge(at: Point): void {
    const photo = this.draft.photo()!, edit = this.draft.edit(), w = this.width(), p = toPhoto(edit, photo, w, at);
    // The brush keeps its size on screen, whatever the zoom.
    const edge = toPhoto(edit, photo, w, { x: at.x + (w * this.draft.brush()) / 100, y: at.y });
    const r = Math.hypot((edge.x - p.x) * photo.w, (edge.y - p.y) * photo.h) / photo.w, last = edit.smudges[edit.smudges.length - 1];
    if (last && this.busy() && Math.hypot(last.x - p.x, ((last.y - p.y) * photo.h) / photo.w) < r * 0.3 && last.r === r) return;
    this.draft.change({ smudges: [...edit.smudges, { ...p, r }] });
  }
  protected wheel(e: WheelEvent): void {
    e.preventDefault();
    if (!this.wheelTimer) this.draft.remember();
    clearTimeout(this.wheelTimer);
    this.wheelTimer = setTimeout(() => (this.wheelTimer = undefined), 400);
    this.draft.change(zoomAt(this.draft.edit(), this.draft.photo()!, this.width(), Math.exp(-e.deltaY * 0.0022), this.at(e)));
  }
  protected key(e: KeyboardEvent): void {
    const w = this.width(), photo = this.draft.photo()!, step = w * 0.03, mid = { x: w / 2, y: (w * FRAME.h) / FRAME.w / 2 };
    const arrow = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    const factor = { '+': 1.08, '=': 1.08, '-': 1 / 1.08 }[e.key];
    if (!arrow && !factor) return;
    e.preventDefault(); this.draft.remember();
    this.draft.change(arrow ? drag(this.draft.edit(), photo, w, arrow[0], arrow[1]) : zoomAt(this.draft.edit(), photo, w, factor!, mid));
  }

  protected picked(e: Event): void { const i = e.target as HTMLInputElement, f = i.files?.[0]; i.value = ''; if (f) void this.open(f); }
  protected dropped(e: DragEvent): void { e.preventDefault(); this.over.set(false); const f = e.dataTransfer?.files[0]; if (f) void this.open(f); }
  protected pasted(e: ClipboardEvent): void { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f) void this.open(f); }
  private async open(file: File): Promise<void> {
    try { await this.draft.open(file); }
    catch { this.toast.say(t().photo.wrong); }
  }
}

import { Component, computed, inject } from '@angular/core';
import { Draft } from '../core/draft';
import { t } from '../core/lang';
import { Toast } from '../shared/toast';
import { MAX_ZOOM, autoTone, freshEdit } from './crop';
import { histogram } from './photo';

@Component({
  selector: 'app-photo-controls',
  template: `
    @if (draft.photo()) {
      <div class="tools" role="group" [attr.aria-label]="p().tools">
        <button type="button" [attr.aria-pressed]="draft.tool() === 'move'" (click)="draft.tool.set('move')">{{ p().move }}</button>
        <button type="button" [attr.aria-pressed]="draft.tool() === 'smudge'" (click)="draft.tool.set('smudge')">{{ p().smudge }}</button>
      </div>
      @if (draft.tool() === 'move') {
        <p class="hint">{{ p().moveHint }}</p>
        <label class="slider"><span>{{ p().zoom }}</span><input type="range" min="1" [max]="maxZoom" step="0.01" [value]="draft.edit().zoom" (pointerdown)="draft.remember()" (input)="draft.change({ zoom: num($event) })"></label>
        <label class="slider"><span>{{ p().tilt }}</span><input type="range" min="-20" max="20" step="0.5" [value]="draft.edit().tilt" (pointerdown)="draft.remember()" (input)="draft.change({ tilt: num($event) })"></label>
        <label class="slider"><span>{{ p().light }}</span><input type="range" min="-100" max="100" [value]="draft.edit().light" (pointerdown)="draft.remember()" (input)="draft.change({ light: num($event) })"></label>
        <label class="slider"><span>{{ p().contrast }}</span><input type="range" min="-100" max="100" [value]="draft.edit().contrast" (pointerdown)="draft.remember()" (input)="draft.change({ contrast: num($event) })"></label>
      } @else {
        <p class="hint">{{ p().smudgeHint }}</p>
        <label class="slider"><span>{{ p().size }}</span><input type="range" min="3" max="20" [value]="draft.brush()" (input)="draft.brush.set(num($event))"></label>
      }
      <div class="row">
        <button type="button" class="soft" (click)="improve()">{{ p().improve }}</button>
        <button type="button" class="soft" (click)="draft.remember(); draft.change({ turns: draft.edit().turns + 1 })">{{ p().turn }}</button>
        <button type="button" class="soft" [disabled]="!draft.canUndo()" (click)="draft.undo()">{{ p().undo }}</button>
        <button type="button" class="soft" (click)="reset()">{{ p().reset }}</button>
        <button type="button" class="soft" (click)="draft.dropPhoto()">{{ p().change }}</button>
      </div>
    }`,
})
export class PhotoControls {
  protected readonly draft = inject(Draft);
  private readonly toast = inject(Toast);
  protected readonly p = computed(() => t().photo);
  protected readonly maxZoom = MAX_ZOOM;
  protected num(e: Event): number { return Number((e.target as HTMLInputElement).value); }
  protected reset(): void { this.draft.remember(); this.draft.change(freshEdit()); }
  protected improve(): void {
    const tone = autoTone(histogram(this.draft.photo()!, this.draft.edit())), now = this.draft.edit();
    if (tone.light === now.light && tone.contrast === now.contrast) return this.toast.say(t().photo.fine);
    this.draft.remember(); this.draft.change(tone);
  }
}

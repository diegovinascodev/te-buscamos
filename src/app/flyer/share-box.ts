import { Component, inject, input, signal } from '@angular/core';
import { t } from '../core/lang';
import { Toast } from '../shared/toast';
import { Art } from './paint';
import { canCopyImages, canShareImages, copyImage, download, flyerFile, shareFile } from './output';

/** Share, download or copy. The picture is made right here, when the button is pressed. */
@Component({
  selector: 'app-share-box',
  template: `
    <div class="share">
      @if (canShare) { <button type="button" class="strong" [disabled]="!ready() || busy()" (click)="share()">{{ busy() ? t().share.busy : t().share.share }}</button> }
      <button type="button" [class]="canShare ? 'soft' : 'strong'" [disabled]="!ready() || busy()" (click)="save()">{{ busy() && !canShare ? t().share.busy : t().share.save }}</button>
      @if (canCopy) { <button type="button" class="soft" [disabled]="!ready() || busy()" (click)="copyPicture()">{{ t().share.copy }}</button> }
    </div>
    <div class="caption">
      <h3>{{ t().share.text }}</h3>
      <pre>{{ caption() }}</pre>
      <button type="button" class="soft" [disabled]="!ready()" (click)="toast.copy(caption(), t().share.textCopied)">{{ t().share.copyText }}</button>
    </div>`,
})
export class ShareBox {
  readonly art = input.required<Art>();
  readonly caption = input.required<string>();
  readonly name = input.required<string>();
  readonly format = input.required<string>();
  readonly ready = input(true);
  protected readonly t = t;
  protected readonly toast = inject(Toast);
  protected readonly busy = signal(false);
  protected readonly canShare = canShareImages();
  protected readonly canCopy = canCopyImages();

  private async run(job: () => Promise<string>, failed: string): Promise<void> {
    this.busy.set(true);
    try { const said = await job(); if (said) this.toast.say(said); } catch (e) {
      // Phones only open the share menu right after a tap: if the map took long, the second tap is instant.
      this.toast.say((e as DOMException).name === 'NotAllowedError' ? t().share.again : failed);
    }
    this.busy.set(false);
  }
  protected save(): Promise<void> {
    return this.run(async () => { download(await flyerFile(this.art(), this.name(), this.format())); return t().share.saved; }, t().share.saveFailed);
  }
  protected share(): Promise<void> {
    return this.run(async () => ((await shareFile(await flyerFile(this.art(), this.name(), this.format()), this.caption())) === 'shared' ? t().share.shared : ''), t().share.shareFailed);
  }
  protected copyPicture(): Promise<void> {
    return this.run(async () => { await copyImage(this.art()); return t().share.copied; }, t().share.copyFailed);
  }
}

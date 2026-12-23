import { Injectable, signal } from '@angular/core';
import { t } from '../core/lang';

@Injectable({ providedIn: 'root' })
export class Toast {
  readonly text = signal('');
  private timer?: ReturnType<typeof setTimeout>;
  say(text: string): void { this.text.set(text); clearTimeout(this.timer); this.timer = setTimeout(() => this.text.set(''), 4500); }
  async copy(text: string, done: string): Promise<void> {
    try { await navigator.clipboard.writeText(text); this.say(done); } catch { this.say(t().share.textFailed); }
  }
}

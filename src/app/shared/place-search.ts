import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { Place, findPlaces } from '../core/places';
import { Spot } from '../core/towns';

/** Waits until the person stops typing, and drops the answers that arrive late. Without internet it just finds nothing. */
@Injectable()
export class PlaceSearch {
  readonly places = signal<Place[]>([]);
  private timer?: ReturnType<typeof setTimeout>;
  private request?: AbortController;
  constructor() { inject(DestroyRef).onDestroy(() => this.stop()); }

  look(text: string, country: string, near: Spot | null): void {
    clearTimeout(this.timer); this.request?.abort();
    if (text.trim().length < 3) return this.places.set([]);
    this.timer = setTimeout(async () => {
      const request = (this.request = new AbortController());
      const places = await findPlaces(text, country, near, request.signal).catch(() => []);
      if (!request.signal.aborted) this.places.set(places);
    }, 350);
  }
  stop(): void { clearTimeout(this.timer); this.request?.abort(); this.places.set([]); }
}

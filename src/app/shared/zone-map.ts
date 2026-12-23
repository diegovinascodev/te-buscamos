import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, output, signal, viewChild } from '@angular/core';
import type * as Leaflet from 'leaflet';
import { t } from '../core/lang';
import { Land, Spot } from '../core/towns';
import { MAX_TILE_ZOOM, NAMES, SATELLITE } from '../flyer/map-picture';

/** Satellite map to mark where the person was last seen. Leaflet loads only when this question opens. */
@Component({ selector: 'app-zone-map', template: '<div #box class="map"></div>@if (failed()) {<p class="no-map">{{ t().map.offline }}</p>}' })
export class ZoneMap {
  protected readonly t = t;
  /** The whole country, until there is a town. */
  readonly area = input.required<Land['box'] | null>();
  readonly center = input.required<Spot | null>();
  readonly point = input.required<Spot | null>();
  readonly radius = input.required<number>();
  readonly pick = output<Spot>();
  protected readonly failed = signal(false);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly ready = signal<{ L: typeof Leaflet; map: Leaflet.Map; layer: Leaflet.LayerGroup } | null>(null);
  private framed = '';

  constructor() {
    const host = inject(ElementRef);
    let alive = true;
    afterNextRender(async () => {
      try {
        const m = await import('leaflet'), L = ((m as unknown as { default?: typeof Leaflet }).default ?? m) as typeof Leaflet;
        if (!alive || !host.nativeElement.isConnected) return;
        const map = L.map(this.box().nativeElement, { zoomControl: false, maxZoom: 17, minZoom: 2, worldCopyJump: true });
        L.control.zoom({ position: 'topright', zoomInTitle: t().map.zoomIn, zoomOutTitle: t().map.zoomOut }).addTo(map);
        const options = { maxZoom: 17, maxNativeZoom: MAX_TILE_ZOOM, crossOrigin: 'anonymous' as const };
        L.tileLayer(SATELLITE, { ...options, attribution: '<a href="https://cloudless.eox.at">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025)' }).addTo(map);
        L.tileLayer(NAMES, { ...options, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
        map.attributionControl.setPrefix(false);
        // The map stays still when the point is marked by hand, and goes to it when it comes from the search.
        map.on('click', (e) => { const p = e.latlng.wrap(), at: Spot = [p.lat, p.lng]; this.framed = this.frame(at, this.radius()); this.pick.emit(at); });
        this.ready.set({ L, map, layer: L.layerGroup().addTo(map) });
      } catch { this.failed.set(true); }
    });
    effect(() => {
      const r = this.ready(), area = this.area(), center = this.center(), point = this.point(), radius = this.radius();
      if (!r) return;
      const { L, map, layer } = r, frame = point ? this.frame(point, radius) : `${center ?? area}`;
      if (frame !== this.framed) {
        this.framed = frame;
        if (point) map.fitBounds(L.latLng(point).toBounds(radius * 2300), { animate: false });
        else if (center) map.setView(center, 13, { animate: false });
        else if (area) map.fitBounds([[area[0], area[1]], [area[2], area[3]]], { animate: false });
        else map.setView([15, 0], 2, { animate: false });
      }
      layer.clearLayers();
      if (!point) return;
      L.circle(point, { radius: radius * 1000, color: '#ffc93c', weight: 4, fillOpacity: 0.06, fillColor: '#ffffff', interactive: false }).addTo(layer);
      L.marker(point, { icon: L.divIcon({ className: '', html: '<span class="pin"></span>', iconSize: [26, 26], iconAnchor: [13, 13] }), interactive: false, alt: t().map.point }).addTo(layer);
    });
    inject(DestroyRef).onDestroy(() => { alive = false; this.ready()?.map.remove(); });
  }
  private frame(p: Spot, radius: number): string { return `${p}|${radius}`; }
}

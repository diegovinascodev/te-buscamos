/**
 * Where the photo sits inside the 4:5 frame of the flyer. Pure geometry, no canvas:
 * the edit is a recipe, and the original photo is never modified.
 */
export interface Point { x: number; y: number; }
export interface Smudge extends Point { r: number; }
export interface PhotoEdit {
  /** Point of the photo at the center of the frame, from 0 to 1 on each axis. */
  center: Point;
  /** 1 is the smallest zoom that fills the frame. */
  zoom: number;
  /** Quarter turns, clockwise. */
  turns: number;
  /** Fine rotation in degrees, from -20 to 20. */
  tilt: number;
  /** From -100 to 100. */
  light: number;
  contrast: number;
  /** Blurred spots: other faces, plates, addresses. Radius relative to the photo width. */
  smudges: Smudge[];
}
export const FRAME = { w: 4, h: 5 };
export const MAX_ZOOM = 6;
export const freshEdit = (): PhotoEdit => ({ center: { x: 0.5, y: 0.5 }, zoom: 1, turns: 0, tilt: 0, light: 0, contrast: 0, smudges: [] });

export interface Size { w: number; h: number; }
const clamp = (v: number, min: number, max: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v)));
export const angle = (e: PhotoEdit): number => ((e.turns * 90 + e.tilt) * Math.PI) / 180;

/** Photo pixels to frame pixels, for a frame `width` wide. */
export function scale(e: PhotoEdit, photo: Size, width: number): number {
  const h = (width * FRAME.h) / FRAME.w, a = angle(e), cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a));
  return Math.max((width * cos + h * sin) / photo.w, (width * sin + h * cos) / photo.h) * e.zoom;
}

/** Keeps the frame covered: no empty corners, whatever the zoom and the angle. */
export function fit(e: PhotoEdit, photo: Size): PhotoEdit {
  const zoom = clamp(e.zoom, 1, MAX_ZOOM), next = { ...e, zoom, tilt: clamp(e.tilt, -20, 20), turns: ((e.turns % 4) + 4) % 4 };
  const s = scale(next, photo, FRAME.w), a = angle(next), cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a));
  const halfW = (FRAME.w * cos + FRAME.h * sin) / 2 / s / photo.w, halfH = (FRAME.w * sin + FRAME.h * cos) / 2 / s / photo.h;
  return { ...next, center: { x: clamp(e.center.x, halfW, 1 - halfW), y: clamp(e.center.y, halfH, 1 - halfH) } };
}

/** From a point of the frame (in frame pixels) to a point of the photo (0 to 1). */
export function toPhoto(e: PhotoEdit, photo: Size, width: number, at: Point): Point {
  const s = scale(e, photo, width), a = -angle(e), dx = at.x - width / 2, dy = at.y - (width * FRAME.h) / FRAME.w / 2;
  return {
    x: e.center.x + (dx * Math.cos(a) - dy * Math.sin(a)) / s / photo.w,
    y: e.center.y + (dx * Math.sin(a) + dy * Math.cos(a)) / s / photo.h,
  };
}

/** Moves the photo so it follows the finger. */
export function drag(e: PhotoEdit, photo: Size, width: number, dx: number, dy: number): PhotoEdit {
  const mid = { x: width / 2 - dx, y: (width * FRAME.h) / FRAME.w / 2 - dy };
  return fit({ ...e, center: toPhoto(e, photo, width, mid) }, photo);
}

/** Zooms while the point under the fingers stays in place. */
export function zoomAt(e: PhotoEdit, photo: Size, width: number, factor: number, at: Point): PhotoEdit {
  const zoom = clamp(e.zoom * factor, 1, MAX_ZOOM), before = toPhoto(e, photo, width, at), after = toPhoto({ ...e, zoom }, photo, width, at);
  return fit({ ...e, zoom, center: { x: e.center.x + before.x - after.x, y: e.center.y + before.y - after.y } }, photo);
}

/** Lookup table for brightness and contrast: 256 values, so it is instant on any phone. */
export function toneTable(light: number, contrast: number): Uint8ClampedArray {
  const gamma = Math.pow(2, -light / 70), gain = contrast >= 0 ? 1 + contrast / 80 : 1 + contrast / 160;
  return Uint8ClampedArray.from({ length: 256 }, (_, v) => ((Math.pow(v / 255, gamma) - 0.5) * gain + 0.5) * 255);
}

/** "Mejorar luz": picks brightness and contrast from the histogram of the photo. */
export function autoTone(histogram: number[]): { light: number; contrast: number } {
  const total = histogram.reduce((a, b) => a + b, 0);
  if (!total) return { light: 0, contrast: 0 };
  const at = (share: number) => { let sum = 0; for (let v = 0; v < 256; v++) { sum += histogram[v]; if (sum >= total * share) return v / 255; } return 1; };
  const low = at(0.02), mid = Math.min(0.95, Math.max(0.05, at(0.5))), high = at(0.98);
  // Brings the middle tone close to 0.5, but only part of the way: a night photo should still look like one.
  const light = clamp(-70 * Math.log2(Math.log(0.5) / Math.log(mid)) * 0.7, -45, 70);
  return { light: Math.round(light), contrast: Math.round(clamp((0.85 / Math.max(0.2, high - low) - 1) * 60, 0, 45)) };
}

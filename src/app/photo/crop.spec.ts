import { FRAME, PhotoEdit, Size, autoTone, drag, fit, freshEdit, toPhoto, toneTable, zoomAt } from './crop';

const photos: Size[] = [{ w: 3000, h: 2000 }, { w: 1200, h: 2400 }, { w: 500, h: 500 }];
const W = 400, H = (W * FRAME.h) / FRAME.w;
const corners = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: 0, y: H }, { x: W, y: H }];
const covered = (e: PhotoEdit, p: Size) => corners.every((c) => { const q = toPhoto(e, p, W, c); return q.x > -1e-6 && q.x < 1 + 1e-6 && q.y > -1e-6 && q.y < 1 + 1e-6; });

describe('crop', () => {
  it('never leaves an empty corner', () => {
    for (const p of photos) for (const turns of [0, 1, 2, 3]) for (const tilt of [-20, 0, 7.5, 20]) for (const zoom of [0.2, 1, 3, 50]) for (const c of [-1, 0, 0.5, 2]) {
      const e = fit({ ...freshEdit(), turns, tilt, zoom, center: { x: c, y: 1 - c } }, p);
      expect(covered(e, p)).toBe(true);
    }
  });
  it('follows the finger, also when the photo is turned', () => {
    for (const turns of [0, 1, 2, 3]) {
      const p = photos[0], e = fit({ ...freshEdit(), zoom: 3, turns, tilt: 10 }, p), start = toPhoto(e, p, W, { x: 100, y: 100 });
      const end = toPhoto(drag(e, p, W, 30, -20), p, W, { x: 130, y: 80 });
      expect(end.x).toBeCloseTo(start.x, 6); expect(end.y).toBeCloseTo(start.y, 6);
    }
  });
  it('zooms around the point under the fingers', () => {
    const p = photos[1], e = fit({ ...freshEdit(), zoom: 2 }, p), at = { x: 150, y: 260 }, z = zoomAt(e, p, W, 1.5, at);
    expect(z.zoom).toBeCloseTo(3);
    expect(toPhoto(z, p, W, at).x).toBeCloseTo(toPhoto(e, p, W, at).x, 6);
    expect(toPhoto(z, p, W, at).y).toBeCloseTo(toPhoto(e, p, W, at).y, 6);
  });
});

describe('tone', () => {
  it('does nothing at zero and never goes backwards', () => {
    expect([...toneTable(0, 0)]).toEqual(Array.from({ length: 256 }, (_, i) => i));
    for (const [l, c] of [[80, 40], [-90, -100], [30, 100]]) { const t = toneTable(l, c); for (let i = 1; i < 256; i++) expect(t[i]).toBeGreaterThanOrEqual(t[i - 1]); }
  });
  it('brightens dark photos, leaves good ones almost alone', () => {
    const hist = (from: number, to: number) => Array.from({ length: 256 }, (_, i) => (i >= from && i <= to ? 10 : 0));
    expect(autoTone(hist(0, 90)).light).toBeGreaterThan(25);
    expect(autoTone(hist(150, 255)).light).toBeLessThan(-10);
    expect(Math.abs(autoTone(hist(0, 255)).light)).toBeLessThan(3);
    expect(autoTone(hist(0, 255)).contrast).toBe(0);
    expect(autoTone(Array(256).fill(0))).toEqual({ light: 0, contrast: 0 });
  });
});

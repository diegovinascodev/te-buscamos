import { newCanvas } from '../photo/photo';
import { Art, paint } from './paint';

async function toBlob(art: Art, type: string): Promise<Blob> {
  const c = newCanvas(art.plan.w, art.plan.h);
  await paint(c, art);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('No image'))), type, 0.93));
}
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function flyerFile(art: Art, name: string, format: string): Promise<File> {
  return new File([await toBlob(art, 'image/jpeg')], `${slug(`te buscamos ${name} ${format}`)}.jpg`, { type: 'image/jpeg' });
}
export function download(file: File): void {
  const url = URL.createObjectURL(file), a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
/** True when the phone or the computer can open its own "share" sheet with a picture. */
export function canShareImages(): boolean {
  try { return !!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }); } catch { return false; }
}
export async function shareFile(file: File, text: string): Promise<'shared' | 'cancelled'> {
  try { await navigator.share({ files: [file], text }); return 'shared'; }
  catch (e) { if ((e as DOMException).name === 'AbortError') return 'cancelled'; throw e; }
}
export const canCopyImages = (): boolean => typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
/** The promise goes inside the item: Safari only accepts it that way. */
export const copyImage = (art: Art): Promise<void> => navigator.clipboard.write([new ClipboardItem({ 'image/png': toBlob(art, 'image/png') })]);

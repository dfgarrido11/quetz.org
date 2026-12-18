// Photos the team uploads (planting, updates). Stored on a persistent volume, served by /media/<file>.
import { randomBytes } from 'crypto';
import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';

export const UPLOAD_DIR = process.env.UPLOAD_DIR || '/data/uploads';
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const MAX_UPLOAD = 12 * 1024 * 1024;
export const FILE_RE = /^[a-z0-9]{24}\.(jpg|png|webp)$/;

function sniff(b: Buffer): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  return null;
}

/** Saves an uploaded image and returns its public path (/media/xxx.jpg). Rejects anything that is not a real JPEG/PNG/WebP. */
export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD) throw new Error('too_large');
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) throw new Error('not_an_image');
  const name = `${randomBytes(12).toString('hex')}.${TYPES[type]}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), buf, { mode: 0o644 });
  return `/media/${name}`;
}

export async function readImage(name: string): Promise<{ body: Buffer; type: string } | null> {
  if (!FILE_RE.test(name)) return null;
  try {
    const body = await readFile(path.join(UPLOAD_DIR, name));
    const ext = name.split('.').pop()!;
    const type = Object.keys(TYPES).find((k) => TYPES[k] === ext)!;
    return { body, type };
  } catch {
    return null;
  }
}

import { NextResponse } from 'next/server';
import { readImage } from '@/lib/media';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: { file: string } }) {
  const img = await readImage(params.file);
  if (!img) return new NextResponse('Not found', { status: 404 });
  return new NextResponse(new Uint8Array(img.body), {
    headers: { 'Content-Type': img.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}

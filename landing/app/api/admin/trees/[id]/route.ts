export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin-guard';
import { saveImage } from '@/lib/media';
import { sendTreeUpdate, toLang } from '@/lib/story-emails';

const SPECIES = new Set(['pino', 'cipres', 'aguacate', 'cafe', 'caoba', 'cedro', 'limon', 'mango', 'naranja']);

// POST /api/admin/trees/:id  (multipart) action=plant|update, species, lat, lng, note, photo, email=1
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const tree = await prisma.adoption.findUnique({ where: { id: params.id }, include: { user: { select: { email: true } } } });
  if (!tree) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const form = await req.formData();
  const action = form.get('action') === 'plant' ? 'plant' : 'update';
  const note = String(form.get('note') ?? '').trim().slice(0, 1000) || null;
  const photo = form.get('photo');
  let photoUrl: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    try {
      photoUrl = await saveImage(photo);
    } catch (e: unknown) {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'upload' }, { status: 400 });
    }
  }

  let species = tree.species;
  let lat = tree.latitude;
  let lng = tree.longitude;
  if (action === 'plant') {
    if (tree.plantedAt) return NextResponse.json({ error: 'already_planted' }, { status: 409 });
    const sp = String(form.get('species') ?? '').trim().toLowerCase();
    if (!species) {
      if (!SPECIES.has(sp)) return NextResponse.json({ error: 'species' }, { status: 400 });
      species = sp;
    }
    lat = Number(form.get('lat'));
    lng = Number(form.get('lng'));
    // Zacapa and around: a sanity box, not a precise border.
    if (!(lat > 13.5 && lat < 16 && lng > -91 && lng < -88)) return NextResponse.json({ error: 'gps' }, { status: 400 });
    if (!photoUrl) return NextResponse.json({ error: 'photo' }, { status: 400 });
  } else if (!photoUrl && !note) {
    return NextResponse.json({ error: 'empty' }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.adoption.update({
      where: { id: tree.id },
      data: {
        ...(action === 'plant' ? { status: 'planted', plantedAt: new Date(), progress: 10, species, latitude: lat, longitude: lng } : {}),
        ...(photoUrl ? { lastPhotoUrl: photoUrl, photos: { push: photoUrl } } : {}),
      },
    }),
    prisma.treeUpdate.create({ data: { adoptionId: tree.id, kind: action === 'plant' ? 'planted' : 'update', note, photoUrl } }),
  ]);

  let emailed = false;
  if (form.get('email') === '1' && tree.user?.email) {
    try {
      await sendTreeUpdate({ to: tree.user.email, lang: toLang(tree.language), adoptionId: tree.id, kind: action === 'plant' ? 'planted' : 'update', species, note, photoUrl, lat, lng });
      emailed = true;
      await prisma.treeUpdate.updateMany({ where: { adoptionId: tree.id, emailedAt: null }, data: { emailedAt: new Date() } });
    } catch (e: unknown) {
      console.error('[admin/trees] email failed', e);
    }
  }
  return NextResponse.json({ ok: true, emailed });
}

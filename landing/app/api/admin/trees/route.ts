export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin-guard';

// GET /api/admin/trees?status=awaiting_planting|planted
export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const status = req.nextUrl.searchParams.get('status') === 'planted' ? 'planted' : 'awaiting_planting';
  const trees = await prisma.adoption.findMany({
    where: status === 'planted' ? { plantedAt: { not: null }, batchRef: { not: null } } : { status: 'awaiting_planting' },
    select: {
      id: true, species: true, createdAt: true, plantedAt: true, latitude: true, longitude: true, lastPhotoUrl: true, giftId: true, batchRef: true,
      user: { select: { name: true } },
      _count: { select: { updates: true } },
    },
    orderBy: { createdAt: status === 'planted' ? 'desc' : 'asc' },
    take: 300,
  });
  return NextResponse.json({
    trees: trees.map((t) => ({
      id: t.id, species: t.species, createdAt: t.createdAt, plantedAt: t.plantedAt, lat: t.latitude, lng: t.longitude,
      photo: t.lastPhotoUrl, gift: !!t.giftId, ref: t.batchRef?.slice(-8) ?? null,
      owner: t.user?.name?.split(' ')[0] ?? null, updates: t._count.updates,
    })),
  });
}

import { NextResponse } from 'next/server';

/**
 * Retired in Dec 2026. It rotated captions with figures nobody could back up
 * (school, CO₂, revenue split) and fell back to a secret written in this public repo.
 */
export async function POST() {
  return NextResponse.json({ error: 'Gone' }, { status: 410 });
}

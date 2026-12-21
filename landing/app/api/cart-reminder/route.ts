import { NextResponse } from 'next/server';

/**
 * Retired in Dec 2026. The caller chose recipient, text and link, and the secret
 * was in the browser bundle, so anyone could send mail as quetz.org.
 * If reminders come back, build them server-side from the stored cart of a
 * customer who agreed to receive them.
 */
export async function POST() {
  return NextResponse.json({ error: 'Gone' }, { status: 410 });
}

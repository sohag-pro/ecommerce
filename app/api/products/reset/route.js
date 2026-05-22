import { NextResponse } from 'next/server';
import { resetProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    await resetProducts();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

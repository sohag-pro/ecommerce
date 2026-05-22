import { NextResponse } from 'next/server';
import { updateOrderStatus } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PATCH(req, { params }) {
  try {
    const { status } = await req.json();
    if (!status) return NextResponse.json({ error: 'status required' }, { status: 400 });
    const updated = await updateOrderStatus(params.id, status);
    return NextResponse.json(updated);
  } catch (err) {
    if (err.message === 'not_found') return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { readOrders, createOrder } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');
    const all = await readOrders();
    const filtered = email ? all.filter((o) => o.email === email) : all;
    return NextResponse.json(filtered);
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, items, total } = body || {};
    if (!email || !Array.isArray(items) || typeof total !== 'number') {
      return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
    }
    const order = await createOrder({ email, items, total });
    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

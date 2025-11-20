import { NextResponse } from 'next/server';
import { serviceStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const services = serviceStore.getAll();
    return NextResponse.json(services);
  } catch (error) {
    console.error('[v0] Error fetching services:', error);
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 });
  }
}

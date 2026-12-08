import { NextResponse } from 'next/server';
import { sessionClient } from '@/lib/supabase/server';

const esc = (v: unknown) => {
  const s = Array.isArray(v) ? v.join(' | ') : v == null ? '' : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Exporta registros de Forever Fan a CSV (solo administradores). */
export async function GET(req: Request) {
  const db = await sessionClient();
  const { data: isAdmin } = await db.rpc('is_admin');
  if (!isAdmin) return new NextResponse('No autorizado', { status: 401 });
  const tipo = new URL(req.url).searchParams.get('tipo');
  let cols: string[] = [];
  let rows: Record<string, unknown>[] = [];
  if (tipo === 'comunidad') {
    cols = ['full_name', 'email', 'whatsapp', 'country', 'city', 'interests', 'has_tickets', 'wants_travel', 'wants_gt_events', 'marketing_consent', 'created_at'];
    rows = (await db.from('ff_members').select(cols.join(',')).order('created_at', { ascending: false }).limit(20000)).data as unknown as Record<string, unknown>[] ?? [];
  } else if (tipo === 'recuerdos') {
    cols = ['name', 'email', 'place', 'title', 'story', 'status', 'featured', 'created_at'];
    rows = (await db.from('ff_memories').select(cols.join(',')).order('created_at', { ascending: false }).limit(20000)).data as unknown as Record<string, unknown>[] ?? [];
  } else if (tipo === 'estadisticas') {
    cols = ['day', 'metric', 'count'];
    rows = (await db.from('ff_metrics').select(cols.join(',')).order('day', { ascending: false }).limit(50000)).data as unknown as Record<string, unknown>[] ?? [];
  } else return new NextResponse('Tipo no válido', { status: 400 });
  const csv = '﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  return new NextResponse(csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="forever-fan-${tipo}-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}

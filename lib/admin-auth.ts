import 'server-only';
import { redirect } from 'next/navigation';
import { sessionClient } from './supabase/server';
import { isSupabaseConfigured } from './supabase/env';

/** Verifica que haya sesión y que el correo esté en admin_users. Devuelve el cliente con sesión. */
export async function requireAdmin() {
  if (!isSupabaseConfigured()) redirect('/admin/login?error=config');
  const db = await sessionClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: isAdmin } = await db.rpc('is_admin');
  if (!isAdmin) redirect('/admin/login?error=permiso');
  return { db, user };
}

import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_URL } from './env';

let client: SupabaseClient | null = null;

/**
 * Cliente con service role: SOLO en el servidor, para formularios públicos ya validados,
 * creación de pedidos, webhooks y sincronización. Nunca se expone al navegador.
 */
export function serviceClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) throw new Error('Falta configurar SUPABASE_SERVICE_ROLE_KEY o NEXT_PUBLIC_SUPABASE_URL.');
  client ??= createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
  return client;
}

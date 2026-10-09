import { supabaseAdmin } from './supabase-admin'

export async function verifyStaffSession(nurseryId: string | null | undefined, token: unknown): Promise<boolean> {
  if (!nurseryId || typeof token !== 'string' || !token) return false

  const { data } = await supabaseAdmin
    .from('staff_sessions')
    .select('nursery_id')
    .eq('nursery_id', nurseryId)
    .eq('token', token)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()

  return !!data
}

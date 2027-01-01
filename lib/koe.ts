import { randomBytes, randomInt } from 'crypto'
import { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

// 声のキーホルダーで、サーバーだけが使う道具

export const KOE_BUCKET = 'koe'
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024
export const RESTORE_DAYS = 30
const MAX_FAILS = 10
const LOCK_MINUTES = 60

export type KoeTag = {
  id: string
  pin: string
  words: string | null
  real_words: string | null
  recorded_month: string | null
  audio_path: string | null
  audio_type: string | null
  registered_at: string | null
  deleted_at: string | null
  fail_count: number
  locked_until: string | null
  memo: string | null
  created_at: string
}

export function newKoeId() {
  return randomBytes(6).toString('hex')
}

export function newPin() {
  return String(randomInt(0, 1_000_000)).padStart(6, '0')
}

export function isValidId(id: string) {
  return /^[0-9a-f]{12}$/.test(id)
}

// 声が入っていて、消されていない
export function hasVoice(t: Pick<KoeTag, 'audio_path' | 'deleted_at'>) {
  return !!t.audio_path && !t.deleted_at
}

export async function getKoeTag(id: string): Promise<KoeTag | null> {
  if (!isValidId(id)) return null
  const { data, error } = await supabaseAdmin.from('koe_tags').select('*').eq('id', id).maybeSingle()
  if (error) console.error('[koe getKoeTag]', error.code, error.message)
  return (data as KoeTag) ?? null
}

// ひみつの番号を確かめる。まちがいが続くと1時間止める
export async function checkPin(tag: KoeTag, pin: string): Promise<'ok' | 'wrong' | 'locked'> {
  if (tag.locked_until && new Date(tag.locked_until) > new Date()) return 'locked'
  const given = String(pin ?? '').replace(/[^0-9]/g, '')
  if (given === tag.pin) {
    if (tag.fail_count > 0 || tag.locked_until) {
      await supabaseAdmin.from('koe_tags').update({ fail_count: 0, locked_until: null }).eq('id', tag.id)
    }
    return 'ok'
  }
  const fails = tag.fail_count + 1
  const lock = fails >= MAX_FAILS
  await supabaseAdmin
    .from('koe_tags')
    .update({
      fail_count: lock ? 0 : fails,
      locked_until: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null,
    })
    .eq('id', tag.id)
  return lock ? 'locked' : 'wrong'
}

export async function isAdmin(request: NextRequest) {
  const authHeader = request.headers.get('authorization') ?? ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  if (!token) return false
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
  if (error) {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
    // 鍵そのものは出さず、形だけ記録する
    console.error('[koe isAdmin] getUser', error.status, error.message, { keyLen: key.length, keyHead: key.slice(0, 3), keyHasSpace: /\s/.test(key) })
  }
  return !!user && user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL
}

export function audioExt(type: string) {
  if (type.includes('mp4') || type.includes('m4a') || type.includes('aac')) return 'm4a'
  if (type.includes('webm')) return 'webm'
  if (type.includes('ogg')) return 'ogg'
  if (type.includes('wav')) return 'wav'
  if (type.includes('mpeg') || type.includes('mp3')) return 'mp3'
  return 'audio'
}

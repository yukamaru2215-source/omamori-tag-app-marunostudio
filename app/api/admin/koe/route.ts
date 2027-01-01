import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { KOE_BUCKET, RESTORE_DAYS, isAdmin, newKoeId, newPin } from '@/lib/koe'

// 管理者：声のキーホルダーの一覧
export async function GET(request: NextRequest) {
  if (!(await isAdmin(request))) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  const ids = request.nextUrl.searchParams.get('ids')
  let q = supabaseAdmin.from('koe_tags').select('*').order('created_at', { ascending: false })
  if (ids) q = q.in('id', ids.split(',').slice(0, 200))
  const { data, error } = await q
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ tags: data ?? [] })
}

// 管理者：発行・メモ・戻す・声をすぐ消す
export async function POST(request: NextRequest) {
  if (!(await isAdmin(request))) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  const body = await request.json().catch(() => ({}))

  if (body.action === 'generate') {
    const n = Number(body.count)
    if (!n || n < 1 || n > 200) return NextResponse.json({ error: '1〜200の数で指定してください' }, { status: 400 })
    const rows = Array.from({ length: n }, () => ({ id: newKoeId(), pin: newPin() }))
    const { data, error } = await supabaseAdmin.from('koe_tags').insert(rows).select('id')
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ids: (data ?? []).map((r) => r.id) })
  }

  const id = String(body.id ?? '')
  if (!id) return NextResponse.json({ error: 'id がありません' }, { status: 400 })

  if (body.action === 'memo') {
    const { error } = await supabaseAdmin.from('koe_tags').update({ memo: String(body.memo ?? '').slice(0, 200) || null }).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  if (body.action === 'restore') {
    const { data: tag } = await supabaseAdmin.from('koe_tags').select('audio_path, deleted_at').eq('id', id).maybeSingle()
    if (!tag?.audio_path || !tag.deleted_at) return NextResponse.json({ error: '戻せる声がありません' }, { status: 400 })
    const days = (Date.now() - new Date(tag.deleted_at).getTime()) / 86_400_000
    if (days > RESTORE_DAYS + 1) return NextResponse.json({ error: `消してから${RESTORE_DAYS}日をすぎています` }, { status: 400 })
    const { error } = await supabaseAdmin.from('koe_tags').update({ deleted_at: null }).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  if (body.action === 'unlock') {
    const { error } = await supabaseAdmin.from('koe_tags').update({ fail_count: 0, locked_until: null }).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  // 声のファイルごと、すぐに消す（戻せない）
  if (body.action === 'erase') {
    const { data: tag } = await supabaseAdmin.from('koe_tags').select('audio_path').eq('id', id).maybeSingle()
    if (tag?.audio_path) await supabaseAdmin.storage.from(KOE_BUCKET).remove([tag.audio_path])
    const { error } = await supabaseAdmin
      .from('koe_tags')
      .update({ audio_path: null, audio_type: null, words: null, real_words: null, recorded_month: null, registered_at: null, deleted_at: null })
      .eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'わからない操作です' }, { status: 400 })
}

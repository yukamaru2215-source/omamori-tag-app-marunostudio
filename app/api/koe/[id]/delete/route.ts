import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { checkPin, getKoeTag, hasVoice } from '@/lib/koe'

// 声を消す（ひみつの番号が必要）。ファイルは30日残し、管理者画面から戻せる
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const tag = await getKoeTag(id)
  if (!tag) return NextResponse.json({ error: 'このキーホルダーは見つかりません' }, { status: 404 })
  if (!hasVoice(tag)) return NextResponse.json({ ok: true })

  const body = await request.json().catch(() => ({}))
  const pinResult = await checkPin(tag, String(body?.pin ?? ''))
  if (pinResult === 'locked') {
    return NextResponse.json({ error: '番号のまちがいが続いたので、1時間ほど止めています。時間をおいて、もう一度お試しください' }, { status: 429 })
  }
  if (pinResult === 'wrong') {
    return NextResponse.json({ error: 'ひみつの番号がちがいます。カードの6けたの番号をご確認ください' }, { status: 403 })
  }

  const { error } = await supabaseAdmin
    .from('koe_tags')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return NextResponse.json({ error: '消せませんでした。もう一度お試しください' }, { status: 500 })

  return NextResponse.json({ ok: true })
}

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { KOE_BUCKET, MAX_AUDIO_BYTES, audioExt, checkPin, getKoeTag, hasVoice } from '@/lib/koe'

// 声を登録する（ひみつの番号が必要）
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const tag = await getKoeTag(id)
  if (!tag) return NextResponse.json({ error: 'このキーホルダーは見つかりません' }, { status: 404 })
  if (hasVoice(tag)) {
    return NextResponse.json({ error: 'このキーホルダーには、もう声が入っています' }, { status: 409 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: '送る内容が読めませんでした' }, { status: 400 })
  }

  const pinResult = await checkPin(tag, String(form.get('pin') ?? ''))
  if (pinResult === 'locked') {
    return NextResponse.json({ error: '番号のまちがいが続いたので、1時間ほど止めています。時間をおいて、もう一度お試しください' }, { status: 429 })
  }
  if (pinResult === 'wrong') {
    return NextResponse.json({ error: 'ひみつの番号がちがいます。カードの6けたの番号をご確認ください' }, { status: 403 })
  }

  const words = String(form.get('words') ?? '').trim().slice(0, 40)
  const realWords = String(form.get('realWords') ?? '').trim().slice(0, 60)
  const month = String(form.get('month') ?? '').trim()
  const audio = form.get('audio')

  if (!words) return NextResponse.json({ error: '言い間違いのことばを書いてください' }, { status: 400 })
  if (!(audio instanceof Blob) || audio.size === 0) {
    return NextResponse.json({ error: '声が入っていません。もう一度録音してください' }, { status: 400 })
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: '声のファイルが大きすぎます（5MBまで）。30秒くらいまでにしてください' }, { status: 413 })
  }

  const type = audio.type || 'audio/mp4'
  if (!type.startsWith('audio/') && !type.startsWith('video/mp4')) {
    return NextResponse.json({ error: '声のファイルを選んでください' }, { status: 400 })
  }

  const path = `${id}/${Date.now()}.${audioExt(type)}`
  const { error: upErr } = await supabaseAdmin.storage
    .from(KOE_BUCKET)
    .upload(path, await audio.arrayBuffer(), { contentType: type, upsert: false })
  if (upErr) {
    console.error('[koe register] upload', upErr.message)
    return NextResponse.json({ error: '声を保存できませんでした。もう一度お試しください' }, { status: 500 })
  }

  const { error: dbErr } = await supabaseAdmin
    .from('koe_tags')
    .update({
      words,
      real_words: realWords || null,
      recorded_month: /^\d{4}-\d{2}$/.test(month) ? month : null,
      audio_path: path,
      audio_type: type,
      registered_at: new Date().toISOString(),
      deleted_at: null,
    })
    .eq('id', id)
  if (dbErr) {
    console.error('[koe register] db', dbErr.message)
    await supabaseAdmin.storage.from(KOE_BUCKET).remove([path])
    return NextResponse.json({ error: '登録できませんでした。もう一度お試しください' }, { status: 500 })
  }

  // 前に消した声があれば、新しく登録したので片づける
  if (tag.audio_path && tag.audio_path !== path) {
    await supabaseAdmin.storage.from(KOE_BUCKET).remove([tag.audio_path])
  }

  return NextResponse.json({ ok: true })
}

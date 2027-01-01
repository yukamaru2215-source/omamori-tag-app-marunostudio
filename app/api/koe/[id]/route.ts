import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { KOE_BUCKET, getKoeTag, hasVoice } from '@/lib/koe'

// かざした人に見せる中身。番号は返さない
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const tag = await getKoeTag(id)
  if (!tag) return NextResponse.json({ state: 'notfound' }, { status: 404 })

  if (!hasVoice(tag)) {
    return NextResponse.json({ state: 'empty' }, { headers: { 'Cache-Control': 'no-store' } })
  }

  const { data } = await supabaseAdmin.storage
    .from(KOE_BUCKET)
    .createSignedUrl(tag.audio_path!, 60 * 60)

  return NextResponse.json(
    {
      state: 'ready',
      words: tag.words,
      realWords: tag.real_words,
      recordedMonth: tag.recorded_month,
      audioUrl: data?.signedUrl ?? null,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

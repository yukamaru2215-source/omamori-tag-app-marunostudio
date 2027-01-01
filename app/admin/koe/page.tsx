'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type KoeRow = {
  id: string
  pin: string
  words: string | null
  real_words: string | null
  recorded_month: string | null
  audio_path: string | null
  registered_at: string | null
  deleted_at: string | null
  locked_until: string | null
  memo: string | null
  created_at: string
}

type Filter = 'all' | 'empty' | 'ready' | 'deleted'

function status(t: KoeRow): Exclude<Filter, 'all'> {
  if (t.audio_path && t.deleted_at) return 'deleted'
  if (t.audio_path) return 'ready'
  return 'empty'
}

function fmt(d: string | null) {
  if (!d) return ''
  const x = new Date(d)
  return `${x.getFullYear()}/${x.getMonth() + 1}/${x.getDate()}`
}

function daysLeft(deletedAt: string) {
  return Math.max(0, 30 - Math.floor((Date.now() - new Date(deletedAt).getTime()) / 86_400_000))
}

export default function AdminKoePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [baseUrl, setBaseUrl] = useState('')
  const [tags, setTags] = useState<KoeRow[]>([])
  const [count, setCount] = useState('10')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [newIds, setNewIds] = useState<string[] | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [qrId, setQrId] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [memoEdit, setMemoEdit] = useState<Record<string, string>>({})
  const [picked, setPicked] = useState<string[]>([])

  function togglePick(id: string) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  }

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL

  useEffect(() => { setBaseUrl(window.location.origin) }, [])

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/login'); return }
      if (session.user.email !== adminEmail) { router.push('/'); return }
      setAuthorized(true)
      await loadTags()
      setLoading(false)
    }
    init()
  }, [])

  async function api(method: 'GET' | 'POST', body?: unknown) {
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('/api/admin/koe', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token ?? ''}` },
      body: body ? JSON.stringify(body) : undefined,
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(json.error ?? 'エラーが起きました')
    return json
  }

  async function loadTags() {
    try {
      const json = await api('GET')
      setTags(json.tags)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function handleGenerate() {
    const n = parseInt(count, 10)
    if (!n || n < 1 || n > 200) { setError('1〜200の数で指定してください'); return }
    setBusy(true); setError(''); setNewIds(null)
    try {
      const json = await api('POST', { action: 'generate', count: n })
      setNewIds(json.ids)
      setFilter('all')
      await loadTags()
    } catch (e) {
      setError((e as Error).message)
    }
    setBusy(false)
  }

  async function act(action: string, id: string, extra: Record<string, unknown> = {}) {
    setError('')
    try {
      await api('POST', { action, id, ...extra })
      await loadTags()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  function koeUrl(id: string) { return `${process.env.NEXT_PUBLIC_KOE_URL || `${baseUrl}/koe`}/${id}` }

  function copyUrl(id: string) {
    navigator.clipboard.writeText(koeUrl(id))
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (loading) return (
    <main className="min-h-screen bg-[#F4F7F5] flex items-center justify-center">
      <div className="text-[#7A8E80]">読み込み中...</div>
    </main>
  )
  if (!authorized) return null

  const counts = {
    all: tags.length,
    empty: tags.filter((t) => status(t) === 'empty').length,
    ready: tags.filter((t) => status(t) === 'ready').length,
    deleted: tags.filter((t) => status(t) === 'deleted').length,
  }
  const shown = tags.filter((t) => filter === 'all' || status(t) === filter)
  const labels: Record<Filter, string> = { all: 'すべて', empty: '未登録', ready: '登録済み', deleted: '消した声' }

  return (
    <main className="min-h-screen bg-[#F4F7F5]">
      <div className="max-w-md mx-auto p-4 pb-28">
        <div className="flex items-center justify-between py-4 mb-4">
          <div>
            <div className="text-xs text-[#7A8E80]">管理者画面</div>
            <div className="font-black text-xl text-[#0E1A12]">声のキーホルダー</div>
          </div>
          <button onClick={() => router.push('/admin')} className="text-sm text-[#7A8E80] border border-[#E0EAE2] px-3 py-2 rounded-xl bg-white">← 戻る</button>
        </div>

        {/* 新規発行 */}
        <div className="bg-white rounded-2xl p-5 border border-[#E0EAE2] shadow-sm mb-6">
          <div className="text-xs font-black text-[#7A8E80] tracking-widest mb-3">🎙️ 新しく発行する</div>
          <div className="text-sm text-[#7A8E80] mb-3 leading-relaxed">
            個数を決めて発行すると、1つずつアドレスと「ひみつの番号」（6けた）ができます。アドレスをNFC ToolsでNFCシールに書き込み、番号は封入カードに印刷して一緒に入れてください。
          </div>
          <div className="flex gap-2 mb-3">
            <input value={count} onChange={(e) => setCount(e.target.value.replace(/[^0-9]/g, ''))} type="number" min={1} max={200} className="flex-1 border border-[#E0EAE2] rounded-xl px-4 py-3 text-sm outline-none" placeholder="例：10" />
            <button onClick={handleGenerate} disabled={busy} className="bg-[#1A6640] text-white px-5 py-3 rounded-xl font-bold text-sm disabled:opacity-50">
              {busy ? '発行中...' : '発行する'}
            </button>
          </div>
          {error && <div className="text-xs text-[#B83030]">{error}</div>}
          {newIds && (
            <div className="mt-3 bg-[#E6F4EC] rounded-xl px-4 py-3">
              <div className="text-xs font-bold text-[#1A6640] mb-1">✅ {newIds.length}件発行しました</div>
              <div className="text-xs text-[#4A6E55] mb-3">下の一覧の先頭に入っています。1件ずつ書き込んで、カードとペアにしてください。</div>
              <button onClick={() => window.open(`/admin/koe/card?ids=${newIds.join(',')}`, '_blank')} className="w-full bg-[#1A6640] text-white py-2 rounded-xl font-bold text-xs">
                📇 この{newIds.length}件の封入カードを印刷
              </button>
            </div>
          )}
        </div>

        {/* 絞り込み */}
        <div className="flex gap-1.5 mb-3 flex-wrap">
          {(Object.keys(labels) as Filter[]).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`text-xs font-bold px-3 py-1.5 rounded-full border ${filter === f ? 'bg-[#1A6640] text-white border-[#1A6640]' : 'bg-white text-[#4A6E55] border-[#E0EAE2]'}`}>
              {labels[f]}（{counts[f]}）
            </button>
          ))}
        </div>

        {shown.length > 0 && (
          <div className="flex items-center justify-between mb-3 text-xs">
            <button
              onClick={() => {
                const ids = shown.map((t) => t.id)
                const all = ids.every((id) => picked.includes(id))
                setPicked(all ? picked.filter((id) => !ids.includes(id)) : Array.from(new Set([...picked, ...ids])))
              }}
              className="font-bold text-[#1A6640] underline"
            >
              {shown.every((t) => picked.includes(t.id)) ? '表示中の選択をはずす' : `表示中の${shown.length}件をすべて選ぶ`}
            </button>
            {picked.length > 0 && <button onClick={() => setPicked([])} className="text-[#7A8E80] underline">選択をすべてはずす</button>}
          </div>
        )}

        {shown.map((t) => {
          const s = status(t)
          const isNew = newIds?.includes(t.id)
          const locked = t.locked_until && new Date(t.locked_until) > new Date()
          return (
            <div key={t.id} className={`bg-white rounded-2xl border shadow-sm mb-3 p-4 ${picked.includes(t.id) ? 'border-[#1A6640] ring-2 ring-[#B2D8C0]' : isNew ? 'border-[#1A6640]' : 'border-[#E0EAE2]'}`}>
              <div className="flex items-center justify-between mb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={picked.includes(t.id)} onChange={() => togglePick(t.id)} className="w-5 h-5 accent-[#1A6640]" />
                  <span className="font-mono text-sm font-bold text-[#0E1A12]">{t.id}</span>
                </label>
                {s === 'ready' && <span className="text-xs font-bold text-[#1A6640] bg-[#E6F4EC] px-2 py-1 rounded-full">✅ 登録済み</span>}
                {s === 'empty' && <span className="text-xs font-bold text-[#7A8E80] bg-[#F4F7F5] px-2 py-1 rounded-full">未登録</span>}
                {s === 'deleted' && <span className="text-xs font-bold text-[#B83030] bg-[#FBEAEA] px-2 py-1 rounded-full">消した声</span>}
              </div>
              <div className="text-xs text-[#4A6E55] mb-1">ひみつの番号：<span className="font-mono font-bold">{t.pin}</span>　発行 {fmt(t.created_at)}</div>
              {t.words && (
                <div className="text-sm text-[#0E1A12] font-bold my-2">「{t.words}」{t.real_words && <span className="text-xs text-[#7A8E80] font-normal">（{t.real_words}）</span>}</div>
              )}
              {s === 'ready' && <div className="text-xs text-[#7A8E80] mb-1">登録 {fmt(t.registered_at)}</div>}
              {s === 'deleted' && t.deleted_at && (
                <div className="text-xs text-[#B83030] mb-1">消した日 {fmt(t.deleted_at)}（あと{daysLeft(t.deleted_at)}日は戻せます）</div>
              )}
              {locked && <div className="text-xs text-[#B83030] mb-1">番号のまちがいが続いたので、一時停止中です</div>}

              <div className="text-xs text-[#7A8E80] font-mono break-all mb-3">{koeUrl(t.id)}</div>

              <div className="flex gap-2 mb-2">
                <button onClick={() => copyUrl(t.id)} className="flex-1 bg-[#F4F7F5] text-[#1A6640] py-2 rounded-xl font-bold text-xs border border-[#E0EAE2]">
                  {copiedId === t.id ? '✓ コピー済み' : '📋 URLをコピー'}
                </button>
                <button onClick={() => setQrId(qrId === t.id ? null : t.id)} className="flex-1 bg-[#EBF0FA] text-[#1A50A0] py-2 rounded-xl font-bold text-xs">📱 QRコード</button>
                <button onClick={() => window.open(`/admin/koe/card?ids=${t.id}`, '_blank')} className="flex-1 bg-[#F4F7F5] text-[#1A6640] py-2 rounded-xl font-bold text-xs border border-[#E0EAE2]">📇 カード</button>
              </div>

              <div className="flex gap-2">
                {s === 'ready' && (
                  <button onClick={() => window.open(koeUrl(t.id), '_blank')} className="flex-1 bg-white text-[#1A6640] py-2 rounded-xl font-bold text-xs border border-[#B2D8C0]">▶ ページを開く</button>
                )}
                {s === 'deleted' && t.deleted_at && daysLeft(t.deleted_at) > 0 && (
                  <button onClick={() => { if (confirm('この声を元に戻しますか？')) act('restore', t.id) }} className="flex-1 bg-[#1A6640] text-white py-2 rounded-xl font-bold text-xs">↩ 声を戻す</button>
                )}
                {locked && (
                  <button onClick={() => act('unlock', t.id)} className="flex-1 bg-white text-[#1A6640] py-2 rounded-xl font-bold text-xs border border-[#B2D8C0]">🔓 一時停止をとく</button>
                )}
                {s !== 'empty' && (
                  <button onClick={() => { if (confirm('声のファイルごと消して、未登録に戻します。元に戻せません。よろしいですか？')) act('erase', t.id) }} className="flex-1 bg-white text-[#B83030] py-2 rounded-xl font-bold text-xs border border-[#F0CACA]">🗑 完全に消す</button>
                )}
              </div>

              <div className="flex gap-2 mt-2">
                <input
                  value={memoEdit[t.id] ?? t.memo ?? ''}
                  onChange={(e) => setMemoEdit({ ...memoEdit, [t.id]: e.target.value })}
                  placeholder="メモ（注文番号など）"
                  className="flex-1 border border-[#E0EAE2] rounded-xl px-3 py-2 text-xs outline-none"
                />
                {memoEdit[t.id] !== undefined && memoEdit[t.id] !== (t.memo ?? '') && (
                  <button onClick={async () => { await act('memo', t.id, { memo: memoEdit[t.id] }); const m = { ...memoEdit }; delete m[t.id]; setMemoEdit(m) }} className="bg-[#1A6640] text-white px-3 rounded-xl font-bold text-xs">保存</button>
                )}
              </div>

              {qrId === t.id && baseUrl && (
                <div className="mt-3 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(koeUrl(t.id))}`} alt="QRコード" className="mx-auto rounded-xl" width={180} height={180} />
                </div>
              )}
            </div>
          )
        })}

        {shown.length === 0 && (
          <div className="text-sm text-[#7A8E80] bg-white rounded-2xl p-5 border border-[#E0EAE2] text-center">
            {tags.length === 0 ? 'まだ発行していません' : 'この中にはありません'}
          </div>
        )}
      </div>

      {picked.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E0EAE2] shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
          <div className="max-w-md mx-auto p-3 flex gap-2">
            <button onClick={() => window.open(`/admin/koe/card?ids=${picked.join(',')}`, '_blank')} className="flex-1 bg-[#1A6640] text-white py-3 rounded-xl font-bold text-sm">
              📇 選んだ{picked.length}件のカードを印刷
            </button>
            <button onClick={() => setPicked([])} className="px-4 bg-white text-[#7A8E80] rounded-xl font-bold text-xs border border-[#E0EAE2]">はずす</button>
          </div>
        </div>
      )}
    </main>
  )
}
